"use client";

import { useEffect, useRef, useState } from "react";
import Mic from "./Mic";
import { STORAGE, type Perfil } from "@/lib/fichas";
import { gravar, ler, postar } from "@/lib/imagem";
import { calar, falar } from "@/lib/voz";

const CHAVE_VOZ = "personalise:ler-respostas";

type Msg = { papel: "aluno" | "personal"; texto: string };

export default function Duvidas({ contexto, sugestoes, titulo = "Pergunte ao seu personal" }: { contexto?: string; sugestoes: string[]; titulo?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [lerEmVoz, setLerEmVoz] = useState(false);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => fim.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), [msgs, enviando]);
  useEffect(() => { setLerEmVoz(ler<boolean>(CHAVE_VOZ) ?? false); return calar; }, []);

  function alternarVoz() {
    const v = !lerEmVoz;
    setLerEmVoz(v);
    gravar(CHAVE_VOZ, v);
    if (!v) calar();
  }

  async function enviar(pergunta: string) {
    const p = pergunta.trim();
    if (!p || enviando) return;
    const historico = [...msgs, { papel: "aluno" as const, texto: p }];
    setMsgs(historico);
    setTexto("");
    setEnviando(true);
    setErro(null);
    const r = await postar<{ resposta: string }>("/api/duvida", { historico: historico.slice(-12), contexto, perfil: ler<Perfil>(STORAGE.perfil) });
    if (r.ok) {
      setMsgs([...historico, { papel: "personal", texto: r.dados.resposta }]);
      if (lerEmVoz) falar(r.dados.resposta);
    } else setErro(r.erro);
    setEnviando(false);
  }

  return (
    <section className="card duvidas" aria-label={titulo}>
      <div className="cab">
        <h2>💬 {titulo}</h2>
        <button type="button" className={`voz ${lerEmVoz ? "on" : ""}`} onClick={alternarVoz} aria-pressed={lerEmVoz} title="Ler as respostas em voz alta">
          {lerEmVoz ? "🔊 Voz ligada" : "🔈 Ouvir respostas"}
        </button>
      </div>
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
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva ou fale sua dúvida…" maxLength={600} aria-label="Sua dúvida" />
        <Mic aoTexto={setTexto} aoFinal={(t) => enviar(t)} />
        <button type="submit" className="btn" disabled={enviando || !texto.trim()}>Enviar</button>
      </form>
      {erro ? <p className="erro" role="alert">{erro}</p> : null}
    </section>
  );
}
