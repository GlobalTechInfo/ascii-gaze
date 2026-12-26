import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /* Allow phone browsers reaching this dev server via the Tailscale IP
     (dev mode otherwise serves HTML but blocks the JS from that origin). */
  allowedDevOrigins: ["100.84.221.85"],
  /* cacheComponents/partialPrefetching are intentionally NOT set: they are
     Node-runtime features and block the static export below, which is all
     this fully client-side app needs. */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /* Fully client-side app: build one portable static site (`out/`) so the
     same build deploys to Vercel, Netlify, or any static host. */
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
