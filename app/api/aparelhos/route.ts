import { NextResponse } from "next/server";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE } from "@/lib/claude";
import { SLUGS, catalogoParaPrompt } from "@/lib/catalog";
import { PerfilSchema, descreverPerfil } from "@/lib/fichas";

export const maxDuration = 120;

const Entrada = z.object({
  imagens: z.array(z.string().min(100).max(6_000_000)).min(1).max(3),
  pergunta: z.string().max(600).optional(),
  perfil: PerfilSchema.nullable().optional(),
  fichas: z.string().max(4000).optional(),
});

const AparelhosSchema = z.object({
  reconhecido: z.boolean(),
  motivo: z.string().nullable(),
  aparelhos: z.array(
    z.object({
      nome: z.string(),
      paraQueServe: z.string(),
      comoAjustar: z.array(z.string()),
      cuidados: z.array(z.string()),
      exercicios: z.array(
        z.object({
          nome: z.string(),
          slug: z.enum(SLUGS).nullable(),
          musculos: z.string(),
          comoFazer: z.string(),
          indicadoParaVoce: z.boolean(),
          porque: z.string(),
        }),
      ),
    }),
  ),
  sugestaoParaFicha: z.string().nullable(),
  respostaPergunta: z.string().nullable(),
});

const SISTEMA = `Você é o Personalise.AI, um personal de bolso. O aluno fotografou aparelhos da academia dele. Em português do Brasil:
- Identifique cada aparelho visível (nome mais comum no Brasil). Se não for um aparelho de academia ou não der para ver, reconhecido=false e "motivo" explicando como fotografar melhor.
- "paraQueServe": em uma frase.
- "comoAjustar": ajustes de banco, pino, encosto, pegadas.
- "exercicios": as melhores opções de exercício nesse aparelho (2 a 5), ordenadas da mais indicada para o perfil do aluno para a menos. "indicadoParaVoce" e "porque" consideram perfil, objetivo, lesões e as fichas atuais. Use o slug do catálogo quando corresponder, senão null.
- "sugestaoParaFicha": se o aparelho pode substituir ou complementar algo das fichas atuais, diga o quê; senão null.
- "respostaPergunta": responda a pergunta do aluno, se houver; senão null.
- Nunca diagnostique; diante de dor, recomende procurar um profissional.

Catálogo (slug | nome | grupo | sinônimos):
${catalogoParaPrompt()}`;

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const entrada = Entrada.safeParse(await req.json().catch(() => null));
  if (!entrada.success) return NextResponse.json({ error: "Envie de 1 a 3 fotos do aparelho." }, { status: 400 });
  const { imagens, pergunta, perfil, fichas } = entrada.data;

  try {
    const resposta = await claude().messages.parse({
      model: MODELO,
      max_tokens: 16000,
      output_config: { effort: "medium", format: zodOutputFormat(AparelhosSchema) },
      system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
      messages: [
        {
          role: "user",
          content: [
            ...imagens.map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
            {
              type: "text",
              text: [
                "Quais são as melhores opções para eu treinar nesse(s) aparelho(s)?",
                pergunta?.trim() ? `Minha pergunta: ${pergunta.trim()}` : "",
                perfil ? `Meu perfil:\n${descreverPerfil(perfil)}` : "Ainda não preenchi meu perfil.",
                fichas ? `Minhas fichas atuais:\n${fichas}` : "",
              ].filter(Boolean).join("\n\n"),
            },
          ],
        },
      ],
    });
    const r = resposta.parsed_output;
    if (resposta.stop_reason === "refusal" || !r) {
      return NextResponse.json({ error: "Não conseguimos analisar a foto agora." }, { status: 502 });
    }
    if (!r.reconhecido || r.aparelhos.length === 0) {
      return NextResponse.json({ error: r.motivo ?? "Não reconhecemos um aparelho na foto. Tente de outro ângulo, com o aparelho inteiro." }, { status: 422 });
    }
    return NextResponse.json(r);
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
