import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.31.173", "192.168.1.2", "127.0.0.1"],

  images: {
    unoptimized: true,
  },
};

export default nextConfig;
