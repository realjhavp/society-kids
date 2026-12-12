import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Society Kids",
    short_name: "Society Kids",
    description: "Kids' batches and camps in your society",
    start_url: "/coach",
    display: "standalone",
    background_color: "#f7f7f5",
    theme_color: "#368727",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
