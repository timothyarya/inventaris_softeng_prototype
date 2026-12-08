import type { NextConfig } from "next";

// Alamat server Express. Dibaca dari frontend/.env.local (lihat .env.example).
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Proxy /api/* ke Express agar cookie bersifat same-origin (tanpa CORS).
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
  allowedDevOrigins: [
    "*.ngrok-free.app", "*.ngrok-free.dev"
  ],
};

export default nextConfig;
