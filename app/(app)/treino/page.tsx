"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Descanso from "@/components/Descanso";
import { STORAGE, linkExercicio, type Ficha, type PlanoSalvo } from "@/lib/fichas";
import { gravar, ler } from "@/lib/imagem";
import { CHAVE_TREINO_HOJE, fmt, historico, novaSessao, proximaFicha, salvarSessao, sugestaoDeCarga, type Sessao } from "@/lib/treino";

const CHAVE_ATUAL = "personalise:sessao-atual";
type EmAndamento = { sessao: Sessao; inicio: number; ficha: Ficha };

function Treino() {
  const params = useSearchParams();
  const [plano, setPlano] = useState<PlanoSalvo | null | undefined>(undefined);
  const [atual, setAtual] = useState<EmAndamento | null>(null);
  const [descanso, setDescanso] = useState<{ s: number; k: number } | null>(null);
  const [concluida, setConcluida] = useState<Sessao | null>(null);
  const [lista, setLista] = useState<Sessao[]>([]);

  useEffect(() => {
    const p = ler<PlanoSalvo>(STORAGE.plano);
    setPlano(p);
    setLista(historico());
    const andamento = ler<EmAndamento>(CHAVE_ATUAL);
    if (andamento) return setAtual(andamento);
    if (!p) return;
    const temporaria = params.get("hoje") ? ler<Ficha>(CHAVE_TREINO_HOJE) : null;
    const pedida = params.get("ficha");
    const ficha = temporaria ?? p.fichas[pedida != null ? Number(pedida) : proximaFicha(p)] ?? p.fichas[0];
    setAtual({ sessao: novaSessao(ficha), inicio: Date.now(), ficha });
  }, [params]);

  useEffect(() => {
    if (!atual) return;
    // Só guarda como "em andamento" depois da primeira série feita.
    if (atual.sessao.exercicios.some((e) => e.series.some((s) => s.feita))) gravar(CHAVE_ATUAL, atual);
  }, [atual]);

  const progresso = useMemo(() => {
    const todas = atual?.sessao.exercicios.flatMap((e) => e.series) ?? [];
    return { feitas: todas.filter((s) => s.feita).length, total: todas.length };
  }, [atual]);

  if (plano === undefined) return <p className="muted">Carregando…</p>;

  if (concluida) {
    const series = concluida.exercicios.flatMap((e) => e.series.filter((s) => s.feita));
    const volume = series.reduce((t, s) => t + (s.kg ?? 0) * (s.reps ?? 0), 0);
    return (
      <section className="card vazio">
        <span style={{ fontSize: 56 }} aria-hidden="true">🏆</span>
        <h1 className="titulo">Treino <span className="p">concluído!</span></h1>
        <div className="placar">
          <div><b>{concluida.duracaoMin}</b><span>minutos</span></div>
          <div><b>{series.length}</b><span>séries</span></div>
          <div><b>{fmt(volume)}</b><span>kg levantados</span></div>
        </div>
        <p className="muted">Salvo no seu histórico. Na próxima vez, o personal sugere a carga de cada exercício.</p>
        <div className="acoes" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/fichas">Voltar às fichas</Link>
        </div>
      </section>
    );
  }

  if (!plano || !atual) {
    return (
      <section className="card vazio">
        <span style={{ fontSize: 48 }} aria-hidden="true">⏱️</span>
        <h1 className="titulo">Monte suas <span className="p">fichas</span> primeiro</h1>
        <div className="acoes" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/perfil">Montar pelo perfil</Link>
          <Link className="btn ghost" href="/foto">Foto da ficha</Link>
        </div>
      </section>
    );
  }

  const { sessao, ficha } = atual;
  const algumaFeita = progresso.feitas > 0;

  function mudar(ei: number, si: number, campo: "kg" | "reps", valor: string) {
    setAtual((a) => {
      if (!a) return a;
      const s = structuredClone(a);
      const n = valor === "" ? null : Number(valor.replace(",", "."));
      s.sessao.exercicios[ei].series[si][campo] = n != null && Number.isFinite(n) ? n : null;
      // Carga digitada vale para as próximas séries ainda não feitas.
      if (campo === "kg") s.sessao.exercicios[ei].series.forEach((x, j) => { if (j > si && !x.feita) x.kg = s.sessao.exercicios[ei].series[si].kg; });
      return s;
    });
  }

  function marcar(ei: number, si: number) {
    setAtual((a) => {
      if (!a) return a;
      const s = structuredClone(a);
      const serie = s.sessao.exercicios[ei].series[si];
      serie.feita = !serie.feita;
      if (serie.feita) setDescanso({ s: ficha.itens[ei]?.descansoSegundos ?? 60, k: Date.now() });
      return s;
    });
  }

  function maisSerie(ei: number) {
    setAtual((a) => {
      if (!a) return a;
      const s = structuredClone(a);
      const ult = s.sessao.exercicios[ei].series.at(-1);
      s.sessao.exercicios[ei].series.push({ kg: ult?.kg ?? null, reps: ult?.reps ?? null, feita: false });
      return s;
    });
  }

  function trocarFicha(i: number) {
    if (!plano) return;
    const f = plano.fichas[i];
    setAtual({ sessao: novaSessao(f), inicio: Date.now(), ficha: f });
  }

  function concluir() {
    if (!atual) return;
    const final: Sessao = {
      ...atual.sessao,
      data: new Date().toISOString(),
      duracaoMin: Math.max(1, Math.round((Date.now() - atual.inicio) / 60000)),
      exercicios: atual.sessao.exercicios.filter((e) => e.series.some((s) => s.feita)),
    };
    salvarSessao(final);
    try { localStorage.removeItem(CHAVE_ATUAL); localStorage.removeItem(CHAVE_TREINO_HOJE); } catch {}
    setAtual(null);
    setConcluida(final);
  }

  function cancelar() {
    if (!confirm("Descartar este treino? As séries marcadas não serão salvas.")) return;
    try { localStorage.removeItem(CHAVE_ATUAL); } catch {}
    if (plano) trocarFicha(plano.fichas.findIndex((f) => f.titulo === ficha.titulo) >= 0 ? plano.fichas.findIndex((f) => f.titulo === ficha.titulo) : 0);
  }

  return (
    <>
      <p className="eyebrow">Modo treino</p>
      <h1 className="titulo"><span className="p">{ficha.titulo}</span></h1>
      {ficha.foco ? <p className="foco">{ficha.foco}</p> : null}

      {!algumaFeita && plano.fichas.length > 1 ? (
        <div className="tabs" role="tablist" aria-label="Escolher ficha">
          {plano.fichas.map((f, i) => (
            <button key={f.titulo + i} role="tab" aria-selected={f.titulo === ficha.titulo} className={f.titulo === ficha.titulo ? "on" : ""} onClick={() => trocarFicha(i)}>{f.titulo}</button>
          ))}
        </div>
      ) : null}

      <div className="barra" aria-label={`${progresso.feitas} de ${progresso.total} séries feitas`}>
        <span style={{ width: `${progresso.total ? (progresso.feitas / progresso.total) * 100 : 0}%` }} />
        <small>{progresso.feitas}/{progresso.total} séries</small>
      </div>

      {sessao.exercicios.map((ex, ei) => {
        const item = ficha.itens[ei];
        const sug = sugestaoDeCarga(ex.nome);
        const completo = ex.series.every((s) => s.feita);
        return (
          <section key={ei} className={`card exercicio-treino ${completo ? "completo" : ""}`}>
            <div className="cab">
              <h2>{completo ? "✅ " : ""}{ex.nome}</h2>
              <Link href={linkExercicio({ slug: ex.slug, nomeExibido: ex.nome })} className="link">Como fazer</Link>
            </div>
            <p className="muted">
              {item?.series ?? ex.series.length} × {ex.repeticoesAlvo ?? "—"}{item?.descansoSegundos ? ` · descanso ${item.descansoSegundos} s` : ""}
            </p>
            {sug ? <p className="sugestao">📈 {sug.texto}</p> : null}
            <div className="series">
              {ex.series.map((s, si) => (
                <div key={si} className={`serie ${s.feita ? "feita" : ""}`}>
                  <span className="n">{si + 1}</span>
                  <label><input type="number" inputMode="decimal" min={0} step="0.5" value={s.kg ?? ""} onChange={(e) => mudar(ei, si, "kg", e.target.value)} aria-label={`Carga da série ${si + 1}`} placeholder="—" /> kg</label>
                  <label><input type="number" inputMode="numeric" min={0} value={s.reps ?? ""} onChange={(e) => mudar(ei, si, "reps", e.target.value)} aria-label={`Repetições da série ${si + 1}`} placeholder="—" /> reps</label>
                  <button type="button" className="check" aria-pressed={s.feita} aria-label={s.feita ? `Desmarcar série ${si + 1}` : `Marcar série ${si + 1} como feita`} onClick={() => marcar(ei, si)}>✓</button>
                </div>
              ))}
            </div>
            <button type="button" className="link" onClick={() => maisSerie(ei)}>+ adicionar série</button>
          </section>
        );
      })}

      <button type="button" className="btn grande" onClick={concluir} disabled={!algumaFeita}>Concluir treino</button>
      {algumaFeita ? <button type="button" className="link" onClick={cancelar}>Descartar treino</button> : null}

      {lista.length ? (
        <section className="card">
          <h2>📅 Últimos treinos</h2>
          <ul className="historico">
            {lista.slice(0, 6).map((s) => (
              <li key={s.id}>
                <b>{s.fichaTitulo}</b>
                <span className="muted">{new Date(s.data).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" })} · {s.duracaoMin} min · {s.exercicios.reduce((t, e) => t + e.series.filter((x) => x.feita).length, 0)} séries</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {descanso ? (
        <>
          <div style={{ height: 120 }} aria-hidden="true" />
          <Descanso key={descanso.k} segundos={descanso.s} aoFechar={() => setDescanso(null)} />
        </>
      ) : null}
    </>
  );
}

export default function TreinoPage() {
  return (
    <Suspense fallback={<p className="muted">Carregando…</p>}>
      <Treino />
    </Suspense>
  );
}
