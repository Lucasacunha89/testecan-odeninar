"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ABAS = [
  { href: "/fichas", rotulo: "Fichas", icone: "📋" },
  { href: "/treino", rotulo: "Treinar", icone: "⏱️" },
  { href: "/perfil", rotulo: "Perfil", icone: "👤" },
  { href: "/foto", rotulo: "Foto ficha", icone: "📸" },
  { href: "/aparelhos", rotulo: "Aparelhos", icone: "🔎" },
];

export default function Nav() {
  const atual = usePathname();
  return (
    <>
      <header className="topo">
        <Link href="/" className="logo"><b>PERSONAL</b>ise<i>.AI</i></Link>
      </header>
      <nav className="abas" aria-label="Menu principal">
        {ABAS.map((a) => (
          <Link key={a.href} href={a.href} className={atual.startsWith(a.href) ? "on" : ""} aria-current={atual.startsWith(a.href) ? "page" : undefined}>
            <span aria-hidden="true">{a.icone}</span>
            {a.rotulo}
          </Link>
        ))}
      </nav>
    </>
  );
}
