import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.EHITNET_ADMIN_DEV === "1" ? ".next-admin" : ".next",
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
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
};

export default nextConfig;
