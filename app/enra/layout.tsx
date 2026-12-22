import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./enra.css";

// Enra's type ramp is Inter only (Design_System.md / tokens.json v0.12.5).
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-enra",
  display: "swap",
});

const title = "Enra — Your life in live music";
const description =
  "Enra is a map-first concert journal. Log the shows you go to, keep the memories, discover venues near you and plan nights out with friends. Coming soon to iOS and Android.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Enra",
  alternates: { canonical: "/enra" },
  icons: {
    icon: [
      { url: "/enra/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/enra/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/enra/brand/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    title,
    description,
    url: "/enra",
    siteName: "Enra",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#101114",
  colorScheme: "dark",
};

export default function EnraLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className={`enra ${inter.variable}`}>{children}</div>;
}
