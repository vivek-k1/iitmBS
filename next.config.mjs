import path from "path";
import { fileURLToPath } from "url";

const basePath = process.env.BASE_PATH || "";
const root = path.dirname(fileURLToPath(import.meta.url));

// The export and GitHub Pages serve public/notes/rl/sarsa/index.html at /notes/rl/sarsa/. The dev server does not, so it gets rewrites.
const dev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(dev
    ? {
        rewrites: async () => [
          { source: "/notes/:set/", destination: "/notes/:set/index.html" },
          { source: "/notes/:set/:page/", destination: "/notes/:set/:page/index.html" },
        ],
      }
    : { output: "export" }),
  images: { unoptimized: true },
  trailingSlash: true,
  outputFileTracingRoot: root,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
};

export default nextConfig;
