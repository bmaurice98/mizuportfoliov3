import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Left to inference, a stray
  // lockfile in a parent folder (e.g. ~/package-lock.json) makes Turbopack
  // treat the whole home folder as the project, which piles up PostCSS
  // workers until the machine runs out of processes.
  turbopack: {
    root: path.join(__dirname),
  },
  // The original pages now live as records in the store. Temporary (307) so
  // they can be brought back without browsers caching the redirect forever.
  async redirects() {
    return [
      { source: "/projects", destination: "/?record=discography", permanent: false },
      { source: "/experience", destination: "/?record=session-work", permanent: false },
      { source: "/contact", destination: "/?record=contact", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        search: "",
      },
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        port: "",
        search: "",
      }
    ],
  },
};

export default nextConfig;
