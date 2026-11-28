import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
      {
        protocol: "https",
        hostname: "**.byeauto.com.br",
      },
      {
        protocol: "https",
        hostname: "**.revintz.com.br",
      },
    ],
  },
};

export default nextConfig;
