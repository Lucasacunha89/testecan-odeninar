import { z } from "zod";
import { SLUGS } from "./catalog";

// ---------- Perfil do aluno ----------

export const DIVISOES = {
  ia: { nome: "Deixar a IA escolher", desc: "A IA escolhe a melhor divisão para o seu perfil e explica o porquê." },
  ppl: { nome: "Empurrar · Pernas · Puxar", desc: "A peito, ombros e tríceps · B pernas · C costas e bíceps." },
  abc: { nome: "ABC clássico", desc: "A peito e tríceps · B costas e bíceps · C pernas e ombros." },
  "superior-inferior": { nome: "Superiores · Inferiores · Corpo todo", desc: "Bom para quem treina 3 a 4 dias e quer equilíbrio." },
  fullbody: { nome: "Corpo inteiro (3 variações)", desc: "Ideal para iniciantes ou quem treina poucos dias." },
  abcd: { nome: "ABCD (4 fichas)", desc: "A peito/tríceps · B costas/bíceps · C pernas · D ombros e core. Para 4+ dias." },
} as const;
export type Divisao = keyof typeof DIVISOES;

export const PerfilSchema = z.object({
  nome: z.string().trim().min(1).max(60),
  idade: z.number().int().min(14).max(90),
  sexo: z.enum(["masculino", "feminino", "outro"]),
  alturaCm: z.number().int().min(120).max(230),
  pesoKg: z.number().min(30).max(250),
  tempoTreino: z.enum(["nunca", "menos-de-6-meses", "6-meses-a-2-anos", "mais-de-2-anos"]),
  conheceMaquinas: z.enum(["nao", "algumas", "sim"]),
  objetivo: z.enum(["hipertrofia", "emagrecimento", "condicionamento", "saude", "forca"]),
  diasSemana: z.number().int().min(1).max(7),
  minutosPorTreino: z.number().int().min(20).max(150),
  local: z.enum(["academia-completa", "academia-basica", "casa"]),
  lesoes: z.string().max(300),
  preferencias: z.string().max(300),
  divisao: z.enum(Object.keys(DIVISOES) as [Divisao, ...Divisao[]]),
});
export type Perfil = z.infer<typeof PerfilSchema>;

export const ROTULOS: Record<string, string> = {
  nunca: "nunca treinou",
  "menos-de-6-meses": "treina há menos de 6 meses",
  "6-meses-a-2-anos": "treina de 6 meses a 2 anos",
  "mais-de-2-anos": "treina há mais de 2 anos",
  nao: "não conhece as máquinas",
  algumas: "conhece algumas máquinas",
  sim: "conhece bem as máquinas",
  hipertrofia: "ganhar massa muscular",
  emagrecimento: "emagrecer",
  condicionamento: "condicionamento físico",
  saude: "saúde e bem-estar",
  forca: "ganhar força",
  "academia-completa": "academia completa",
  "academia-basica": "academia pequena/básica (poucas máquinas)",
  casa: "em casa (peso do corpo, halteres e elásticos)",
};

export function descreverPerfil(p: Perfil): string {
  return [
    `Nome: ${p.nome}`,
    `Idade: ${p.idade} anos · sexo: ${p.sexo}`,
    `Altura: ${p.alturaCm} cm · peso: ${p.pesoKg} kg`,
    `Experiência: ${ROTULOS[p.tempoTreino]}; ${ROTULOS[p.conheceMaquinas]}`,
    `Objetivo: ${ROTULOS[p.objetivo]}`,
    `Disponibilidade: ${p.diasSemana} dias por semana, cerca de ${p.minutosPorTreino} min por treino`,
    `Onde treina: ${ROTULOS[p.local]}`,
    `Lesões ou dores: ${p.lesoes.trim() || "nenhuma informada"}`,
    `Preferências: ${p.preferencias.trim() || "nenhuma"}`,
  ].join("\n");
}

// ---------- Saída da IA: fichas geradas ----------

const ItemGerado = z.object({
  slug: z.enum(SLUGS).nullable(), // null = exercício fora do catálogo
  nome: z.string(),
  series: z.number().int(),
  repeticoes: z.string(),
  descansoSegundos: z.number().int(),
  dica: z.string(),
});

export const PlanoGeradoSchema = z.object({
  divisaoEscolhida: z.string(),
  porqueDaDivisao: z.string(),
  resumo: z.string(),
  frequencia: z.string(),
  avisos: z.array(z.string()),
  fichas: z.array(
    z.object({
      letra: z.enum(["A", "B", "C", "D", "E"]),
      foco: z.string(),
      itens: z.array(ItemGerado),
    }),
  ),
});

// ---------- Saída da IA: leitura da foto da ficha ----------

export const FichaLidaSchema = z.object({
  legivel: z.boolean(),
  motivo: z.string().nullable(),
  explicacao: z.string().nullable(), // como a ficha está organizada, em linguagem simples
  respostaDuvida: z.string().nullable(), // resposta à dúvida enviada junto com a foto
  fichas: z.array(
    z.object({
      titulo: z.string(),
      foco: z.string().nullable(),
      itens: z.array(
        z.object({
          textoOriginal: z.string(),
          slug: z.enum(SLUGS).nullable(),
          nomeCompleto: z.string(), // nome por extenso, mesmo fora do catálogo
          series: z.number().int().nullable(),
          repeticoes: z.string().nullable(),
          cargaKg: z.number().nullable(),
          observacao: z.string().nullable(),
        }),
      ),
    }),
  ),
});

// ---------- Formato salvo no celular ----------

export type ItemFicha = {
  slug: string | null;
  nomeExibido: string;
  series: number | null;
  repeticoes: string | null;
  descansoSegundos: number | null;
  cargaKg: number | null;
  nota: string | null;
};
export type Ficha = { titulo: string; foco: string | null; itens: ItemFicha[] };
export type PlanoSalvo = {
  origem: "ia" | "foto";
  criadoEm: string;
  nome: string | null;
  divisao: string | null;
  porqueDaDivisao: string | null;
  resumo: string | null;
  frequencia: string | null;
  respostaDuvida?: string | null;
  avisos: string[];
  fichas: Ficha[];
};

export const STORAGE = { plano: "personalise:plano", perfil: "personalise:perfil" } as const;

/** Resumo curto das fichas, para dar contexto à IA nas dúvidas e nos aparelhos. */
export function resumirPlano(p: PlanoSalvo | null): string {
  if (!p) return "nenhuma ficha salva";
  return p.fichas
    .map((f) => `${f.titulo}${f.foco ? ` (${f.foco})` : ""}: ${f.itens.map((i) => `${i.nomeExibido}${i.series ? ` ${i.series}x${i.repeticoes ?? ""}` : ""}`).join("; ")}`)
    .join("\n")
    .slice(0, 4000);
}

export function linkExercicio(i: { slug: string | null; nomeExibido: string }): string {
  return i.slug ? `/exercicio/${i.slug}` : `/exercicio/livre?nome=${encodeURIComponent(i.nomeExibido)}`;
}
