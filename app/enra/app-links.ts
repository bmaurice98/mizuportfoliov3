// Which apps may open Enra's friend links directly, without the page at
// /enra/connect/<token>. Phones read the two /.well-known files built from this
// when the app is installed, so have them live before a new build goes out.
// Nothing here is secret: both files are public by design.

export const APP_ID = "tech.devmizu.enra";

// The only path the app opens. Terms, Privacy and Support stay in the browser.
export const LINK_PATH = "/enra/connect/";

// The team that signs the iPhone app (Apple Developer, Membership details).
export const APPLE_TEAM_ID = "6NRMAU4M9T";

// Google Play signs the Android app again with its own key, so these are the
// "App signing key" certificates in Play Console (read Dec 30, 2026), not the
// upload key. The signing key was changed once, so Play lists three. Its ready-made
// Digital Asset Links snippet had only the previous one: don't paste it over these.
export const ANDROID_SHA256 = [
  // current
  "F3:05:FE:B6:8A:1E:3A:C5:3F:ED:23:3A:3D:41:E7:E0:61:9E:FE:54:3B:89:02:5C:D6:3A:E4:EF:82:E4:7E:82",
  // current, post-quantum (Google calls it beta)
  "52:3D:D8:23:C9:28:A9:DB:B1:36:75:52:38:A3:D7:F0:8F:5E:A4:1A:42:C7:83:83:BB:2B:59:87:47:65:28:29",
  // previous, for installs signed before the key changed
  "6F:30:3F:6F:BE:F6:3B:74:65:84:5D:62:6E:B3:44:F8:66:41:77:BF:A6:64:5A:7E:68:74:DD:78:28:64:F6:4A",
];
