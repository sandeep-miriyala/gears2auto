import type { NextConfig } from "next";

// Served at https://sandeep-miriyala.github.io/gears2auto/ (a GitHub Pages *project* site,
// not a user/org root site), so every asset and route needs the "/gears2auto" prefix.
// Set NEXT_PUBLIC_BASE_PATH in the GitHub Actions workflow; it's empty for local dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  images: {
    unoptimized: true, // static export has no image optimization server
  },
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
