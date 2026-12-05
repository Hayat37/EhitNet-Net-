import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: isGithubPages ? "export" : undefined,
  basePath: isGithubPages ? "/EhitNet-Net-" : "",
  assetPrefix: isGithubPages ? "/EhitNet-Net-/" : "",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
