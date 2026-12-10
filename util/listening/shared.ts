// Server-only: helpers shared by the listening providers (Last.fm, ListenBrainz).
/**
 * Provider-neutral pieces of the MizuMaiNichi pipeline: the daily diary
 * grouping, tag clean-up, the genre mix weighting and the recommender's
 * scoring rules. Each provider maps its API onto `Scrobble` / `Candidate`
 * and reuses these, so the diary and picks behave the same whichever
 * service feeds them.
 */
import type { Artwork, GenreSlice, LogDay, LoggedSong } from "./types";

/** Days shown in the listening diary. */
export const LOG_DAYS = 7;
/** Same as SONGS_PER_DAY in lastfm_fetcher.py. */
export const SONGS_PER_DAY = 5;
/** Days whose songs get the full track/artist enrichment (newest first). */
export const ENRICHED_DAYS = 1;
/** Artists considered for the genre mix (by plays). */
export const GENRE_ARTISTS = 12;
const GENRE_SLICES = 8;

export const timeZone = () => process.env.LISTENING_TIMEZONE || "America/Los_Angeles";

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

export const asList = <T,>(x: T | T[] | undefined): T[] => (x == null ? [] : Array.isArray(x) ? x : [x]);

/** Like `_call` wrapped in try/except in the Python: a miss is not fatal. */
export async function soft<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch {
    return null;
  }
}

/** Run async jobs with a small concurrency cap (music APIs ask for a few req/s). */
export async function pool<I, O>(items: I[], size: number, job: (i: I) => Promise<O>): Promise<O[]> {
  const out = new Array<O>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await job(items[i]);
      }
    }),
  );
  return out;
}

/* ------------------------------------------------------------------ */
/* Tags                                                                */
/* ------------------------------------------------------------------ */

/** Tags that describe the listener, not the music. */
const JUNK_TAGS = new Set(
  [
    "seen live", "favorites", "favourites", "favorite", "favourite", "discovered",
    "love", "loved", "awesome", "beautiful", "my favorite", "albums i own",
    "spotify", "check out", "under 2000 listeners", "male vocalists",
    "female vocalists", "all", "music",
  ].map((t) => t.replace(/[^a-z0-9]/g, "")),
);

export const tagKey = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, "");
export const isUseful = (t: string) => {
  const k = tagKey(t);
  return !!k && !JUNK_TAGS.has(k) && !/^\d{4}$/.test(k);
};
/** Canonical spellings for tags people write many ways (keyed by tagKey). */
const TAG_NAMES: Record<string, string> = {
  rnb: "R&B", randb: "R&B", krnb: "K-R&B", jrnb: "J-R&B",
  hiphop: "Hip-Hop", khiphop: "K-Hip-Hop", jpop: "J-Pop", kpop: "K-Pop",
  jrock: "J-Rock", krock: "K-Rock", kindie: "K-Indie", edm: "EDM", idm: "IDM",
  ost: "OST", uk: "UK", lofi: "Lo-Fi",
};
export const titleCase = (t: string) =>
  TAG_NAMES[tagKey(t)] ?? t.toLowerCase().replace(/(^|[\s-])(\w)/g, (_, p, c) => p + c.toUpperCase());

/** Track tags first (more specific), then artist tags; de-duplicated; top 5. */
export function mergeTags(trackTags: string[], artistTags: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of [...trackTags, ...artistTags]) {
    const k = tagKey(t);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(titleCase(t));
  }
  return out.slice(0, 5);
}

/** Each artist's top tags, weighted by how often the artist was played. */
export function weighGenres(artists: [name: string, plays: number][], tags: string[][]): GenreSlice[] {
  const weight = new Map<string, { name: string; w: number }>();
  artists.forEach(([, p], i) => {
    (tags[i] ?? []).slice(0, 3).forEach((tag, rank) => {
      const k = tagKey(tag);
      const cur = weight.get(k) ?? { name: titleCase(tag), w: 0 };
      cur.w += p * [1, 0.6, 0.4][rank];
      weight.set(k, cur);
    });
  });
  const top = [...weight.values()].sort((a, b) => b.w - a.w).slice(0, GENRE_SLICES);
  const total = top.reduce((n, g) => n + g.w, 0) || 1;
  return top.map((g) => ({ name: g.name, share: g.w / total }));
}

/** The most-played artists in a set of scrobbles, for the genre mix. */
export function topArtistsByPlays(scrobbles: Scrobble[]): [string, number][] {
  const plays = new Map<string, number>();
  for (const s of scrobbles) plays.set(s.artist, (plays.get(s.artist) ?? 0) + 1);
  return [...plays.entries()].sort((a, b) => b[1] - a[1]).slice(0, GENRE_ARTISTS);
}

/* ------------------------------------------------------------------ */
/* Daily log                                                           */
/* ------------------------------------------------------------------ */

/** One play, as any provider reports it (newest first in a list). */
export type Scrobble = {
  title: string;
  artist: string;
  album?: string;
  url?: string;
  artistUrl?: string;
  art: Artwork;
  loved: boolean;
  at: Date;
};

/** Group by local day, de-duplicate by (artist, track) — newest first. */
export function groupDays(scrobbles: Scrobble[], tz: string): LogDay[] {
  const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
  const days = new Map<string, { scrobbles: number; songs: Map<string, LoggedSong> }>();
  for (const s of scrobbles) {
    const date = dayOf.format(s.at);
    let day = days.get(date);
    if (!day) days.set(date, (day = { scrobbles: 0, songs: new Map() }));
    day.scrobbles++;
    const key = songKey(s.artist, s.title);
    const song = day.songs.get(key);
    if (song) {
      song.playsThatDay++;
      song.loved ||= s.loved;
    } else {
      day.songs.set(key, {
        title: s.title,
        artist: s.artist,
        album: s.album,
        url: s.url,
        artistUrl: s.artistUrl,
        art: s.art,
        loved: s.loved,
        playedAt: s.at.toISOString(),
        playsThatDay: 1,
      });
    }
  }

  return [...days.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, LOG_DAYS)
    .map(([date, d]) => ({
      date,
      scrobbles: d.scrobbles,
      songs: [...d.songs.values()].slice(0, SONGS_PER_DAY),
    }));
}

export const songKey = (artist: string, title: string) => `${artist.toLowerCase()}||${title.toLowerCase()}`;

/* ------------------------------------------------------------------ */
/* Recommender scoring (recommender.py)                                */
/* ------------------------------------------------------------------ */

/** recommender.py RULES, unchanged (minListeners is per provider). */
const RULES = {
  listenerWeight: 2.0,
  playcountWeight: 1.0,
  noveltyBonus: 8.0,
  familiarityBonus: 5.0,
  knownTrackPenalty: 4.0,
};
export const TARGET_COUNT = 5;

export type Candidate = {
  title: string;
  artist: string;
  url?: string;
  listeners: number;
  playcount: number;
  because: string;
};

export function score(
  c: Candidate,
  knownTracks: Set<string>,
  knownArtists: Set<string>,
  minListeners: number,
) {
  if (c.listeners < minListeners) return null;
  const isNewTrack = !knownTracks.has(songKey(c.artist, c.title));
  const isNewArtist = !knownArtists.has(c.artist.toLowerCase());

  let s = RULES.listenerWeight * Math.log10(c.listeners);
  if (c.playcount > 0) s += RULES.playcountWeight * Math.log10(c.playcount);

  let reason = "popular in my taste range";
  if (isNewTrack && isNewArtist) {
    s += RULES.noveltyBonus;
    reason = "new discovery";
  } else if (isNewTrack) {
    s += RULES.familiarityBonus;
    reason = "new track from a familiar artist";
  } else {
    s -= RULES.knownTrackPenalty;
  }
  return { s, reason };
}

/** _finalise(): de-dup → score → sort → top N, one pick per artist. */
export function finalise(
  candidates: Candidate[],
  scrobbles: Scrobble[],
  minListeners: number,
) {
  const knownTracks = new Set(scrobbles.map((s) => songKey(s.artist, s.title)));
  const knownArtists = new Set(scrobbles.map((s) => s.artist.toLowerCase()));
  const scored = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const key = songKey(c.artist, c.title);
    if (seen.has(key)) continue;
    seen.add(key);
    const r = score(c, knownTracks, knownArtists, minListeners);
    if (!r) continue;
    scored.push({
      title: c.title,
      artist: c.artist,
      url: c.url,
      listeners: c.listeners,
      score: Math.round(r.s * 100) / 100,
      reason: r.reason,
      because: c.because,
    });
  }
  scored.sort((a, b) => b.score - a.score);
  const picks: typeof scored = [];
  const pickedArtists = new Set<string>();
  for (const r of scored) {
    if (pickedArtists.has(r.artist)) continue;
    pickedArtists.add(r.artist);
    picks.push(r);
    if (picks.length === TARGET_COUNT) break;
  }
  return picks;
}
