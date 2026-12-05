import type { MetadataRoute } from "next";

/** Damit sich die App am Handy (Android & iOS) auf den Startbildschirm legen lässt. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zeitungsdeutsch – Zusammenfassen lernen",
    short_name: "Zeitungsdeutsch",
    description: "Mit Zeitungsartikeln Deutsch verbessern: lesen, verstehen, zusammenfassen.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f4",
    theme_color: "#faf8f4",
    lang: "de-AT",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
