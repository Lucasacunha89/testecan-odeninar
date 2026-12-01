"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Mic from "./Mic";
import { STORAGE, type Ficha, type Perfil, type PlanoSalvo } from "@/lib/fichas";
import { gravar, ler, postar } from "@/lib/imagem";
import { CHAVE_TREINO_HOJE } from "@/lib/treino";

type Resposta = { mensagem: string; escopo: "so-hoje" | "plano" | "nenhum"; fichas: Ficha[] };

// Comandos prontos. Os que terminam em "…" pedem um complemento antes de enviar.
const COMANDOS = [
  { rotulo: "⏱️ Só tenho 30 min", texto: "Só tenho 30 minutos hoje." },
  { rotulo: "🚧 Aparelho ocupado", texto: "O aparelho do exercício … está ocupado, troca para mim." },
  { rotulo: "🩹 Estou com dor", texto: "Estou com dor em … hoje." },
  { rotulo: "🪶 Mais leve", texto: "Deixa o treino um pouco mais leve." },
  { rotulo: "🔥 Mais puxado", texto: "Quero o treino mais puxado." },
  { rotulo: "🎯 Focar em…", texto: "Quero focar mais em …" },
];

/** Comandos rápidos que ajustam a ficha com a IA. */
export default function AjustesRapidos({ plano, fichaAtual, aoMudarPlano }: { plano: PlanoSalvo; fichaAtual: number; aoMudarPlano: (p: PlanoSalvo) => void }) {
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [res, setRes] = useState<Resposta | null>(null);

  async function enviar(comando: string) {
    const c = comando.trim();
    if (c.length < 2 || enviando) return;
    if (c.includes("…")) { setTexto(c); return; } // falta completar
    setEnviando(true); setErro(null); setRes(null);
    const r = await postar<Resposta>("/api/fichas/ajustar", { comando: c, fichas: plano.fichas, fichaAtual, perfil: ler<Perfil>(STORAGE.perfil) });
    if (r.ok) { setRes(r.dados); setTexto(""); }
    else setErro(r.erro);
    setEnviando(false);
  }

  function aplicarNoPlano() {
    if (!res) return;
    gravar("personalise:plano-anterior", plano);
    const novo = { ...plano, fichas: res.fichas };
    gravar(STORAGE.plano, novo);
    aoMudarPlano(novo);
    setRes(null);
  }

  function treinarHoje() {
    if (!res) return;
    gravar(CHAVE_TREINO_HOJE, res.fichas[fichaAtual] ?? res.fichas[0]);
    router.push("/treino?hoje=1");
  }

  const mudou = res && res.escopo !== "nenhum";
  const fichaNova = res?.fichas[fichaAtual];
  const antes = new Set(plano.fichas[fichaAtual]?.itens.map((i) => i.nomeExibido));

  return (
    <section className="card" aria-label="Ajustar ficha">
      <h2>⚡ Ajustar com um comando</h2>
      <div className="chips">
        {COMANDOS.map((c) => <button key={c.rotulo} type="button" onClick={() => enviar(c.texto)} disabled={enviando}>{c.rotulo}</button>)}
      </div>
      <form className="linha" onSubmit={(e) => { e.preventDefault(); enviar(texto.replace(/…/g, "").trim() || texto); }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: hoje o leg press está ocupado" maxLength={400} aria-label="Comando para ajustar a ficha" />
        <Mic aoTexto={setTexto} aoFinal={(t) => enviar(t)} />
        <button type="submit" className="btn" disabled={enviando || texto.trim().length < 2}>{enviando ? "…" : "Ajustar"}</button>
      </form>
      {enviando ? <p className="muted" aria-live="polite">Ajustando sua ficha…</p> : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}

      {res ? (
        <div className="ajuste" aria-live="polite">
          <p>{res.mensagem}</p>
          {mudou && fichaNova ? (
            <>
              <p className="muted">{fichaNova.titulo} ficaria assim:</p>
              <ul>
                {fichaNova.itens.map((i, n) => (
                  <li key={n}>{antes.has(i.nomeExibido) ? "" : "🆕 "}<b>{i.nomeExibido}</b> {i.series ? `${i.series}×${i.repeticoes ?? ""}` : ""}{i.nota && !antes.has(i.nomeExibido) ? <span className="muted"> · {i.nota}</span> : null}</li>
                ))}
              </ul>
              <div className="acoes">
                <button type="button" className="btn" onClick={treinarHoje}>Treinar assim hoje</button>
                {res.escopo === "plano" ? <button type="button" className="btn ghost" onClick={aplicarNoPlano}>Salvar na minha ficha</button> : null}
                <button type="button" className="link" onClick={() => setRes(null)}>Descartar</button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
