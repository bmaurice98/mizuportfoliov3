import { Providers } from "../providers";
import { CursorLayer } from "../CursorLayer";
import { NameGate } from "../NameGate";
import { GameHUD } from "@/components/ui/GameHUD";
import { LobbyToast } from "@/components/ui/lobbyToast";
import { ThemeSync } from "@/components/themeSync";
import { ListeningSync } from "@/components/realtime/listening";

// Portfolio chrome: the realtime cursor room, name prompt and game HUD.
// Routes outside this group (like /enra) render without any of it.
export default function PortfolioLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="portfolio-shell bg-background text-on-background font-body-md text-body-md min-h-screen relative overflow-x-hidden selection:bg-secondary-container selection:text-primary pt-20">
      <Providers>
        <NameGate />
        <ThemeSync />
        <ListeningSync />
        <LobbyToast />
        <CursorLayer />
        {children}
        <GameHUD />
        {/* <Footer /> */}
      </Providers>
    </div>
  );
}
