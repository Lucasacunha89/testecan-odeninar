"use client";

import { useEffect, useRef, useState } from "react";

/** Bipe curto com Web Audio (funciona sem arquivo de som). */
function bipe() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = t === 0.5 ? 1320 : 880;
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.22);
    });
  } catch {}
  try { navigator.vibrate?.([300, 120, 300]); } catch {}
}

/** Cronômetro de descanso: conta até zero, avisa com som e vibração. */
export default function Descanso({ segundos, aoFechar }: { segundos: number; aoFechar: () => void }) {
  const [fim, setFim] = useState(() => Date.now() + segundos * 1000);
  const [resta, setResta] = useState(segundos);
  const avisou = useRef(false);

  useEffect(() => {
    const t = setInterval(() => {
      const r = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
      setResta(r);
      if (r === 0 && !avisou.current) { avisou.current = true; bipe(); }
    }, 250);
    return () => clearInterval(t);
  }, [fim]);

  const total = Math.max(segundos, 1);
  const pct = Math.min(1, resta / total);
  const mm = Math.floor(resta / 60), ss = String(resta % 60).padStart(2, "0");

  return (
    <div className={`descanso ${resta === 0 ? "pronto" : ""}`} role="timer" aria-live="polite">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" className="trilho" />
        <circle cx="50" cy="50" r="44" className="progresso" style={{ strokeDashoffset: 276.5 * (1 - pct) }} />
      </svg>
      <div className="info">
        <span className="rot">{resta === 0 ? "Bora! Próxima série" : "Descanso"}</span>
        <b>{mm}:{ss}</b>
      </div>
      <div className="botoes">
        <button type="button" onClick={() => { avisou.current = false; setFim((f) => Math.max(f, Date.now()) + 15000); }}>+15 s</button>
        <button type="button" className="ok" onClick={aoFechar}>{resta === 0 ? "Fechar" : "Pular"}</button>
      </div>
    </div>
  );
}
