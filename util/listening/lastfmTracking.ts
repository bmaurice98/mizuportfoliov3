// Server-only: imported by the /api/listening/* route handlers (reads secret env vars).
/**
 * Song tracking for Heavy Rotation, ported from the MizuMaiNichi logger
 * (~/mizumainichilogger: lastfm_fetcher.py + recommender.py).
 *
 * What came across:
 *  - Daily log: recent scrobbles, de-duplicated per day by (artist, track),
 *    up to SONGS_PER_DAY each, with the "loved" flag and album art.
 *  - Enrichment: track.getInfo (my play count + tags) merged with
 *    artist.getInfo (tags, listeners, URL) — same merge rules as Python.
 *  - Genre mix: tags weighted by how much each artist was played.
 *  - Recommender ("by artists" mode): recent artists → similar artists →
 *    their top tracks, scored with the same RULES (log-scaled popularity,
 *    novelty / familiarity bonus, min-listener floor).
 *
 * What didn't: SQLite/CSV storage and video metadata. Instead of a database,
 * Next's fetch cache holds the upstream responses (see REVALIDATE).
 */
import type { Artwork, ListeningLog, Recommendations } from "./types";
import {
  ENRICHED_DAYS,
  LOG_DAYS,
  asList,
  finalise,
  groupDays,
  isUseful,
  mergeTags,
  pool,
  soft,
  timeZone,
  topArtistsByPlays,
  weighGenres,
  type Candidate,
  type Scrobble,
} from "./shared";

const API = "https://ws.audioscrobbler.com/2.0/";

/** Seconds each kind of upstream response may be served from cache. */
const REVALIDATE = {
  recent: 300,
  trackInfo: 3600,
  artistInfo: 86400,
  similar: 6 * 3600,
};

/** recommender.py min-listener floor, at Last.fm scale. */
const MIN_LISTENERS = 5_000;
const ARTIST_SOURCES = 4;
const SIMILAR_PER_SOURCE = 5;
const TOP_TRACKS_PER_ARTIST = 5;

/* ------------------------------------------------------------------ */
/* Upstream                                                            */
/* ------------------------------------------------------------------ */

type LfmImage = { "#text": string; size: string };

async function lfm<T>(
  method: string,
  params: Record<string, string>,
  revalidate: number,
): Promise<T> {
  const url = new URL(API);
  url.search = new URLSearchParams({
    method,
    api_key: process.env.LASTFM_API_KEY!,
    format: "json",
    ...params,
  }).toString();
  const res = await fetch(url, { next: { revalidate } });
  if (!res.ok) throw new Error(`Last.fm ${method} failed: ${res.status}`);
  const data = (await res.json()) as T & { error?: number; message?: string };
  if (data.error) throw new Error(`Last.fm ${method} error ${data.error}: ${data.message}`);
  return data;
}

function art(images: LfmImage[] | undefined, alt: string): Artwork {
  const src =
    images?.find((i) => i.size === "extralarge")?.["#text"] ||
    images?.find((i) => i.size === "large")?.["#text"];
  if (!src || src.includes("2a96cbd8b46e442fc41c2b86b821562f")) return null;
  return { src, alt };
}

/* ------------------------------------------------------------------ */
/* Recent scrobbles                                                    */
/* ------------------------------------------------------------------ */

type RecentTrack = {
  name: string;
  url: string;
  loved?: string;
  artist: { name?: string; "#text"?: string; url?: string };
  album: { "#text"?: string };
  image: LfmImage[];
  date?: { uts: string };
  "@attr"?: { nowplaying?: string };
};

async function recentScrobbles(): Promise<Scrobble[]> {
  // Round the window start to the hour so the request URL (= cache key) is stable.
  const hour = 3600;
  const from = Math.floor(Date.now() / 1000 / hour) * hour - LOG_DAYS * 86400;
  const data = await lfm<{ recenttracks: { track: RecentTrack | RecentTrack[] } }>(
    "user.getrecenttracks",
    { user: process.env.LASTFM_USERNAME!, limit: "200", extended: "1", from: String(from) },
    REVALIDATE.recent,
  );
  return asList(data.recenttracks?.track)
    .map((t) => {
      const artist = t.artist?.name || t.artist?.["#text"] || "";
      const live = t["@attr"]?.nowplaying === "true";
      return {
        title: t.name,
        artist,
        album: t.album?.["#text"] || undefined,
        url: t.url,
        artistUrl: t.artist?.url,
        art: art(t.image, `${t.album?.["#text"] || t.name} cover`),
        loved: t.loved === "1",
        at: live ? new Date() : new Date(Number(t.date?.uts ?? 0) * 1000),
      };
    })
    .filter((s) => s.title && s.artist);
}

/* ------------------------------------------------------------------ */
/* Enrichment (fetch_track_info / fetch_artist_info)                   */
/* ------------------------------------------------------------------ */

type ArtistInfo = { tags: string[]; listeners: number; url?: string };

async function artistInfo(artist: string): Promise<ArtistInfo> {
  const data = await soft(
    lfm<{ artist: { url?: string; stats?: { listeners?: string }; tags?: { tag?: { name: string }[] | { name: string } } } }>(
      "artist.getinfo",
      { artist, autocorrect: "1" },
      REVALIDATE.artistInfo,
    ),
  );
  const a = data?.artist;
  return {
    tags: asList(a?.tags?.tag).map((t) => t.name).filter(isUseful).slice(0, 5),
    listeners: Number(a?.stats?.listeners ?? 0),
    url: a?.url,
  };
}

async function trackInfo(artist: string, track: string) {
  const data = await soft(
    lfm<{ track: { userplaycount?: string; toptags?: { tag?: { name: string }[] | { name: string } } } }>(
      "track.getinfo",
      { artist, track, username: process.env.LASTFM_USERNAME!, autocorrect: "1" },
      REVALIDATE.trackInfo,
    ),
  );
  return {
    myPlays: data?.track?.userplaycount != null ? Number(data.track.userplaycount) : undefined,
    tags: asList(data?.track?.toptags?.tag).map((t) => t.name).filter(isUseful).slice(0, 5),
  };
}

/* ------------------------------------------------------------------ */
/* Daily log + genre mix                                               */
/* ------------------------------------------------------------------ */

export async function lastfmLog(): Promise<ListeningLog> {
  const tz = timeZone();
  const scrobbles = await recentScrobbles();
  const log = groupDays(scrobbles, tz);

  // enrich_tracks(): newest day(s) only, to keep the request count small.
  const toEnrich = log.slice(0, ENRICHED_DAYS).flatMap((d) => d.songs);
  await pool(toEnrich, 4, async (song) => {
    const [t, a] = await Promise.all([trackInfo(song.artist, song.title), artistInfo(song.artist)]);
    song.genres = mergeTags(t.tags, a.tags);
    song.myPlays = t.myPlays;
    song.listeners = a.listeners || undefined;
    song.artistUrl = a.url ?? song.artistUrl;
  });

  // Genre mix: each artist's top tags, weighted by how often they were played.
  const artists = topArtistsByPlays(scrobbles);
  const infos = await pool(artists, 4, ([name]) => artistInfo(name));

  return {
    source: "lastfm",
    timeZone: tz,
    days: log,
    genres: weighGenres(artists, infos.map((i) => i.tags)),
    updatedAt: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Recommendations (recommend_by_artists)                              */
/* ------------------------------------------------------------------ */

export async function lastfmRecommend(): Promise<Recommendations> {
  const scrobbles = await recentScrobbles();
  // _get_recent_artists(): the N most recently played unique artists.
  const seeds: string[] = [];
  for (const s of scrobbles) {
    if (!seeds.some((a) => a.toLowerCase() === s.artist.toLowerCase())) seeds.push(s.artist);
    if (seeds.length === ARTIST_SOURCES) break;
  }
  if (!seeds.length) {
    return { source: "lastfm", items: [], seeds, updatedAt: new Date().toISOString() };
  }

  // _candidates_from_similar_artist()
  const similar = await pool(seeds, 4, async (seed) => {
    const data = await soft(
      lfm<{ similarartists: { artist: { name: string }[] | { name: string } } }>(
        "artist.getsimilar",
        { artist: seed, limit: String(SIMILAR_PER_SOURCE), autocorrect: "1" },
        REVALIDATE.similar,
      ),
    );
    return asList(data?.similarartists?.artist).map((a) => ({ name: a.name, because: seed }));
  });
  const sources = similar.flat().filter((a, i, all) => all.findIndex((b) => b.name === a.name) === i);

  const tops = await pool(sources, 4, async ({ name, because }) => {
    const data = await soft(
      lfm<{ toptracks: { track: { name: string; url: string; listeners: string; playcount: string }[] } }>(
        "artist.gettoptracks",
        { artist: name, limit: String(TOP_TRACKS_PER_ARTIST), autocorrect: "1" },
        REVALIDATE.similar,
      ),
    );
    return asList(data?.toptracks?.track).map<Candidate>((t) => ({
      title: t.name,
      artist: name,
      url: t.url,
      listeners: Number(t.listeners ?? 0),
      playcount: Number(t.playcount ?? 0),
      because,
    }));
  });

  const picks = finalise(tops.flat(), scrobbles, MIN_LISTENERS);
  return { source: "lastfm", items: picks, seeds, updatedAt: new Date().toISOString() };
}
