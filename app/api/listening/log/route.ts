import { NOT_CONNECTED, SKIPPED, pickProvider } from "@/util/listening/providers";
import { cacheHeaders, withSnapshot } from "@/util/listening/snapshots";
import { emptyLog } from "@/util/listening/types";

/**
 * GET /api/listening/log — the listening diary (five unique songs a day,
 * enriched with genres and play counts) and the week's genre mix.
 * Falls back to the saved diary in SpacetimeDB if the provider is down.
 */
export async function GET() {
  const provider = pickProvider();
  const log = provider?.log?.bind(provider);
  const { data, fresh } = await withSnapshot("log", log, () =>
    emptyLog(log ? SKIPPED : NOT_CONNECTED),
  );
  return Response.json(data, {
    headers: cacheHeaders(fresh, "public, s-maxage=300, stale-while-revalidate=900"),
  });
}
