import { NextResponse } from "next/server";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE } from "@/lib/claude";
import { porSlug } from "@/lib/catalog";
import { PerfilSchema, descreverPerfil } from "@/lib/fichas";
import { GuiaSchema } from "@/lib/guia";

export const maxDuration = 120;

const Entrada = z.object({
  nome: z.string().trim().min(2).max(120),
  slug: z.string().max(80).nullable().optional(),
  perfil: PerfilSchema.nullable().optional(),
});

const SISTEMA = `Você é o Personalise.AI, um personal de bolso. Para o exercício pedido, escreva um guia de execução claro, em português do Brasil, e descreva uma animação simples de um boneco palito mostrando o movimento.

Guia:
- "preparacao": como ajustar o aparelho/posicionar o corpo antes de começar (2 a 4 itens).
- "passos": a execução, passo a passo (3 a 6 itens curtos).
- "respiracao": quando inspirar e expirar.
- "erros": os erros mais comuns (2 a 4).
- "dicasParaVoce": 1 a 3 dicas para ESTE aluno, usando o perfil (lesões, experiência, objetivo). Sem perfil, dicas gerais.
- "substitutos": 2 ou 3 exercícios que trabalham o mesmo músculo, caso o aparelho esteja ocupado.
- Nunca diagnostique; diante de dor, recomende parar e procurar um profissional.

Animação (vista lateral, pessoa virada para a DIREITA):
- Cada segmento recebe a direção para onde aponta, em graus: 0 = para baixo, 90 = para frente (direita), 180 = para cima, -90 = para trás (esquerda). Valores entre -180 e 180.
- tronco: do quadril até o pescoço. coxa: do quadril ao joelho. canela: do joelho ao tornozelo. braco: do ombro ao cotovelo. antebraco: do cotovelo à mão.
- Os campos "...Tras" são o outro lado do corpo; se os dois lados fazem o mesmo, repita os valores.
- "inicio" e "fim" são as duas posições extremas; a animação vai de inicio→fim (rotuloIda) e volta (rotuloVolta).
- Referências:
  - Em pé parado: tronco 180, coxa 0, canela 0, braco 0, antebraco 0.
  - Agachamento no fundo: tronco 140, coxa 80, canela -35.
  - Sentado numa cadeira: tronco 180, coxa 90, canela 0.
  - Deitado de costas no banco (supino): tronco -90 (cabeça para trás), coxa 80, canela 0; braços para cima = 180.
  - Rosca no topo: braco 5, antebraco 150. Desenvolvimento no topo: braco 175, antebraco 178; embaixo: braco 70, antebraco 170.
  - Prancha: tronco 100, coxa 100, canela 100, braco 10, antebraco 100 (isométrico: inicio e fim quase iguais).
- equipamento: o que a mão segura (cabo-alto/cabo-baixo = polia). banco: "assento" para máquinas sentadas, "reto"/"inclinado" para bancos.
- segundosIda/segundosVolta: 1 a 3 segundos (fase excêntrica mais lenta).`;

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const entrada = Entrada.safeParse(await req.json().catch(() => null));
  if (!entrada.success) return NextResponse.json({ error: "Exercício inválido." }, { status: 400 });
  const { nome, slug, perfil } = entrada.data;
  const ex = slug ? porSlug(slug) : undefined;

  const contexto = [
    `Exercício: ${ex?.nome ?? nome}`,
    ex ? `Aparelho: ${ex.aparelho}. Músculos: ${ex.musculos.join(", ")}. Passos de referência: ${ex.passos.join("; ")}.` : "",
    perfil ? `Perfil do aluno:\n${descreverPerfil(perfil)}` : "Sem perfil do aluno.",
  ].filter(Boolean).join("\n");

  try {
    const resposta = await claude().messages.parse({
      model: MODELO,
      max_tokens: 16000,
      output_config: { effort: "low", format: zodOutputFormat(GuiaSchema) },
      system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: contexto }],
    });
    if (resposta.stop_reason === "refusal" || !resposta.parsed_output) {
      return NextResponse.json({ error: "Não conseguimos montar o guia agora." }, { status: 502 });
    }
    return NextResponse.json(resposta.parsed_output);
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
