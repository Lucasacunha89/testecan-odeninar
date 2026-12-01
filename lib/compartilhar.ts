import type { PlanoSalvo } from "./fichas";

// A ficha vai inteira dentro do link (depois do "#"), comprimida. Nada é guardado em servidor.

function paraBase64Url(bytes: Uint8Array): string {
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function deBase64Url(t: string): Uint8Array {
  const s = atob(t.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function transformar(dados: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const saida = new Blob([dados]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(saida).arrayBuffer());
}

export async function linkDoPlano(plano: PlanoSalvo, origem: string): Promise<string> {
  const enxuto = {
    n: plano.nome,
    d: plano.divisao,
    q: plano.porqueDaDivisao,
    r: plano.resumo,
    f: plano.frequencia,
    a: plano.avisos,
    o: plano.origem,
    x: plano.fichas.map((f) => [f.titulo, f.foco, f.itens.map((i) => [i.slug, i.nomeExibido, i.series, i.repeticoes, i.descansoSegundos, i.cargaKg, i.nota])]),
  };
  const json = new TextEncoder().encode(JSON.stringify(enxuto));
  const z = typeof CompressionStream !== "undefined" ? await transformar(json, new CompressionStream("gzip")) : null;
  const corpo = z ? `z${paraBase64Url(z)}` : `j${paraBase64Url(json)}`;
  return `${origem}/compartilhar#${corpo}`;
}

type Enxuto = {
  n: string | null; d: string | null; q: string | null; r: string | null; f: string | null; a: string[]; o: "ia" | "foto";
  x: [string, string | null, [string | null, string, number | null, string | null, number | null, number | null, string | null][]][];
};

export async function planoDoLink(hash: string): Promise<PlanoSalvo | null> {
  try {
    const t = hash.replace(/^#/, "");
    const bytes = deBase64Url(t.slice(1));
    const json = t[0] === "z" ? await transformar(bytes, new DecompressionStream("gzip")) : bytes;
    const e = JSON.parse(new TextDecoder().decode(json)) as Enxuto;
    if (!Array.isArray(e.x) || !e.x.length) return null;
    return {
      origem: e.o === "foto" ? "foto" : "ia",
      criadoEm: new Date().toISOString(),
      nome: e.n ?? null,
      divisao: e.d ?? null,
      porqueDaDivisao: e.q ?? null,
      resumo: e.r ?? null,
      frequencia: e.f ?? null,
      avisos: Array.isArray(e.a) ? e.a.map(String).slice(0, 10) : [],
      fichas: e.x.slice(0, 7).map(([titulo, foco, itens]) => ({
        titulo: String(titulo).slice(0, 60),
        foco: foco ? String(foco).slice(0, 200) : null,
        itens: (itens ?? []).slice(0, 15).map(([slug, nome, series, reps, desc, kg, nota]) => ({
          slug: typeof slug === "string" && /^[a-z0-9-]{2,80}$/.test(slug) ? slug : null,
          nomeExibido: String(nome).slice(0, 120),
          series: typeof series === "number" ? series : null,
          repeticoes: reps ? String(reps).slice(0, 40) : null,
          descansoSegundos: typeof desc === "number" ? desc : null,
          cargaKg: typeof kg === "number" ? kg : null,
          nota: nota ? String(nota).slice(0, 400) : null,
        })),
      })),
    };
  } catch {
    return null;
  }
}

/** Abre o compartilhamento do celular; sem ele, abre o WhatsApp. */
export async function compartilhar(plano: PlanoSalvo) {
  const url = await linkDoPlano(plano, window.location.origin);
  const texto = `${plano.nome ? `Fichas de treino de ${plano.nome}` : "Minha ficha de treino"} no Personalise.AI 💪`;
  if (navigator.share) {
    try { await navigator.share({ title: "Personalise.AI", text: texto, url }); return; } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${texto}\n${url}`)}`, "_blank", "noopener");
}
