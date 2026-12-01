"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Reconhecimento de fala do próprio navegador (Chrome/Edge/Android/Safari recente). Nada é gravado.
type Reconhecedor = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
};

function criar(): Reconhecedor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

/** Microfone: chama aoOuvir com o texto (parcial e final). */
export function useMicrofone(aoOuvir: (texto: string, final: boolean) => void) {
  const [suportado, setSuportado] = useState(false);
  const [ouvindo, setOuvindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const rec = useRef<Reconhecedor | null>(null);
  const cb = useRef(aoOuvir);
  cb.current = aoOuvir;

  useEffect(() => setSuportado(criar() !== null), []);

  const parar = useCallback(() => rec.current?.stop(), []);
  const ouvir = useCallback(() => {
    const r = criar();
    if (!r) return;
    rec.current = r;
    r.lang = "pt-BR";
    r.interimResults = true;
    r.continuous = false;
    r.onresult = (e) => {
      const partes = Array.from(e.results);
      const texto = partes.map((p) => p[0].transcript).join(" ").trim();
      cb.current(texto, partes.every((p) => p.isFinal));
    };
    r.onerror = (e) => setErro(e.error === "not-allowed" ? "Permita o uso do microfone no navegador." : e.error === "no-speech" ? "Não ouvi nada. Tente de novo." : "Não consegui ouvir agora.");
    r.onend = () => setOuvindo(false);
    setErro(null);
    setOuvindo(true);
    try { r.start(); } catch { setOuvindo(false); }
  }, []);

  return { suportado, ouvindo, erro, ouvir, parar };
}

/** Lê um texto em voz alta em português. */
export function falar(texto: string) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(texto.replace(/[*_#>`]/g, ""));
    u.lang = "pt-BR";
    const voz = s.getVoices().find((v) => v.lang?.toLowerCase().startsWith("pt-br")) ?? s.getVoices().find((v) => v.lang?.toLowerCase().startsWith("pt"));
    if (voz) u.voice = voz;
    u.rate = 1.05;
    s.speak(u);
  } catch {}
}

export function calar() {
  try { window.speechSynthesis?.cancel(); } catch {}
}
