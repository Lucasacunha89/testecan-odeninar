"use client";

import { useEffect, useState } from "react";

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

let guardado: EventoInstalar | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); guardado = e as EventoInstalar; });
}

/** Registra o service worker (modo offline). Vai no layout raiz. */
export function RegistrarSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && location.hostname !== "localhost") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

/** Botão "Instalar app": no Android/Chrome usa o aviso nativo; no iPhone mostra como fazer. */
export default function Instalar() {
  const [modo, setModo] = useState<"oculto" | "nativo" | "ios">("oculto");
  const [ajudaIos, setAjudaIos] = useState(false);

  useEffect(() => {
    const instalado = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone;
    if (instalado) return;
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return setModo("ios");
    if (guardado) return setModo("nativo");
    const h = (e: Event) => { e.preventDefault(); guardado = e as EventoInstalar; setModo("nativo"); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  if (modo === "oculto") return null;

  async function instalar() {
    if (modo === "ios") return setAjudaIos((x) => !x);
    if (!guardado) return;
    await guardado.prompt();
    const { outcome } = await guardado.userChoice;
    if (outcome === "accepted") setModo("oculto");
    guardado = null;
  }

  return (
    <div className="instalar">
      <button type="button" className="btn ghost" onClick={instalar}>📲 Instalar o app no celular</button>
      {ajudaIos ? (
        <p className="muted">No iPhone: toque em <b>Compartilhar</b> (o quadrado com a seta) e depois em <b>Adicionar à Tela de Início</b>.</p>
      ) : null}
    </div>
  );
}
