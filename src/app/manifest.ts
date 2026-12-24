import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.BASE_PATH || "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "IITMBS",
    short_name: "IITMBS",
    description: "A study companion for the IIT Madras BS in Data Science and Applications.",
    id: `${base}/`,
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#0c0c0c",
    theme_color: "#0c0c0c",
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${base}/icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${base}/icons/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "My courses", url: `${base}/tools/my-term/` },
      { name: "Degree planner", url: `${base}/tools/planner/` },
      { name: "Grade calculator", url: `${base}/tools/calculator/` },
    ],
  };
}
