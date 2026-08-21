import type { NextConfig } from "next";

const apiOrigin = process.env.API_BASE_URL ?? "http://localhost:5261";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
