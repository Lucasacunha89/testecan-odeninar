"use client";

import { useState } from "react";
import Link from "next/link";
import Fotos, { type Foto } from "@/components/Fotos";
import Duvidas from "@/components/Duvidas";
import { STORAGE, linkExercicio, resumirPlano, type Perfil, type PlanoSalvo } from "@/lib/fichas";
import { ler, postar } from "@/lib/imagem";

type Resultado = {
  aparelhos: {
    nome: string;
    paraQueServe: string;
    comoAjustar: string[];
    cuidados: string[];
    exercicios: { nome: string; slug: string | null; musculos: string; comoFazer: string; indicadoParaVoce: boolean; porque: string }[];
  }[];
  sugestaoParaFicha: string | null;
  respostaPergunta: string | null;
};

export default function Aparelhos() {
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [pergunta, setPergunta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [res, setRes] = useState<Resultado | null>(null);

  async function enviar() {
    if (!fotos.length) return;
    setEnviando(true); setErro(null); setRes(null);
    const plano = ler<PlanoSalvo>(STORAGE.plano);
    const r = await postar<Resultado>("/api/aparelhos", {
      imagens: fotos.map((f) => f.base64),
      pergunta: pergunta.trim() || undefined,
      perfil: ler<Perfil>(STORAGE.perfil),
      fichas: plano ? resumirPlano(plano) : undefined,
    });
    if (r.ok) setRes(r.dados);
    else setErro(r.erro);
    setEnviando(false);
  }

  return (
    <>
      <h1 className="titulo">Qual é esse <span className="p">aparelho?</span></h1>
      <p className="lead">Fotografe os aparelhos da sua academia. O seu personal diz o que é, como ajustar e as melhores opções de exercício para você.</p>

      <section className="card form">
        <Fotos fotos={fotos} setFotos={setFotos} rotulo="Fotografar aparelho" dica="Até 3 fotos · pegue o aparelho inteiro" />
        <label className="campo"><span>Quer perguntar algo? (opcional)</span>
          <input value={pergunta} maxLength={600} onChange={(e) => setPergunta(e.target.value)} placeholder="Ex.: dá para treinar glúteo aqui?" />
        </label>
        <button type="button" className="btn grande" onClick={enviar} disabled={!fotos.length || enviando}>
          {enviando ? "Analisando… (até 40 s)" : "Ver as melhores opções"}
        </button>
        {erro ? <p className="erro" role="alert">{erro}</p> : null}
      </section>

      {res ? (
        <div className="pilha" aria-live="polite">
          {res.respostaPergunta ? <section className="card"><h2>💬 Sua pergunta</h2><p>{res.respostaPergunta}</p></section> : null}
          {res.aparelhos.map((a) => (
            <section key={a.nome} className="card">
              <h2>🔎 {a.nome}</h2>
              <p>{a.paraQueServe}</p>
              {a.comoAjustar.length ? (<><h3>Como ajustar</h3><ul>{a.comoAjustar.map((x) => <li key={x}>{x}</li>)}</ul></>) : null}
              <h3>Melhores opções para você</h3>
              {a.exercicios.map((e) => (
                <div key={e.nome} className={`ex-ap ${e.indicadoParaVoce ? "sim" : ""}`}>
                  <span className={`selo ${e.indicadoParaVoce ? "" : "nao"}`}>{e.indicadoParaVoce ? "Indicado para você" : "Opção"}</span>
                  <b>{e.nome}</b>
                  <span className="muted">{e.musculos}</span>
                  <span>{e.comoFazer}</span>
                  <span className="muted">{e.porque}</span>
                  <Link href={linkExercicio({ slug: e.slug, nomeExibido: e.nome })}>Ver vídeo e animação →</Link>
                </div>
              ))}
              {a.cuidados.length ? (<><h3>Cuidados</h3><ul className="erros">{a.cuidados.map((x) => <li key={x}>{x}</li>)}</ul></>) : null}
            </section>
          ))}
          {res.sugestaoParaFicha ? <div className="destaque"><b>Na sua ficha:</b> {res.sugestaoParaFicha}</div> : null}
          <Duvidas
            titulo="Dúvidas sobre o aparelho"
            contexto={`O aluno fotografou: ${res.aparelhos.map((a) => a.nome).join(", ")}.`}
            sugestoes={["Qual carga devo começar?", "Quantas séries faço aqui?", "Tem outro aparelho parecido?"]}
          />
        </div>
      ) : null}
    </>
  );
}
