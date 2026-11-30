"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Fotos, { type Foto } from "@/components/Fotos";
import { STORAGE, type Perfil, type PlanoSalvo } from "@/lib/fichas";
import { gravar, ler, postar } from "@/lib/imagem";

export default function FotoFicha() {
  const router = useRouter();
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [duvida, setDuvida] = useState("");
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar() {
    if (!fotos.length) return;
    setLendo(true); setErro(null);
    const r = await postar<PlanoSalvo>("/api/fichas/ler", {
      imagens: fotos.map((f) => f.base64),
      duvida: duvida.trim() || undefined,
      perfil: ler<Perfil>(STORAGE.perfil),
    });
    if (r.ok) { gravar(STORAGE.plano, r.dados); router.push("/fichas"); }
    else { setErro(r.erro); setLendo(false); }
  }

  return (
    <>
      <h1 className="titulo">Foto da <span className="p">sua ficha</span></h1>
      <p className="lead">Fotografe a ficha de papel ou um print do app da academia. O seu personal transcreve, explica e mostra como fazer cada exercício.</p>

      <section className="card form">
        <Fotos fotos={fotos} setFotos={setFotos} rotulo="Tirar ou escolher foto" dica="Até 3 fotos · boa luz, ficha inteira no quadro" />
        <label className="campo"><span>Tem alguma dúvida sobre a ficha? (opcional)</span>
          <textarea rows={3} maxLength={600} value={duvida} onChange={(e) => setDuvida(e.target.value)} placeholder="Ex.: o que significa “4x10-8”? Posso fazer o treino B duas vezes por semana?" />
        </label>
        <button type="button" className="btn grande" onClick={enviar} disabled={!fotos.length || lendo}>
          {lendo ? "Lendo sua ficha… (até 40 s)" : "Ler a ficha"}
        </button>
        {erro ? <p className="erro" role="alert">{erro}</p> : null}
      </section>
      <p className="nota-mini">As fotos são enviadas só para a leitura e não ficam salvas. A ficha lida fica salva neste celular.</p>
    </>
  );
}
