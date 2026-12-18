import { BASE_PATH } from "@/lib/basePath";

export const dynamic = "force-static";

export default function manifest() {
  return {
    name: "VinIO - Cantina Alessio Gatto",
    short_name: "VinIO",
    description: "La cantina privata di Alessio Gatto",
    start_url: `${BASE_PATH}/`,
    scope: `${BASE_PATH}/`,
    display: "standalone",
    background_color: "#0f0d0d",
    theme_color: "#0f0d0d",
    icons: [
      { src: `${BASE_PATH}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${BASE_PATH}/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
  };
}
