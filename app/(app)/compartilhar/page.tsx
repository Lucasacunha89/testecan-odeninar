"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STORAGE, linkExercicio, type PlanoSalvo } from "@/lib/fichas";
import { gravar, ler } from "@/lib/imagem";
import { planoDoLink } from "@/lib/compartilhar";

export default function Compartilhada() {
  const router = useRouter();
  const [plano, setPlano] = useState<PlanoSalvo | null | undefined>(undefined);
  const [jaTem, setJaTem] = useState(false);

  useEffect(() => {
    planoDoLink(window.location.hash).then(setPlano);
    setJaTem(ler(STORAGE.plano) !== null);
  }, []);

  function salvar() {
    if (!plano) return;
    if (jaTem && !confirm("Você já tem fichas salvas. Trocar pelas fichas deste link?")) return;
    if (jaTem) gravar("personalise:plano-anterior", ler(STORAGE.plano));
    gravar(STORAGE.plano, plano);
    router.push("/fichas");
  }

  if (plano === undefined) return <p className="muted">Abrindo a ficha…</p>;
  if (plano === null) {
    return (
      <section className="card vazio">
        <h1 className="titulo">Link <span className="p">inválido</span></h1>
        <p className="muted">Este link de ficha está incompleto. Peça para a pessoa enviar de novo.</p>
        <Link className="btn" href="/perfil">Montar minhas próprias fichas</Link>
      </section>
    );
  }

  return (
    <>
      <p className="eyebrow">Ficha compartilhada</p>
      <h1 className="titulo">{plano.nome ? <>Fichas de <span className="p">{plano.nome}</span></> : <>Ficha de <span className="p">treino</span></>}</h1>
      {plano.divisao ? <p className="foco">🧩 {plano.divisao}</p> : null}
      {plano.resumo ? <p className="lead">{plano.resumo}</p> : null}

      {plano.fichas.map((f, i) => (
        <section key={i} className="card">
          <h2>{f.titulo}</h2>
          {f.foco ? <p className="foco">{f.foco}</p> : null}
          <ol className="itens">
            {f.itens.map((it, n) => (
              <li key={n}>
                <Link href={linkExercicio(it)} className="item">
                  <span className="nome">{it.nomeExibido}</span>
                  <span className="pres">{it.series ? `${it.series} × ${it.repeticoes ?? ""}` : it.repeticoes ?? ""}</span>
                  <span className="ver">Como fazer →</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <button type="button" className="btn grande" onClick={salvar}>Salvar no meu celular</button>
      <Link className="btn ghost" href="/perfil">Prefiro montar as minhas pelo meu perfil</Link>
    </>
  );
}
