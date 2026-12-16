import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Allow opening the dev server from other devices on the LAN (e.g. a phone at
  // http://10.120.102.136:3000). Without this, Next 16 blocks its own /_next
  // dev resources for non-localhost hosts and the app never hydrates.
  allowedDevOrigins: ["192.168.1.42", "10.120.102.136", "127.0.0.1"],
};

export default nextConfig;
