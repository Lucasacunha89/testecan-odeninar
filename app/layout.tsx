import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegistrarSW } from "@/components/Instalar";

export const metadata: Metadata = {
  metadataBase: new URL("https://testecan-odeninar.vercel.app"),
  title: "Personalise.AI — seu personal de bolso",
  description: "Monte ou entenda sua ficha de treino com IA, veja como executar cada exercício e descubra o que fazer em cada aparelho da sua academia.",
  openGraph: {
    title: "Personalise.AI — seu personal de bolso",
    description: "Tenha na palma da mão o seu personal!",
    images: ["/assets/personagem-poster.jpg"],
  },
  appleWebApp: { capable: true, title: "Personalise", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-180.png" },
};

export const viewport: Viewport = { themeColor: "#07031a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;900&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="bg" aria-hidden="true">
          <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
          <div className="grid" /><div className="noise" />
        </div>
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
