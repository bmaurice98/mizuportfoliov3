// Which apps may open Enra's friend links directly, without the page at
// /enra/connect/<token>. Phones read the two /.well-known files built from this
// when the app is installed, so have them live before a new build goes out.
// Nothing here is secret: both files are public by design.

export const APP_ID = "tech.devmizu.enra";

// The only path the app opens. Terms, Privacy and Support stay in the browser.
export const LINK_PATH = "/enra/connect/";

// The team that signs the iPhone app (Apple Developer, Membership details).
export const APPLE_TEAM_ID = "TODO";

// Google Play signs the Android app again with its own key, so this is the
// "App signing key certificate" in Play Console, not the upload key.
export const ANDROID_SHA256 = ["TODO"];
