"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Animacao, Pose } from "@/lib/guia";

const L = { tronco: 60, coxa: 46, canela: 46, braco: 34, antebraco: 32, cabeca: 11 };
const PISO = 0;

type P = { x: number; y: number };
// 0 = para baixo, 90 = para frente, 180 = para cima (SVG: y cresce para baixo)
const v = (graus: number, len: number): P => {
  const r = (graus * Math.PI) / 180;
  return { x: Math.sin(r) * len, y: Math.cos(r) * len };
};
const soma = (a: P, b: P): P => ({ x: a.x + b.x, y: a.y + b.y });

function esqueleto(p: Pose) {
  const quadril = { x: 0, y: 0 };
  const pescoco = soma(quadril, v(p.tronco, L.tronco));
  const cabeca = soma(pescoco, v(p.tronco, L.cabeca + 4));
  const joelho = soma(quadril, v(p.coxa, L.coxa));
  const tornozelo = soma(joelho, v(p.canela, L.canela));
  const joelhoT = soma(quadril, v(p.coxaTras, L.coxa));
  const tornozeloT = soma(joelhoT, v(p.canelaTras, L.canela));
  const cotovelo = soma(pescoco, v(p.braco, L.braco));
  const mao = soma(cotovelo, v(p.antebraco, L.antebraco));
  const cotoveloT = soma(pescoco, v(p.bracoTras, L.braco));
  const maoT = soma(cotoveloT, v(p.antebracoTras, L.antebraco));
  const pts = { quadril, pescoco, cabeca, joelho, tornozelo, joelhoT, tornozeloT, cotovelo, mao, cotoveloT, maoT };
  // Apoia o ponto mais baixo no piso e fixa o tornozelo da frente em x = 0.
  const todos = Object.entries(pts).filter(([k]) => k !== "cabeca").map(([, q]) => q.y);
  const dy = PISO - Math.max(...todos, cabeca.y + L.cabeca);
  const dx = -tornozelo.x;
  const mov = (q: P): P => ({ x: q.x + dx, y: q.y + dy });
  return Object.fromEntries(Object.entries(pts).map(([k, q]) => [k, mov(q)])) as typeof pts;
}

const difAng = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;
const suave = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
function misturar(a: Pose, b: Pose, t: number): Pose {
  const r = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => (r[k] = a[k] + difAng(a[k], b[k]) * t));
  return r;
}

export default function Boneco({ anim }: { anim: Animacao }) {
  const [t, setT] = useState(0);
  const [fase, setFase] = useState<"ida" | "volta">("ida");
  const [tocando, setTocando] = useState(true);
  const [lento, setLento] = useState(false);
  const relogio = useRef({ inicio: 0, pausadoEm: 0 });

  const ida = Math.min(Math.max(anim.segundosIda, 0.6), 4);
  const volta = Math.min(Math.max(anim.segundosVolta, 0.6), 4);
  const ciclo = ida + volta + 0.8;

  useEffect(() => {
    if (!tocando) return;
    let raf = 0;
    const r = relogio.current;
    r.inicio = performance.now() - r.pausadoEm;
    const passo = (agora: number) => {
      const fator = lento ? 0.5 : 1;
      const s = (((agora - r.inicio) / 1000) * fator) % ciclo;
      r.pausadoEm = agora - r.inicio;
      if (s < ida) { setFase("ida"); setT(suave(s / ida)); }
      else if (s < ida + 0.4) { setFase("ida"); setT(1); }
      else if (s < ida + 0.4 + volta) { setFase("volta"); setT(1 - suave((s - ida - 0.4) / volta)); }
      else { setFase("volta"); setT(0); }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [tocando, lento, ida, volta, ciclo]);

  // Enquadramento fixo calculado pelas duas poses extremas.
  const caixa = useMemo(() => {
    const ps = [0, 0.5, 1].flatMap((k) => Object.values(esqueleto(misturar(anim.inicio, anim.fim, k))));
    const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
    const minX = Math.min(...xs, -40) - 30, maxX = Math.max(...xs, 40) + 30;
    const minY = Math.min(...ys) - 30, maxY = PISO + 14;
    return { minX, minY, w: maxX - minX, h: maxY - minY };
  }, [anim]);

  const s = esqueleto(misturar(anim.inicio, anim.fim, t));
  const seg = (a: P, b: P, cls: string) => <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={cls} />;
  const polia = { x: caixa.minX + caixa.w - 18, y: anim.equipamento === "cabo-alto" ? caixa.minY + 14 : PISO - 10 };

  return (
    <figure className="boneco">
      <svg viewBox={`${caixa.minX} ${caixa.minY} ${caixa.w} ${caixa.h}`} role="img" aria-label="Animação ilustrativa do movimento">
        <defs>
          {/* userSpaceOnUse: com objectBoundingBox, linhas retas (vertical/horizontal) somem */}
          <linearGradient id="gCorpo" gradientUnits="userSpaceOnUse" x1={0} y1={caixa.minY} x2={0} y2={PISO}>
            <stop offset="0" stopColor="var(--amber)" />
            <stop offset="1" stopColor="var(--magenta)" />
          </linearGradient>
        </defs>
        <line x1={caixa.minX} y1={PISO + 2} x2={caixa.minX + caixa.w} y2={PISO + 2} className="piso" />

        {anim.banco === "assento" && <rect x={s.quadril.x - 26} y={s.quadril.y + 5} width={40} height={Math.max(PISO - s.quadril.y - 5, 4)} rx={4} className="banco" />}
        {anim.banco === "reto" && (
          <rect x={Math.min(s.quadril.x, s.pescoco.x) - 8} y={Math.max(s.quadril.y, s.pescoco.y) + 6} width={Math.abs(s.pescoco.x - s.quadril.x) + 16} height={Math.max(PISO - Math.max(s.quadril.y, s.pescoco.y) - 6, 4)} rx={3} className="banco" />
        )}
        {anim.banco === "inclinado" && (
          <polygon points={`${s.quadril.x},${s.quadril.y + 7} ${s.pescoco.x},${s.pescoco.y + 7} ${s.pescoco.x},${PISO} ${s.quadril.x},${PISO}`} className="banco" />
        )}

        {(anim.equipamento === "cabo-alto" || anim.equipamento === "cabo-baixo") && (
          <>
            <circle cx={polia.x} cy={polia.y} r={6} className="equip" />
            {seg(polia, s.mao, "cabo")}
          </>
        )}

        <g className="tras">
          {seg(s.quadril, s.joelhoT, "osso")}
          {seg(s.joelhoT, s.tornozeloT, "osso")}
          {seg(s.tornozeloT, { x: s.tornozeloT.x + 10, y: s.tornozeloT.y }, "osso")}
          {seg(s.pescoco, s.cotoveloT, "osso")}
          {seg(s.cotoveloT, s.maoT, "osso")}
        </g>
        <g className="frente">
          {seg(s.quadril, s.pescoco, "osso tronco")}
          {seg(s.quadril, s.joelho, "osso")}
          {seg(s.joelho, s.tornozelo, "osso")}
          {seg(s.tornozelo, { x: s.tornozelo.x + 10, y: s.tornozelo.y }, "osso")}
          {seg(s.pescoco, s.cotovelo, "osso")}
          {seg(s.cotovelo, s.mao, "osso")}
          <circle cx={s.cabeca.x} cy={s.cabeca.y} r={L.cabeca} className="cabeca" />
          {[s.quadril, s.joelho, s.cotovelo, s.pescoco].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3.2} className="junta" />)}
        </g>

        {anim.equipamento === "barra" && <circle cx={s.mao.x} cy={s.mao.y} r={15} className="anilha" />}
        {anim.equipamento === "halteres" && (
          <>
            <rect x={s.maoT.x - 9} y={s.maoT.y - 5} width={18} height={10} rx={3} className="equip tras" />
            <rect x={s.mao.x - 9} y={s.mao.y - 5} width={18} height={10} rx={3} className="equip" />
          </>
        )}
        {anim.equipamento === "maquina" && <rect x={s.mao.x - 7} y={s.mao.y - 7} width={14} height={14} rx={4} className="equip" />}
      </svg>
      <figcaption>
        <span className={`fase ${fase}`}>{fase === "ida" ? anim.rotuloIda : anim.rotuloVolta}</span>
        <span className="controles">
          <button type="button" onClick={() => setTocando((x) => !x)}>{tocando ? "Pausar" : "Tocar"}</button>
          <button type="button" onClick={() => setLento((x) => !x)} aria-pressed={lento}>{lento ? "Velocidade normal" : "Câmera lenta"}</button>
        </span>
      </figcaption>
    </figure>
  );
}
