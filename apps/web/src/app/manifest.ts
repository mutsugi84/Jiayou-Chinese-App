import type { MetadataRoute } from "next";
import copy from "@/i18n/vi.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: copy.metadata.title,
    short_name: copy.metadata.shortName,
    lang: copy.locale,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f4faf6",
    theme_color: "#157044",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
