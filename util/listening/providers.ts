// Server-only: shared by the /api/listening/* route handlers.
import { lastfm } from "./lastfm";
import { listenbrainz } from "./listenbrainz";
import { spotify } from "./spotify";
import type { ListeningProvider } from "./types";

// Order = preference. Set LISTENING_PROVIDER=listenbrainz|lastfm|spotify to force one.
// ListenBrainz first: Last.fm's API now needs a Pro subscription.
const PROVIDERS: ListeningProvider[] = [listenbrainz, lastfm, spotify];

export function pickProvider(): ListeningProvider | undefined {
  const forced = process.env.LISTENING_PROVIDER;
  return PROVIDERS.find((p) => p.isConfigured() && (!forced || p.source === forced));
}

export const NOT_CONNECTED = "Not connected yet — listening stats will appear here.";
export const SKIPPED = "The turntable skipped — couldn't reach the music service.";
