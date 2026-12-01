import { NextResponse } from "next/server";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE } from "@/lib/claude";
import { SLUGS, catalogoParaPrompt, porSlug } from "@/lib/catalog";
import { PerfilSchema, descreverPerfil, type Ficha } from "@/lib/fichas";

export const maxDuration = 120;

const ItemEntrada = z.object({
  slug: z.string().nullable(),
  nomeExibido: z.string().max(120),
  series: z.number().nullable(),
  repeticoes: z.string().max(40).nullable(),
  descansoSegundos: z.number().nullable(),
  cargaKg: z.number().nullable(),
  nota: z.string().max(400).nullable(),
});
const FichaEntrada = z.object({ titulo: z.string().max(60), foco: z.string().max(200).nullable(), itens: z.array(ItemEntrada).max(15) });

const Entrada = z.object({
  comando: z.string().trim().min(2).max(400),
  fichas: z.array(FichaEntrada).min(1).max(7),
  fichaAtual: z.number().int().min(0),
  perfil: PerfilSchema.nullable().optional(),
});

const Saida = z.object({
  mensagem: z.string(), // o que mudou e por quê, em 1 a 3 frases
  escopo: z.enum(["so-hoje", "plano", "nenhum"]), // só para o treino de hoje, mudança permanente, ou nada a mudar
  fichas: z.array(
    z.object({
      titulo: z.string(),
      foco: z.string().nullable(),
      itens: z.array(
        z.object({
          slug: z.enum(SLUGS).nullable(),
          nome: z.string(),
          series: z.number().int().nullable(),
          repeticoes: z.string().nullable(),
          descansoSegundos: z.number().int().nullable(),
          cargaKg: z.number().nullable(),
          nota: z.string().nullable(),
        }),
      ),
    }),
  ),
});

const SISTEMA = `Você é o Personalise.AI, um personal de bolso. O aluno manda um comando rápido para ajustar as fichas de treino dele. Responda em português do Brasil.

Comandos comuns e o que fazer:
- "Treino de hoje" / "só tenho X min": ajuste a ficha atual para caber no tempo (menos exercícios ou séries, mantendo os principais, descanso menor se fizer sentido). escopo = "so-hoje".
- "Aparelho ocupado" / "não tem o aparelho X": troque o exercício por outro que trabalhe o mesmo músculo. escopo = "so-hoje" se for algo do dia; "plano" se o aparelho não existe na academia dele.
- "Estou com dor em X": tire ou troque exercícios que carregam a região, inclua um aviso na "mensagem" recomendando parar e procurar um profissional se a dor continuar. Nunca diagnostique. escopo = "so-hoje" (ou "plano" se o aluno disser que é uma lesão antiga).
- "Mais leve" / "mais puxado", "quero focar em X", "trocar exercício X": ajuste o plano. escopo = "plano".
- Se o pedido não exigir mudança (ou não tiver relação com treino), escopo = "nenhum" e devolva as fichas iguais.

Regras:
- Devolva TODAS as fichas, na mesma ordem e com os mesmos títulos; altere só o necessário.
- Para escopo "so-hoje", só a ficha atual pode mudar.
- Prefira exercícios do catálogo (slug exato); use slug null só se nenhum servir, com "nome" claro.
- Preserve cargas e notas dos exercícios que não mudaram. Em exercícios trocados, "nota" explica a troca em poucas palavras.
- "mensagem": 1 a 3 frases dizendo o que mudou e por quê.

Catálogo (slug | nome | grupo | sinônimos):
${catalogoParaPrompt()}`;

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const entrada = Entrada.safeParse(await req.json().catch(() => null));
  if (!entrada.success) return NextResponse.json({ error: "Não entendi o pedido. Tente de novo." }, { status: 400 });
  const { comando, fichas, fichaAtual, perfil } = entrada.data;

  const descricao = fichas
    .map((f, i) => `${i === fichaAtual ? "[FICHA ATUAL] " : ""}${f.titulo}${f.foco ? ` (${f.foco})` : ""}:\n${f.itens
      .map((it) => `- ${it.nomeExibido} | slug ${it.slug ?? "null"} | ${it.series ?? "?"}x${it.repeticoes ?? "?"} | descanso ${it.descansoSegundos ?? "?"} s | carga ${it.cargaKg ?? "-"} | nota ${it.nota ?? "-"}`)
      .join("\n")}`)
    .join("\n\n");

  try {
    const resposta = await claude().messages.parse({
      model: MODELO,
      max_tokens: 16000,
      output_config: { effort: "medium", format: zodOutputFormat(Saida) },
      system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
      messages: [{
        role: "user",
        content: [`Comando: ${comando}`, perfil ? `Meu perfil:\n${descreverPerfil(perfil)}` : "", `Minhas fichas:\n${descricao}`].filter(Boolean).join("\n\n"),
      }],
    });
    const r = resposta.parsed_output;
    if (resposta.stop_reason === "refusal" || !r || r.fichas.length !== fichas.length) {
      return NextResponse.json({ error: "Não consegui ajustar a ficha agora. Tente de novo." }, { status: 502 });
    }
    const novas: Ficha[] = r.fichas.map((f) => ({
      titulo: f.titulo,
      foco: f.foco,
      itens: f.itens.map((i) => ({
        slug: i.slug,
        nomeExibido: (i.slug && porSlug(i.slug)?.nome) || i.nome,
        series: i.series,
        repeticoes: i.repeticoes,
        descansoSegundos: i.descansoSegundos,
        cargaKg: i.cargaKg,
        nota: i.nota,
      })),
    }));
    return NextResponse.json({ mensagem: r.mensagem, escopo: r.escopo, fichas: novas });
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
