"use client";

import { useId, useState } from "react";
import { reduzirFoto } from "@/lib/imagem";

export type Foto = { base64: string; url: string };

/** Escolher ou tirar até 3 fotos; reduz no navegador antes de enviar. */
export default function Fotos({ fotos, setFotos, rotulo, dica }: { fotos: Foto[]; setFotos: (f: Foto[]) => void; rotulo: string; dica: string }) {
  const id = useId();
  const [erro, setErro] = useState<string | null>(null);

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = [...(e.target.files ?? [])].slice(0, 3 - fotos.length);
    e.target.value = "";
    setErro(null);
    try {
      const novas = await Promise.all(arquivos.map(reduzirFoto));
      setFotos([...fotos, ...novas].slice(0, 3));
    } catch {
      setErro("Não conseguimos abrir essa imagem. Tente uma foto em JPG ou PNG.");
    }
  }

  return (
    <>
      {fotos.length < 3 ? (
        <label className="upload" htmlFor={id}>
          <span style={{ fontSize: 34 }} aria-hidden="true">📸</span>
          <b>{rotulo}</b>
          <span className="muted">{dica}</span>
          <input id={id} type="file" accept="image/*" capture="environment" multiple onChange={escolher} />
        </label>
      ) : null}
      {fotos.length ? (
        <div className="miniaturas">
          {fotos.map((f, i) => (
            <figure key={i}>
              <img src={f.url} alt={`Foto ${i + 1}`} />
              <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => setFotos(fotos.filter((_, j) => j !== i))}>×</button>
            </figure>
          ))}
        </div>
      ) : null}
      {erro ? <p className="erro" role="alert">{erro}</p> : null}
    </>
  );
}
