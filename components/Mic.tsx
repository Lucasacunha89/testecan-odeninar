"use client";

import { useMicrofone } from "@/lib/voz";

/** Botão de microfone: escreve no campo o que a pessoa falar; envia sozinho ao terminar, se pedirem. */
export default function Mic({ aoTexto, aoFinal }: { aoTexto: (t: string) => void; aoFinal?: (t: string) => void }) {
  const mic = useMicrofone((texto, final) => {
    aoTexto(texto);
    if (final && texto && aoFinal) aoFinal(texto);
  });
  if (!mic.suportado) return null;
  return (
    <>
      <button
        type="button"
        className={`mic ${mic.ouvindo ? "on" : ""}`}
        onClick={mic.ouvindo ? mic.parar : mic.ouvir}
        aria-pressed={mic.ouvindo}
        aria-label={mic.ouvindo ? "Parar de ouvir" : "Falar em vez de digitar"}
        title={mic.ouvindo ? "Ouvindo… toque para parar" : "Falar"}
      >
        🎤
      </button>
      {mic.erro ? <span className="erro mic-erro" role="alert">{mic.erro}</span> : null}
    </>
  );
}
