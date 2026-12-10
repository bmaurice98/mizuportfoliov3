// Server-only: used by the /api/listening/* route handlers.
/**
 * Last-good copies of the Heavy Rotation payloads, kept in SpacetimeDB
 * (`listening_snapshot` table, one row per endpoint).
 *
 *  - Every successful provider response is saved after the response is sent.
 *  - When the provider fails (or isn't configured), the saved copy is served
 *    instead, marked with `savedAt` so the UI can say how old it is.
 *  - The diary is merged day by day, so older days survive even though each
 *    fetch only covers the last week.
 *
 * Reads use the public HTTP SQL endpoint; writes call the
 * `save_listening_snapshot` reducer, which only accepts the identity behind
 * SPACETIMEDB_WRITER_TOKEN (see LISTENING_WRITERS in spacetimedb/src/index.ts).
 */
import { after } from "next/server";
import type { ListeningData, ListeningLog, Recommendations } from "./types";

export type SnapshotKind = "stats" | "log" | "recommend";

type Snapshotted = { updatedAt: string; savedAt?: string; notice?: string };

/** Days of diary kept in the snapshot (each fetch only returns 7). */
const STORED_LOG_DAYS = 30;
/** Days of diary served from a snapshot, same as a live response. */
const SERVED_LOG_DAYS = 7;
const TIMEOUT_MS = 4000;

// Same database the site's realtime features use; the server-only names win if set.
const host = () =>
  (process.env.SPACETIMEDB_HOST || process.env.NEXT_PUBLIC_SPACETIMEDB_HOST)?.replace(/\/$/, "");
const db = () => process.env.SPACETIMEDB_DB_NAME || process.env.NEXT_PUBLIC_SPACETIMEDB_DB_NAME;

async function stdb(path: string, init: RequestInit): Promise<Response> {
  const res = await fetch(`${host()}/v1/database/${db()}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`SpacetimeDB ${path} failed: ${res.status} ${await res.text()}`);
  return res;
}

export async function readSnapshot<T>(kind: SnapshotKind): Promise<T | null> {
  if (!host() || !db()) return null;
  try {
    const res = await stdb("/sql", {
      method: "POST",
      body: `SELECT json FROM listening_snapshot WHERE kind = '${kind}'`,
    });
    const [result] = (await res.json()) as { rows: [string][] }[];
    const json = result?.rows?.[0]?.[0];
    return json ? (JSON.parse(json) as T) : null;
  } catch (err) {
    console.error(`[listening/snapshot] read ${kind}`, err);
    return null;
  }
}

export async function writeSnapshot(kind: SnapshotKind, data: unknown): Promise<void> {
  const token = process.env.SPACETIMEDB_WRITER_TOKEN;
  if (!host() || !db() || !token) return;
  try {
    await stdb("/call/save_listening_snapshot", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([kind, JSON.stringify(data)]),
    });
  } catch (err) {
    console.error(`[listening/snapshot] write ${kind}`, err);
  }
}

/* ------------------------------------------------------------------ */
/* Per-endpoint rules                                                  */
/* ------------------------------------------------------------------ */

type Rules<T> = {
  /** Worth saving? Empty responses never overwrite a good snapshot. */
  hasData(data: T): boolean;
  /** Combine the fresh payload with the stored one before saving. */
  merge?(fresh: T, stored: T | null): T;
  /** Trim a stored payload to what a live response would hold. */
  serve?(stored: T): T;
};

const RULES: { stats: Rules<ListeningData>; log: Rules<ListeningLog>; recommend: Rules<Recommendations> } = {
  stats: {
    hasData: (d) => !!d.nowPlaying || d.topArtists.length + d.topAlbums.length + d.topTracks.length > 0,
  },
  log: {
    hasData: (d) => d.days.length > 0,
    merge(fresh, stored) {
      const byDate = new Map((stored?.days ?? []).map((d) => [d.date, d]));
      for (const d of fresh.days) byDate.set(d.date, d);
      const days = [...byDate.values()]
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, STORED_LOG_DAYS);
      return { ...fresh, days };
    },
    serve: (stored) => ({ ...stored, days: stored.days.slice(0, SERVED_LOG_DAYS) }),
  },
  recommend: {
    hasData: (d) => d.items.length > 0,
  },
};

/**
 * Run `load` and return its result, saving it as the new snapshot. If `load`
 * is missing or throws, return the saved snapshot instead, or `empty` when
 * there is none. `fresh` says which one the caller got.
 */
export async function withSnapshot<K extends SnapshotKind, T extends Snapshotted>(
  kind: K,
  load: (() => Promise<T>) | undefined,
  empty: () => T,
): Promise<{ data: T; fresh: boolean }> {
  const rules = RULES[kind] as unknown as Rules<T>;

  // A live answer with nothing in it (e.g. ListenBrainz stats not computed
  // yet, or a quiet week) is kept only if there's no saved copy to show.
  let liveButEmpty: T | null = null;

  if (load) {
    try {
      const data = await load();
      if (rules.hasData(data)) {
        after(async () => {
          const stored = rules.merge ? await readSnapshot<T>(kind) : null;
          await writeSnapshot(kind, rules.merge ? rules.merge(data, stored) : data);
        });
        return { data, fresh: true };
      }
      liveButEmpty = data;
    } catch (err) {
      console.error(`[listening/${kind}]`, err);
    }
  }

  const stored = await readSnapshot<T>(kind);
  if (stored && rules.hasData(stored)) {
    const data = rules.serve ? rules.serve(stored) : stored;
    // The stored payload's own updatedAt is when it was last fetched live.
    return { data: { ...data, savedAt: stored.updatedAt, notice: undefined }, fresh: false };
  }
  return liveButEmpty ? { data: liveButEmpty, fresh: true } : { data: empty(), fresh: false };
}

/** Cache headers: long for live data, short for fallbacks so recovery shows quickly. */
export function cacheHeaders(fresh: boolean, live: string): HeadersInit {
  return { "Cache-Control": fresh ? live : "public, s-maxage=60, stale-while-revalidate=300" };
}
