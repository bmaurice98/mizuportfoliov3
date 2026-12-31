import { ANDROID_SHA256, APP_ID } from "@/app/enra/app-links";

export const dynamic = "force-static";

export function GET() {
  return Response.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: APP_ID,
        sha256_cert_fingerprints: ANDROID_SHA256,
      },
    },
  ]);
}
