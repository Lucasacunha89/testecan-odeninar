import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Personalise.AI — seu personal de bolso",
    short_name: "Personalise",
    description: "Monte ou entenda sua ficha, veja como executar cada exercício e registre seus treinos.",
    start_url: "/fichas",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07031a",
    theme_color: "#07031a",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Treinar agora", url: "/treino", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Minhas fichas", url: "/fichas", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
