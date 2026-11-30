import { NextResponse } from "next/server";
import { z } from "zod";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE, textoDe } from "@/lib/claude";
import { PerfilSchema, descreverPerfil } from "@/lib/fichas";

export const maxDuration = 90;

const Entrada = z.object({
  historico: z
    .array(z.object({ papel: z.enum(["aluno", "personal"]), texto: z.string().max(4000) }))
    .min(1)
    .max(20),
  contexto: z.string().max(4000).optional(), // ex.: exercício aberto, fichas atuais
  perfil: PerfilSchema.nullable().optional(),
});

const SISTEMA = `Você é o Personalise.AI, um personal trainer de bolso, simpático e direto, falando português do Brasil.
Responda dúvidas sobre treino, execução de exercícios, fichas, aparelhos, descanso, progressão de carga e rotina.
- Respostas curtas (até ~120 palavras), práticas, em frases simples. Use listas curtas quando ajudar.
- Use o perfil e o contexto do aluno quando houver.
- Nunca diagnostique lesões nem prescreva dieta/remédios; diante de dor, recomende parar e procurar um profissional de saúde.
- Se a pergunta não tiver relação com treino, diga com gentileza que você ajuda com treino.`;

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const entrada = Entrada.safeParse(await req.json().catch(() => null));
  if (!entrada.success) return NextResponse.json({ error: "Escreva sua dúvida." }, { status: 400 });
  const { historico, contexto, perfil } = entrada.data;
  if (historico[historico.length - 1].papel !== "aluno") {
    return NextResponse.json({ error: "Escreva sua dúvida." }, { status: 400 });
  }

  const fundo = [perfil ? `Perfil do aluno:\n${descreverPerfil(perfil)}` : "", contexto ? `Contexto:\n${contexto}` : ""]
    .filter(Boolean)
    .join("\n\n");

  try {
    const resposta = await claude().messages.create({
      model: MODELO,
      max_tokens: 4000,
      output_config: { effort: "low" },
      system: [
        { type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } },
        ...(fundo ? [{ type: "text" as const, text: fundo }] : []),
      ],
      messages: historico.map((m) => ({ role: m.papel === "aluno" ? ("user" as const) : ("assistant" as const), content: m.texto })),
    });
    const texto = textoDe(resposta);
    if (resposta.stop_reason === "refusal" || !texto) {
      return NextResponse.json({ error: "Não consegui responder isso. Tente perguntar de outro jeito." }, { status: 502 });
    }
    return NextResponse.json({ resposta: texto });
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
