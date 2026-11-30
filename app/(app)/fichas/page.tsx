"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Duvidas from "@/components/Duvidas";
import { STORAGE, linkExercicio, resumirPlano, type ItemFicha, type PlanoSalvo } from "@/lib/fichas";
import { ler } from "@/lib/imagem";

function prescricao(i: ItemFicha): string {
  const partes: string[] = [];
  if (i.series && i.repeticoes) partes.push(`${i.series} × ${i.repeticoes}`);
  else if (i.series) partes.push(`${i.series} séries`);
  else if (i.repeticoes) partes.push(i.repeticoes);
  if (i.cargaKg) partes.push(`${String(i.cargaKg).replace(".", ",")} kg`);
  if (i.descansoSegundos) partes.push(`descanso ${i.descansoSegundos} s`);
  return partes.join(" · ");
}

export default function Fichas() {
  const [plano, setPlano] = useState<PlanoSalvo | null | undefined>(undefined);
  const [aba, setAba] = useState(0);

  useEffect(() => setPlano(ler<PlanoSalvo>(STORAGE.plano)), []);

  if (plano === undefined) return <p className="muted">Carregando…</p>;

  if (plano === null) {
    return (
      <section className="card vazio">
        <span style={{ fontSize: 48 }} aria-hidden="true">🏋️</span>
        <h1 className="titulo">Você ainda não tem <span className="p">fichas</span></h1>
        <p className="muted">Monte fichas pelo seu perfil ou tire foto da ficha que a academia te deu.</p>
        <div className="acoes" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/perfil">Montar pelo meu perfil</Link>
          <Link className="btn ghost" href="/foto">Foto da ficha da academia</Link>
        </div>
      </section>
    );
  }

  const ficha = plano.fichas[aba] ?? plano.fichas[0];
  return (
    <>
      <h1 className="titulo">{plano.nome ? <>Fichas de <span className="p">{plano.nome}</span></> : <>Sua <span className="p">ficha</span></>}</h1>
      {plano.resumo ? <p className="lead">{plano.resumo}</p> : null}

      {plano.divisao || plano.frequencia ? (
        <section className="card">
          {plano.divisao ? <h2>🧩 {plano.divisao}</h2> : null}
          {plano.porqueDaDivisao ? <p>{plano.porqueDaDivisao}</p> : null}
          {plano.frequencia ? <p className="muted">📅 {plano.frequencia}</p> : null}
        </section>
      ) : null}

      {plano.respostaDuvida ? (
        <section className="card"><h2>💬 Sobre a sua dúvida</h2><p style={{ whiteSpace: "pre-wrap" }}>{plano.respostaDuvida}</p></section>
      ) : null}

      {plano.avisos.length ? <div className="aviso" role="note">{plano.avisos.map((a) => <p key={a}>⚠️ {a}</p>)}</div> : null}

      {plano.fichas.length > 1 ? (
        <div className="tabs" role="tablist" aria-label="Fichas">
          {plano.fichas.map((f, i) => (
            <button key={f.titulo + i} role="tab" aria-selected={i === aba} className={i === aba ? "on" : ""} onClick={() => setAba(i)}>{f.titulo}</button>
          ))}
        </div>
      ) : null}

      <section className="card">
        {ficha.foco ? <p className="foco">{ficha.foco}</p> : null}
        <ol className="itens">
          {ficha.itens.map((i, n) => (
            <li key={n}>
              <Link href={linkExercicio(i)} className="item">
                <span className="nome">{i.nomeExibido}</span>
                <span className="pres">{prescricao(i)}</span>
                {i.nota ? <span className="nota">{i.nota}</span> : null}
                <span className="ver">Como fazer →</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <Duvidas
        titulo="Dúvidas sobre a ficha"
        contexto={`Fichas atuais do aluno:\n${resumirPlano(plano)}`}
        sugestoes={["Em que ordem faço os treinos na semana?", "Como sei se a carga está certa?", "Posso trocar um exercício?", "Quanto tempo de descanso entre séries?"]}
      />

      <div className="acoes">
        <Link className="btn ghost" href="/perfil">Montar de novo</Link>
        <Link className="btn ghost" href="/foto">Ler outra ficha</Link>
        <Link className="btn ghost" href="/aparelhos">Ver um aparelho</Link>
      </div>
    </>
  );
}
