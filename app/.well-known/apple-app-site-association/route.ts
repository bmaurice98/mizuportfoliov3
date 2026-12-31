import { APP_ID, APPLE_TEAM_ID, LINK_PATH } from "@/app/enra/app-links";

export const dynamic = "force-static";

// A route, not a file in public/: the name has no extension, so a static file
// would not be served as JSON.
export function GET() {
  return Response.json({
    applinks: {
      details: [
        {
          appIDs: [`${APPLE_TEAM_ID}.${APP_ID}`],
          components: [{ "/": `${LINK_PATH}*`, comment: "Friend links" }],
        },
      ],
    },
  });
}
