"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import GuiaExercicio from "@/components/GuiaExercicio";

function Conteudo() {
  const nome = (useSearchParams().get("nome") ?? "").trim().slice(0, 120);
  if (nome.length < 2) {
    return <p className="muted">Exercício não informado. <Link href="/fichas">Voltar às fichas</Link></p>;
  }
  return (
    <>
      <Link href="/fichas" className="voltar">← Minhas fichas</Link>
      <p className="eyebrow">Exercício</p>
      <h1 className="titulo">{nome}</h1>
      <GuiaExercicio key={nome} nome={nome} slug={null} />
    </>
  );
}

export default function ExercicioLivre() {
  return (
    <Suspense fallback={<p className="muted">Carregando…</p>}>
      <Conteudo />
    </Suspense>
  );
}
