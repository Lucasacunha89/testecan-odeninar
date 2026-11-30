import Link from "next/link";
import { notFound } from "next/navigation";
import GuiaExercicio from "@/components/GuiaExercicio";
import { CATALOGO, porSlug } from "@/lib/catalog";

export function generateStaticParams() {
  return CATALOGO.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const ex = porSlug((await params).slug);
  return ex ? { title: `Como fazer ${ex.nome} — Personalise.AI`, description: `Vídeo, animação e passo a passo: ${ex.nome}.` } : {};
}

export default async function Exercicio({ params }: { params: Promise<{ slug: string }> }) {
  const ex = porSlug((await params).slug);
  if (!ex) notFound();
  return (
    <>
      <Link href="/fichas" className="voltar">← Minhas fichas</Link>
      <p className="eyebrow">{ex.grupo} · {ex.aparelho}</p>
      <h1 className="titulo">{ex.nome}</h1>
      <p className="muted">Músculos: {ex.musculos.join(", ")}</p>
      <GuiaExercicio nome={ex.nome} slug={ex.slug} base={{ passos: ex.passos, erros: ex.erros, youtube: ex.youtube }} />
    </>
  );
}
