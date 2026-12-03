import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  serverExternalPackages: [
    "@whiskeysockets/baileys",
    "pino",
    "qrcode",
    "sharp",
    "jimp",
  ],
};

export default nextConfig;
