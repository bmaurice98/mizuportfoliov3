import { NOT_CONNECTED, SKIPPED, pickProvider } from "@/util/listening/providers";
import { cacheHeaders, withSnapshot } from "@/util/listening/snapshots";
import { emptyRecommendations } from "@/util/listening/types";

/**
 * GET /api/listening/recommend — picks seeded from recent listening
 * (similar artists' top tracks, scored for novelty and popularity).
 * This fans out to ~25 upstream calls, so it's cached for hours.
 * Falls back to the saved picks in SpacetimeDB if the provider is down.
 */
export async function GET() {
  const provider = pickProvider();
  const recommend = provider?.recommend?.bind(provider);
  const { data, fresh } = await withSnapshot("recommend", recommend, () =>
    emptyRecommendations(recommend ? SKIPPED : NOT_CONNECTED),
  );
  return Response.json(data, {
    headers: cacheHeaders(fresh, "public, s-maxage=3600, stale-while-revalidate=21600"),
  });
}
