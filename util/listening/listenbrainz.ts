// Server-only: imported by the /api/listening/* route handlers (reads secret env vars).
/**
 * ListenBrainz provider — a free, open stand-in for Last.fm (whose API now
 * needs a Pro subscription). Needs:
 *   LISTENBRAINZ_USERNAME=…   LISTENBRAINZ_TOKEN=…   (Settings → User token)
 * Optional: LISTENBRAINZ_RANGE = week | month | quarter | half_yearly | year | all_time
 *           (also this_week | this_month | this_year). Default: month.
 *
 * Every request carries the user token: ListenBrainz answers anonymous
 * traffic with a browser-verification page instead of JSON.
 *
 * Mapping onto the Heavy Rotation shapes:
 *  - Top artists/albums/tracks: /stats/user/{u}/…. These are computed about
 *    once a day and answer 204 until then (a new account has none), so we
 *    fall back to counting the raw listens in the same window.
 *  - Diary: /user/{u}/listens, grouped by day like the Last.fm log.
 *    Genres come from MusicBrainz tags (/metadata/…), listener counts from
 *    /popularity/artist. "Loved" = feedback score 1.
 *  - Recommendations: recent artists → similar artists (labs API) →
 *    their most popular recordings, scored with the same recommender rules.
 *  - Cover art: Cover Art Archive (caa_release_mbid + caa_id on each item).
 * Docs: https://listenbrainz.readthedocs.io/en/latest/users/api/
 */
import { artistImage } from "./artistImages";
import {
  ENRICHED_DAYS,
  LOG_DAYS,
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
import type {
  Artwork,
  ListeningData,
  ListeningLog,
  ListeningProvider,
  RankedItem,
  Recommendations,
} from "./types";

const API = "https://api.listenbrainz.org/1/";
const LABS = "https://labs.api.listenbrainz.org/";
const USER_AGENT = "DevMizuRecords-HeavyRotation/1.0";

const LIMIT = 8;
/** Listens pulled per page, and pages at most, when counting listens ourselves. */
const PAGE = 1000;
const MAX_PAGES = 5;

/** Seconds each kind of upstream response may be served from cache. */
const REVALIDATE = {
  listens: 300,
  stats: 3600,
  metadata: 86400,
  similar: 6 * 3600,
};

/** recommender.py min-listener floor, at ListenBrainz scale (users, not Last.fm listeners). */
const MIN_LISTENERS = 25;
const ARTIST_SOURCES = 4;
const SIMILAR_PER_SOURCE = 5;
const TOP_TRACKS_PER_ARTIST = 5;
/** The similar-artists dataset the ListenBrainz site itself uses. */
const SIMILAR_ALGORITHM =
  "session_based_days_7500_session_300_contribution_3_threshold_10_limit_100_filter_True_skip_30";

/** Stats ranges → label, and the rolling window used when stats aren't ready. */
const RANGES: Record<string, { label: string; days: number }> = {
  this_week: { label: "This week", days: 7 },
  week: { label: "Last week", days: 7 },
  this_month: { label: "This month", days: 30 },
  month: { label: "Last month", days: 30 },
  quarter: { label: "Last quarter", days: 91 },
  half_yearly: { label: "Last 6 months", days: 182 },
  this_year: { label: "This year", days: 365 },
  year: { label: "Last year", days: 365 },
  all_time: { label: "All time", days: Infinity },
};

const user = () => process.env.LISTENBRAINZ_USERNAME!;

/* ------------------------------------------------------------------ */
/* Upstream                                                            */
/* ------------------------------------------------------------------ */

/** GET (or POST with `body`) a ListenBrainz endpoint. Resolves null on 204 (no data yet). */
async function lb<T>(
  path: string,
  params: Record<string, string>,
  revalidate: number,
  { base = API, body }: { base?: string; body?: unknown } = {},
): Promise<T | null> {
  const url = new URL(path, base);
  url.search = new URLSearchParams(params).toString();
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Token ${process.env.LISTENBRAINZ_TOKEN}`,
      "User-Agent": USER_AGENT,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    next: { revalidate },
  });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`ListenBrainz ${path} failed: ${res.status}`);
  // A 200 with an HTML "Verifying your browser" page means the request was challenged.
  if (!res.headers.get("content-type")?.includes("json")) {
    throw new Error(`ListenBrainz ${path} answered with a browser check, not JSON`);
  }
  return res.json() as Promise<T>;
}

/* ------------------------------------------------------------------ */
/* Listens                                                             */
/* ------------------------------------------------------------------ */

type MbidMapping = {
  recording_mbid?: string;
  recording_name?: string;
  release_mbid?: string;
  caa_id?: number;
  caa_release_mbid?: string;
  artist_mbids?: string[];
  artists?: { artist_mbid: string; artist_credit_name: string }[];
};

type LbListen = {
  listened_at?: number;
  recording_msid?: string;
  track_metadata: {
    artist_name: string;
    track_name: string;
    release_name?: string;
    additional_info?: { origin_url?: string; recording_msid?: string };
    mbid_mapping?: MbidMapping;
  };
};

/** A Scrobble plus the MusicBrainz ids the enrichment steps need. */
type Play = Scrobble & { recordingMbid?: string; artistMbid?: string };

const mb = (kind: "artist" | "recording" | "release", mbid?: string) =>
  mbid ? `https://musicbrainz.org/${kind}/${mbid}` : undefined;

function cover(release: string | undefined, caaId: number | undefined, alt: string): Artwork {
  return release && caaId ? { src: `https://coverartarchive.org/release/${release}/${caaId}-500.jpg`, alt } : null;
}

function toPlay(l: LbListen, loved: Set<string>, live = false): Play {
  const t = l.track_metadata;
  const m = t.mbid_mapping ?? {};
  const artistMbid = m.artists?.[0]?.artist_mbid ?? m.artist_mbids?.[0];
  const msid = l.recording_msid ?? t.additional_info?.recording_msid;
  return {
    title: t.track_name,
    artist: t.artist_name,
    album: t.release_name || undefined,
    url: t.additional_info?.origin_url ?? mb("recording", m.recording_mbid),
    artistUrl: mb("artist", artistMbid),
    art: cover(m.caa_release_mbid, m.caa_id, `${t.release_name || t.track_name} cover`),
    loved: (!!m.recording_mbid && loved.has(m.recording_mbid)) || (!!msid && loved.has(msid)),
    at: live || !l.listened_at ? new Date() : new Date(l.listened_at * 1000),
    recordingMbid: m.recording_mbid,
    artistMbid,
  };
}

/** Recording mbids/msids I've loved (feedback score 1). */
async function lovedSet(): Promise<Set<string>> {
  const data = await soft(
    lb<{ feedback: { recording_mbid?: string | null; recording_msid?: string | null }[] }>(
      `user/${user()}/get-feedback`,
      { score: "1", count: "1000", metadata: "false" },
      REVALIDATE.listens,
    ),
  );
  const out = new Set<string>();
  for (const f of data?.feedback ?? []) {
    if (f.recording_mbid) out.add(f.recording_mbid);
    if (f.recording_msid) out.add(f.recording_msid);
  }
  return out;
}

/** Listens newer than `days` ago, newest first (paged; capped at MAX_PAGES). */
async function listensSince(days: number, loved: Set<string>): Promise<Play[]> {
  const since = Number.isFinite(days) ? Date.now() / 1000 - days * 86400 : 0;
  const out: Play[] = [];
  let maxTs: number | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await lb<{ payload: { listens: LbListen[] } }>(
      `user/${user()}/listens`,
      { count: String(PAGE), ...(maxTs ? { max_ts: String(maxTs) } : {}) },
      REVALIDATE.listens,
    );
    const listens = data?.payload.listens ?? [];
    for (const l of listens) {
      if ((l.listened_at ?? 0) < since) return out;
      out.push(toPlay(l, loved));
    }
    if (listens.length < PAGE) break;
    maxTs = listens[listens.length - 1].listened_at;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Enrichment (MusicBrainz tags, popularity)                           */
/* ------------------------------------------------------------------ */

type LbTag = { tag: string; count: number; genre_mbid?: string };

/** Real genres first (they carry a genre_mbid), then by vote count; junk dropped; top 5. */
const bestTags = (tags: LbTag[] | undefined) =>
  [...(tags ?? [])]
    .sort((a, b) => Number(!!b.genre_mbid) - Number(!!a.genre_mbid) || b.count - a.count)
    .map((t) => t.tag)
    .filter(isUseful)
    .slice(0, 5);

/** Artist mbid → its top tags. One batched request. */
async function artistTags(mbids: string[]): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (!mbids.length) return out;
  const data = await soft(
    lb<{ artist_mbid: string; tag?: { artist?: LbTag[] } }[]>(
      "metadata/artist/",
      { artist_mbids: [...new Set(mbids)].join(","), inc: "tag" },
      REVALIDATE.metadata,
    ),
  );
  for (const a of data ?? []) out.set(a.artist_mbid, bestTags(a.tag?.artist));
  return out;
}

/** Recording mbid → its own tags (falls back to its release group's). One batched request. */
async function recordingTags(mbids: string[]): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (!mbids.length) return out;
  const data = await soft(
    lb<Record<string, { tag?: { recording?: LbTag[]; release_group?: LbTag[] } }>>(
      "metadata/recording/",
      { recording_mbids: [...new Set(mbids)].join(","), inc: "tag" },
      REVALIDATE.metadata,
    ),
  );
  for (const [mbid, r] of Object.entries(data ?? {})) {
    const own = bestTags(r.tag?.recording);
    out.set(mbid, own.length ? own : bestTags(r.tag?.release_group));
  }
  return out;
}

/** Artist mbid → how many ListenBrainz users have played them. One batched request. */
async function artistListeners(mbids: string[]): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (!mbids.length) return out;
  const data = await soft(
    lb<{ artist_mbid: string; total_user_count?: number }[]>(
      "popularity/artist",
      {},
      REVALIDATE.metadata,
      { body: { artist_mbids: [...new Set(mbids)] } },
    ),
  );
  for (const a of data ?? []) if (a.total_user_count) out.set(a.artist_mbid, a.total_user_count);
  return out;
}

/* ------------------------------------------------------------------ */
/* Top lists                                                           */
/* ------------------------------------------------------------------ */

type StatArtist = { artist_name: string; artist_mbid?: string; listen_count: number };
type StatRelease = StatArtist & { release_name: string; release_mbid?: string; caa_id?: number; caa_release_mbid?: string };
type StatRecording = StatRelease & { track_name: string; recording_mbid?: string };

type Tops = { artists: RankedItem[]; albums: RankedItem[]; tracks: RankedItem[]; artistCount: number; label: string };

/** Precomputed stats, or null while ListenBrainz hasn't computed them yet. */
async function statsTops(range: string): Promise<Tops | null> {
  const get = <T,>(kind: string) =>
    lb<{ payload: T }>(`stats/user/${user()}/${kind}`, { range, count: String(LIMIT) }, REVALIDATE.stats);
  const [a, r, t] = await Promise.all([
    get<{ artists: StatArtist[]; total_artist_count: number }>("artists"),
    get<{ releases: StatRelease[] }>("releases"),
    get<{ recordings: StatRecording[] }>("recordings"),
  ]);
  if (!a || !r || !t) return null;
  return {
    label: RANGES[range]?.label ?? range,
    artistCount: a.payload.total_artist_count,
    artists: a.payload.artists.map((x) => ({ name: x.artist_name, plays: x.listen_count, url: mb("artist", x.artist_mbid) })),
    albums: r.payload.releases.map((x) => ({
      name: x.release_name,
      by: x.artist_name,
      plays: x.listen_count,
      url: mb("release", x.release_mbid),
      art: cover(x.caa_release_mbid, x.caa_id, `${x.release_name} by ${x.artist_name}`),
    })),
    tracks: t.payload.recordings.map((x) => ({
      name: x.track_name,
      by: x.artist_name,
      plays: x.listen_count,
      url: mb("recording", x.recording_mbid),
      art: cover(x.caa_release_mbid, x.caa_id, `${x.release_name || x.track_name} by ${x.artist_name}`),
    })),
  };
}

/** The same lists, counted from raw listens over a rolling window. */
function countedTops(plays: Play[], days: number): Tops {
  const rank = (keyOf: (p: Play) => string | null, item: (p: Play) => RankedItem) => {
    const counts = new Map<string, { item: RankedItem; plays: number }>();
    for (const p of plays) {
      const k = keyOf(p);
      if (!k) continue;
      const cur = counts.get(k) ?? { item: item(p), plays: 0 };
      if (!cur.item.art && p.art) cur.item.art = item(p).art; // some plays lack cover art
      cur.plays++;
      counts.set(k, cur);
    }
    return [...counts.values()]
      .sort((a, b) => b.plays - a.plays)
      .map((c) => ({ ...c.item, plays: c.plays }));
  };
  const artists = rank(
    (p) => p.artist.toLowerCase(),
    (p) => ({ name: p.artist, url: p.artistUrl }),
  );
  return {
    label: Number.isFinite(days) ? `Last ${days} days` : "All time",
    artistCount: artists.length,
    artists: artists.slice(0, LIMIT),
    albums: rank(
      (p) => (p.album ? `${p.artist}||${p.album}`.toLowerCase() : null),
      (p) => ({ name: p.album!, by: p.artist, art: p.art && { ...p.art, alt: `${p.album} by ${p.artist}` } }),
    ).slice(0, LIMIT),
    tracks: rank(
      (p) => `${p.artist}||${p.title}`.toLowerCase(),
      (p) => ({ name: p.title, by: p.artist, url: p.url, art: p.art }),
    ).slice(0, LIMIT),
  };
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

async function fetchStats(): Promise<ListeningData> {
  const range = RANGES[process.env.LISTENBRAINZ_RANGE ?? ""] ? process.env.LISTENBRAINZ_RANGE! : "month";
  const loved = await lovedSet();

  const [stats, playing, latest, count] = await Promise.all([
    statsTops(range),
    lb<{ payload: { listens: LbListen[] } }>(`user/${user()}/playing-now`, {}, 60),
    lb<{ payload: { listens: LbListen[] } }>(`user/${user()}/listens`, { count: "1" }, REVALIDATE.listens),
    lb<{ payload: { count: number } }>(`user/${user()}/listen-count`, {}, REVALIDATE.listens),
  ]);
  const tops = stats ?? countedTops(await listensSince(RANGES[range].days, loved), RANGES[range].days);

  // Album art for artists: ListenBrainz has none, so borrow photos (Spotify) as Last.fm does.
  await pool(tops.artists, 4, async (a) => {
    a.art = await artistImage(a.name);
  });

  const live = playing?.payload.listens[0];
  const last = latest?.payload.listens[0];
  const now = live ? toPlay(live, loved, true) : last ? toPlay(last, loved) : null;
  const fmt = (n: number) => n.toLocaleString("en-US");

  return {
    source: "listenbrainz",
    period: tops.label,
    profileUrl: `https://listenbrainz.org/user/${encodeURIComponent(user())}/`,
    nowPlaying: now && {
      title: now.title,
      artist: now.artist,
      album: now.album,
      url: now.url,
      art: now.art,
      live: !!live,
      playedAt: live ? undefined : now.at.toISOString(),
    },
    topArtists: tops.artists,
    topAlbums: tops.albums,
    topTracks: tops.tracks,
    stats: [
      { label: "Listens", value: count ? fmt(count.payload.count) : "—" },
      { label: "Artists", value: fmt(tops.artistCount) },
      ...(loved.size ? [{ label: "Loved", value: fmt(loved.size) }] : []),
    ],
    updatedAt: new Date().toISOString(),
  };
}

async function log(): Promise<ListeningLog> {
  const tz = timeZone();
  const plays = await listensSince(LOG_DAYS, await lovedSet());
  const days = groupDays(plays, tz);

  // Map each logged song back to its mbids (groupDays keeps the newest play per song).
  const ids = new Map(plays.map((p) => [`${p.artist}||${p.title}`.toLowerCase(), p]));
  const idsOf = (artist: string, title: string) => ids.get(`${artist}||${title}`.toLowerCase());

  const enriched = days.slice(0, ENRICHED_DAYS).flatMap((d) => d.songs);
  const genreArtists = topArtistsByPlays(plays);
  const artistMbidOf = new Map(plays.filter((p) => p.artistMbid).map((p) => [p.artist, p.artistMbid!]));

  const songArtists = enriched.map((s) => idsOf(s.artist, s.title)?.artistMbid).filter((x): x is string => !!x);
  const [aTags, rTags, listeners] = await Promise.all([
    artistTags([...songArtists, ...genreArtists.map(([n]) => artistMbidOf.get(n)).filter((x): x is string => !!x)]),
    recordingTags(enriched.map((s) => idsOf(s.artist, s.title)?.recordingMbid).filter((x): x is string => !!x)),
    artistListeners(songArtists),
  ]);

  for (const song of enriched) {
    const p = idsOf(song.artist, song.title);
    const artistTagList = (p?.artistMbid && aTags.get(p.artistMbid)) || [];
    const trackTagList = (p?.recordingMbid && rTags.get(p.recordingMbid)) || [];
    song.genres = mergeTags(trackTagList, artistTagList);
    song.listeners = (p?.artistMbid && listeners.get(p.artistMbid)) || undefined;
  }

  return {
    source: "listenbrainz",
    timeZone: tz,
    days,
    genres: weighGenres(
      genreArtists,
      genreArtists.map(([name]) => aTags.get(artistMbidOf.get(name) ?? "") ?? []),
    ),
    updatedAt: new Date().toISOString(),
  };
}

type TopRecording = {
  recording_name: string;
  recording_mbid: string;
  artist_name: string;
  total_listen_count?: number;
  total_user_count?: number;
};

async function recommend(): Promise<Recommendations> {
  const plays = await listensSince(LOG_DAYS, new Set());

  // _get_recent_artists(): the N most recently played unique artists (with an mbid).
  const seeds: { name: string; mbid: string }[] = [];
  for (const p of plays) {
    if (!p.artistMbid || seeds.some((s) => s.mbid === p.artistMbid)) continue;
    seeds.push({ name: p.artist, mbid: p.artistMbid });
    if (seeds.length === ARTIST_SOURCES) break;
  }
  const empty = { source: "listenbrainz" as const, items: [], seeds: seeds.map((s) => s.name), updatedAt: new Date().toISOString() };
  if (!seeds.length) return empty;

  // _candidates_from_similar_artist()
  const similar = await pool(seeds, 2, async (seed) => {
    const data = await soft(
      lb<{ artist_mbid: string; name: string }[]>(
        "similar-artists/json",
        { artist_mbids: seed.mbid, algorithm: SIMILAR_ALGORITHM },
        REVALIDATE.similar,
        { base: LABS },
      ),
    );
    return (data ?? [])
      .filter((a) => a.artist_mbid !== seed.mbid)
      .slice(0, SIMILAR_PER_SOURCE)
      .map((a) => ({ mbid: a.artist_mbid, because: seed.name }));
  });
  const sources = similar.flat().filter((a, i, all) => all.findIndex((b) => b.mbid === a.mbid) === i);

  const tops = await pool(sources, 3, async ({ mbid, because }) => {
    const data = await soft(lb<TopRecording[]>(`popularity/top-recordings-for-artist/${mbid}`, {}, REVALIDATE.similar));
    return (data ?? []).slice(0, TOP_TRACKS_PER_ARTIST).map<Candidate>((t) => ({
      title: t.recording_name,
      artist: t.artist_name,
      url: mb("recording", t.recording_mbid),
      listeners: t.total_user_count ?? 0,
      playcount: t.total_listen_count ?? 0,
      because,
    }));
  });

  return { ...empty, items: finalise(tops.flat(), plays, MIN_LISTENERS) };
}

export const listenbrainz: ListeningProvider = {
  source: "listenbrainz",
  isConfigured: () => !!process.env.LISTENBRAINZ_USERNAME && !!process.env.LISTENBRAINZ_TOKEN,
  fetch: fetchStats,
  log,
  recommend,
};
