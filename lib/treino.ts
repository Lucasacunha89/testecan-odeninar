import type { Ficha, PlanoSalvo } from "./fichas";
import { gravar, ler } from "./imagem";

export type SerieFeita = { kg: number | null; reps: number | null; feita: boolean };
export type ExercicioFeito = { nome: string; slug: string | null; repeticoesAlvo: string | null; series: SerieFeita[] };
export type Sessao = { id: string; data: string; fichaTitulo: string; duracaoMin: number; exercicios: ExercicioFeito[] };

export const CHAVE_HISTORICO = "personalise:historico";
export const CHAVE_TREINO_HOJE = "personalise:treino-hoje"; // ficha ajustada só para hoje

export function historico(): Sessao[] {
  return ler<Sessao[]>(CHAVE_HISTORICO) ?? [];
}

export function salvarSessao(s: Sessao) {
  gravar(CHAVE_HISTORICO, [s, ...historico()].slice(0, 200));
}

/** Próxima ficha na rotação: a seguinte à última treinada (ou a primeira). */
export function proximaFicha(plano: PlanoSalvo): number {
  const ultima = historico()[0];
  if (!ultima) return 0;
  const i = plano.fichas.findIndex((f) => f.titulo === ultima.fichaTitulo);
  return i < 0 ? 0 : (i + 1) % plano.fichas.length;
}

/** Faixa de repetições alvo, ex.: "8-12" → {min: 8, max: 12}; "10" → {10, 10}; "30 s" → null. */
export function faixa(rep: string | null): { min: number; max: number } | null {
  if (!rep || /s\b|seg|min/i.test(rep)) return null;
  const n = rep.match(/\d+/g)?.map(Number) ?? [];
  if (!n.length) return null;
  return { min: Math.min(...n), max: Math.max(...n) };
}

export type Sugestao = { ultima: ExercicioFeito; data: string; kg: number | null; texto: string };

/** Olha a última vez que o exercício foi feito e sugere a carga de hoje (progressão dupla). */
export function sugestaoDeCarga(nome: string): Sugestao | null {
  const chave = nome.toLowerCase();
  for (const s of historico()) {
    const ex = s.exercicios.find((e) => e.nome.toLowerCase() === chave);
    const feitas = ex?.series.filter((x) => x.feita) ?? [];
    if (!ex || !feitas.length) continue;
    const cargas = feitas.map((x) => x.kg).filter((k): k is number => k != null && k > 0);
    const kg = cargas.length ? Math.max(...cargas) : null;
    const f = faixa(ex.repeticoesAlvo);
    const reps = feitas.map((x) => x.reps ?? 0);
    let texto = kg ? `Mantenha ${fmt(kg)} kg.` : "Registre a carga para receber sugestões.";
    if (kg && f && feitas.length >= ex.series.length && reps.every((r) => r >= f.max)) {
      const passo = kg < 20 ? 1 : 2.5;
      texto = `Você bateu ${f.max} reps em todas as séries: suba para ${fmt(kg + passo)} kg.`;
      return { ultima: ex, data: s.data, kg: kg + passo, texto };
    }
    if (kg && f && reps.some((r) => r > 0 && r < f.min)) texto = `Ficou abaixo de ${f.min} reps: mantenha ${fmt(kg)} kg até completar a faixa.`;
    return { ultima: ex, data: s.data, kg, texto };
  }
  return null;
}

export function fmt(kg: number): string {
  return String(Math.round(kg * 10) / 10).replace(".", ",");
}

export function novaSessao(ficha: Ficha): Sessao {
  return {
    id: crypto.randomUUID(),
    data: new Date().toISOString(),
    fichaTitulo: ficha.titulo,
    duracaoMin: 0,
    exercicios: ficha.itens.map((i) => {
      const sug = sugestaoDeCarga(i.nomeExibido);
      return {
        nome: i.nomeExibido,
        slug: i.slug,
        repeticoesAlvo: i.repeticoes,
        series: Array.from({ length: Math.max(i.series ?? 3, 1) }, () => ({
          kg: sug?.kg ?? i.cargaKg ?? null,
          reps: faixa(i.repeticoes)?.max ?? null,
          feita: false,
        })),
      };
    }),
  };
}
