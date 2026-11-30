"use client";

import { useEffect, useRef, useState } from "react";
import { STORAGE, type Perfil } from "@/lib/fichas";
import { ler, postar } from "@/lib/imagem";

type Msg = { papel: "aluno" | "personal"; texto: string };

export default function Duvidas({ contexto, sugestoes, titulo = "Pergunte ao seu personal" }: { contexto?: string; sugestoes: string[]; titulo?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => fim.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), [msgs, enviando]);

  async function enviar(pergunta: string) {
    const p = pergunta.trim();
    if (!p || enviando) return;
    const historico = [...msgs, { papel: "aluno" as const, texto: p }];
    setMsgs(historico);
    setTexto("");
    setEnviando(true);
    setErro(null);
    const r = await postar<{ resposta: string }>("/api/duvida", { historico: historico.slice(-12), contexto, perfil: ler<Perfil>(STORAGE.perfil) });
    if (r.ok) setMsgs([...historico, { papel: "personal", texto: r.dados.resposta }]);
    else setErro(r.erro);
    setEnviando(false);
  }

  return (
    <section className="card duvidas" aria-label={titulo}>
      <h2>💬 {titulo}</h2>
      {msgs.length === 0 ? (
        <div className="chips">
          {sugestoes.map((s) => <button key={s} type="button" onClick={() => enviar(s)}>{s}</button>)}
        </div>
      ) : (
        <div className="conversa" aria-live="polite">
          {msgs.map((m, i) => <p key={i} className={`bolha ${m.papel}`}>{m.texto}</p>)}
          {enviando ? <p className="bolha personal digitando">Pensando…</p> : null}
          <div ref={fim} />
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); enviar(texto); }} className="linha">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva sua dúvida…" maxLength={600} aria-label="Sua dúvida" />
        <button type="submit" className="btn" disabled={enviando || !texto.trim()}>Enviar</button>
      </form>
      {erro ? <p className="erro" role="alert">{erro}</p> : null}
    </section>
  );
}
