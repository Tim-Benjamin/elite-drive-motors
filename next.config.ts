import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Car photos are served from your Supabase storage bucket.
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/car-photos/**" },
    ],
  },
  experimental: {
    // Photos are shrunk in the browser first, so 5 MB is plenty.
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
