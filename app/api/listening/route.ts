import { NOT_CONNECTED, SKIPPED, pickProvider } from "@/util/listening/providers";
import { cacheHeaders, withSnapshot } from "@/util/listening/snapshots";
import { emptyListening } from "@/util/listening/types";

/**
 * GET /api/listening — listening stats for the Heavy Rotation record.
 * Uses the first configured provider. Upstream calls are cached for 5 minutes
 * (fetch `next.revalidate` inside the provider); secrets never reach the client.
 * If the provider is down, the last good response is served from SpacetimeDB.
 */
export async function GET() {
  const provider = pickProvider();
  const { data, fresh } = await withSnapshot(
    "stats",
    provider && (() => provider.fetch()),
    () => emptyListening(provider ? SKIPPED : NOT_CONNECTED),
  );
  return Response.json(data, {
    headers: cacheHeaders(fresh, "public, s-maxage=300, stale-while-revalidate=600"),
  });
}
