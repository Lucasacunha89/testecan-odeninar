import { NextResponse } from "next/server";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE } from "@/lib/claude";
import { catalogoParaPrompt, porSlug } from "@/lib/catalog";
import { FichaLidaSchema, PerfilSchema, descreverPerfil, type PlanoSalvo } from "@/lib/fichas";

export const maxDuration = 120;

const Entrada = z.object({
  imagens: z.array(z.string().min(100).max(6_000_000)).min(1).max(3),
  duvida: z.string().max(600).optional(),
  perfil: PerfilSchema.nullable().optional(),
});

const SISTEMA = `Você é o Personalise.AI, um personal de bolso. Você lê fotos de fichas de treino de academias brasileiras (papel escrito à mão, impressas ou prints de aplicativo), transcreve os exercícios e tira dúvidas do aluno sobre a ficha, em português do Brasil.

Regras:
- Transcreva cada exercício na ordem, separando por ficha/dia quando houver (Treino A, B, C, Segunda, Superiores…). Sem divisão: uma ficha "Treino".
- "textoOriginal": exatamente como está escrito, com abreviações.
- "slug": o exercício do catálogo correspondente (pelos nomes e sinônimos). null se não houver correspondência clara; não force.
- "nomeCompleto": o nome do exercício por extenso, decifrando abreviações (ex.: "sup inc hlt" → "Supino inclinado com halteres"), mesmo fora do catálogo.
- Séries, repetições e carga: só o que estiver escrito. "3x12" = 3 séries de 12; "4x10-8" = 4 séries de 10 a 8; "15kg" = carga.
- "foco": os grupos musculares que a ficha trabalha, em poucas palavras.
- "explicacao": 2 a 4 frases simples explicando como a ficha está organizada e como usá-la na semana.
- "respostaDuvida": se o aluno mandou uma dúvida, responda de forma direta e prática, considerando a ficha e o perfil. Senão, null.
- Foto que não é ficha ou ilegível: legivel=false e "motivo" dizendo o que fazer (ex.: mais luz, ficha inteira no quadro).
- Nunca diagnostique lesões; diante de dor, recomende procurar um profissional.

Catálogo (slug | nome | grupo | como aparece nas fichas):
${catalogoParaPrompt()}`;

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const entrada = Entrada.safeParse(await req.json().catch(() => null));
  if (!entrada.success) return NextResponse.json({ error: "Envie de 1 a 3 fotos da ficha." }, { status: 400 });
  const { imagens, duvida, perfil } = entrada.data;

  try {
    const resposta = await claude().messages.parse({
      model: MODELO,
      max_tokens: 16000,
      output_config: { effort: "medium", format: zodOutputFormat(FichaLidaSchema) },
      system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
      messages: [
        {
          role: "user",
          content: [
            ...imagens.map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
            {
              type: "text",
              text: [
                "Transcreva os exercícios desta ficha.",
                duvida?.trim() ? `Minha dúvida: ${duvida.trim()}` : "",
                perfil ? `Meu perfil:\n${descreverPerfil(perfil)}` : "",
              ].filter(Boolean).join("\n\n"),
            },
          ],
        },
      ],
    });

    const lida = resposta.parsed_output;
    if (resposta.stop_reason === "refusal" || !lida) {
      return NextResponse.json({ error: "Não conseguimos ler essa foto. Tente outra." }, { status: 502 });
    }
    if (!lida.legivel || lida.fichas.every((f) => f.itens.length === 0)) {
      return NextResponse.json({ error: lida.motivo ?? "Não encontramos exercícios na foto. Tente com mais luz e a ficha inteira no quadro." }, { status: 422 });
    }

    const salvo: PlanoSalvo = {
      origem: "foto",
      criadoEm: new Date().toISOString(),
      nome: perfil?.nome ?? null,
      divisao: null,
      porqueDaDivisao: null,
      resumo: lida.explicacao,
      frequencia: null,
      respostaDuvida: lida.respostaDuvida,
      avisos: [],
      fichas: lida.fichas.map((f) => ({
        titulo: f.titulo,
        foco: f.foco,
        itens: f.itens.map((i) => {
          const nome = (i.slug && porSlug(i.slug)?.nome) || i.nomeCompleto || i.textoOriginal;
          const nota = [i.textoOriginal !== nome ? `Na sua ficha: "${i.textoOriginal}"` : null, i.observacao].filter(Boolean).join(" · ");
          return { slug: i.slug, nomeExibido: nome, series: i.series, repeticoes: i.repeticoes, descansoSegundos: null, cargaKg: i.cargaKg, nota: nota || null };
        }),
      })),
    };
    return NextResponse.json(salvo);
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
