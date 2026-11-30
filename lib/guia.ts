import { z } from "zod";

// Ângulos em graus, vista lateral, pessoa virada para a DIREITA.
// Cada segmento aponta numa direção: 0 = para baixo, 90 = para frente, 180 = para cima, -90 = para trás.
// tronco = do quadril até o pescoço (180 = em pé, ereto).
export const PoseSchema = z.object({
  tronco: z.number(),
  coxa: z.number(),
  canela: z.number(),
  braco: z.number(),
  antebraco: z.number(),
  coxaTras: z.number(), // segunda perna (igual à primeira se as duas fazem o mesmo)
  canelaTras: z.number(),
  bracoTras: z.number(),
  antebracoTras: z.number(),
});
export type Pose = z.infer<typeof PoseSchema>;

export const AnimacaoSchema = z.object({
  equipamento: z.enum(["nenhum", "barra", "halteres", "cabo-alto", "cabo-baixo", "maquina"]),
  banco: z.enum(["nenhum", "reto", "inclinado", "assento"]),
  inicio: PoseSchema,
  fim: PoseSchema,
  segundosIda: z.number(),
  segundosVolta: z.number(),
  rotuloIda: z.string(), // "Subindo", "Puxando"
  rotuloVolta: z.string(),
});
export type Animacao = z.infer<typeof AnimacaoSchema>;

export const GuiaSchema = z.object({
  nome: z.string(),
  musculos: z.array(z.string()),
  aparelho: z.string(),
  preparacao: z.array(z.string()),
  passos: z.array(z.string()),
  respiracao: z.string(),
  erros: z.array(z.string()),
  dicasParaVoce: z.array(z.string()),
  substitutos: z.array(z.string()),
  animacao: AnimacaoSchema,
});
export type Guia = z.infer<typeof GuiaSchema>;

export type Video = { id: string; titulo: string; canal: string };
