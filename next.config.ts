import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],
  allowedDevOrigins: ["192.168.31.173", "192.168.1.2", "192.168.1.5", "192.168.1.9", "192.168.1.11", "127.0.0.1"],
  outputFileTracingIncludes: {
    "/api/daily-poster/discover": ["./ocr-models/**/*"],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
