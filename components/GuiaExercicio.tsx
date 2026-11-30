"use client";

import { useCallback, useEffect, useState } from "react";
import Boneco from "./Boneco";
import Duvidas from "./Duvidas";
import { STORAGE, type Perfil } from "@/lib/fichas";
import type { Guia, Video } from "@/lib/guia";
import { gravar, ler, postar } from "@/lib/imagem";

type Base = { passos: readonly string[]; erros: readonly string[]; youtube?: { id: string; canal: string } };

type Estado<T> = { carregando: boolean; dados: T | null; erro: string | null };

export default function GuiaExercicio({ nome, slug, base }: { nome: string; slug: string | null; base?: Base }) {
  const chave = nome.toLowerCase();
  const [guia, setGuia] = useState<Estado<Guia>>({ carregando: true, dados: null, erro: null });
  const [videos, setVideos] = useState<Estado<Video[]>>({ carregando: true, dados: null, erro: null });

  const carregarGuia = useCallback(async (forcar = false) => {
    const k = `personalise:guia:${chave}`;
    const salvo = forcar ? null : ler<Guia>(k);
    if (salvo) return setGuia({ carregando: false, dados: salvo, erro: null });
    setGuia({ carregando: true, dados: null, erro: null });
    const r = await postar<Guia>("/api/exercicio/guia", { nome, slug, perfil: ler<Perfil>(STORAGE.perfil) });
    if (r.ok) { gravar(k, r.dados); setGuia({ carregando: false, dados: r.dados, erro: null }); }
    else setGuia({ carregando: false, dados: null, erro: r.erro });
  }, [chave, nome, slug]);

  const carregarVideos = useCallback(async (forcar = false) => {
    const k = `personalise:videos:${chave}`;
    const salvo = forcar ? null : ler<Video[]>(k);
    if (salvo?.length) return setVideos({ carregando: false, dados: salvo, erro: null });
    setVideos({ carregando: true, dados: null, erro: null });
    const r = await postar<{ videos: Video[] }>("/api/exercicio/videos", { nome });
    if (r.ok) {
      if (r.dados.videos.length) gravar(k, r.dados.videos);
      setVideos({ carregando: false, dados: r.dados.videos, erro: null });
    } else setVideos({ carregando: false, dados: null, erro: r.erro });
  }, [chave, nome]);

  useEffect(() => { carregarGuia(); carregarVideos(); }, [carregarGuia, carregarVideos]);

  const g = guia.dados;
  const lista = videos.dados ?? [];
  const reserva = base?.youtube && !lista.some((v) => v.id === base.youtube!.id) ? [{ id: base.youtube.id, titulo: nome, canal: base.youtube.canal }] : [];
  const todos = [...lista, ...reserva];
  const busca = `https://www.youtube.com/results?search_query=${encodeURIComponent(`como fazer ${nome} execução correta`)}`;

  return (
    <div className="pilha">
      <section className="card">
        <div className="cab">
          <h2>🎬 Animação do movimento</h2>
          {g ? <button type="button" className="link" onClick={() => carregarGuia(true)}>Refazer</button> : null}
        </div>
        {guia.carregando ? <div className="esqueleto alto" aria-label="Criando a animação…"><span>Criando a animação e o passo a passo…</span></div> : null}
        {g ? <Boneco anim={g.animacao} /> : null}
        {guia.erro ? <p className="erro" role="alert">{guia.erro} <button type="button" className="link" onClick={() => carregarGuia(true)}>Tentar de novo</button></p> : null}
        <p className="nota-mini">Animação ilustrativa gerada por IA. Use os vídeos para ver a execução real.</p>
      </section>

      <section className="card">
        <div className="cab">
          <h2>▶️ Vídeos da execução</h2>
          {!videos.carregando ? <button type="button" className="link" onClick={() => carregarVideos(true)}>Buscar outros</button> : null}
        </div>
        {videos.carregando ? <div className="esqueleto"><span>Procurando vídeos no YouTube…</span></div> : null}
        {todos.length ? (
          <div className="videos">
            {todos.map((v) => (
              <figure key={v.id} className="video">
                <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}`} title={v.titulo} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen />
                <figcaption>{v.titulo} · <b>{v.canal}</b></figcaption>
              </figure>
            ))}
          </div>
        ) : null}
        {!videos.carregando && !todos.length ? (
          <p className="muted">{videos.erro ?? "Não achamos um vídeo confiável agora."} <a href={busca} target="_blank" rel="noopener noreferrer">Ver no YouTube →</a></p>
        ) : null}
      </section>

      <section className="card">
        <h2>📋 Como fazer</h2>
        {g ? (
          <>
            {g.preparacao.length ? (<><h3>Antes de começar</h3><ul>{g.preparacao.map((p) => <li key={p}>{p}</li>)}</ul></>) : null}
            <h3>Execução</h3>
            <ol>{g.passos.map((p) => <li key={p}>{p}</li>)}</ol>
            <p><b>Respiração:</b> {g.respiracao}</p>
            <h3>Erros comuns</h3>
            <ul className="erros">{g.erros.map((p) => <li key={p}>{p}</li>)}</ul>
            {g.dicasParaVoce.length ? (<div className="destaque"><b>Para você:</b><ul>{g.dicasParaVoce.map((p) => <li key={p}>{p}</li>)}</ul></div>) : null}
            {g.substitutos.length ? <p className="muted"><b>Aparelho ocupado?</b> Troque por: {g.substitutos.join(" · ")}</p> : null}
          </>
        ) : base ? (
          <>
            <ol>{base.passos.map((p) => <li key={p}>{p}</li>)}</ol>
            <h3>Erros comuns</h3>
            <ul className="erros">{base.erros.map((p) => <li key={p}>{p}</li>)}</ul>
          </>
        ) : guia.carregando ? <p className="muted">Carregando…</p> : null}
      </section>

      <Duvidas
        contexto={`O aluno está vendo o exercício: ${nome}.`}
        sugestoes={["Quanto de carga devo usar?", "Sinto dor no joelho, o que faço?", "Posso fazer em outro aparelho?"]}
      />
    </div>
  );
}
