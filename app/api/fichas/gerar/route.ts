import { NextResponse } from "next/server";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE } from "@/lib/claude";
import { catalogoParaPrompt, porSlug } from "@/lib/catalog";
import { DIVISOES, PerfilSchema, PlanoGeradoSchema, descreverPerfil, type PlanoSalvo } from "@/lib/fichas";

export const maxDuration = 120;

const SISTEMA = `Você é o Personalise.AI, um personal trainer de bolso que monta fichas de musculação para alunos no Brasil, em português do Brasil.

Divisões possíveis (o aluno escolhe uma ou pede para você escolher):
${Object.entries(DIVISOES).filter(([k]) => k !== "ia").map(([k, v]) => `- ${k}: ${v.nome} — ${v.desc}`).join("\n")}

Regras:
- Monte NO MÍNIMO 3 fichas (letras A, B, C...). Use 4 ou 5 só se a divisão pedir (abcd) ou se você escolher e o aluno treinar 5+ dias.
- Se o aluno pediu "ia", escolha a divisão com a melhor lógica para o perfil (experiência, dias, tempo, objetivo, local, lesões). Em "porqueDaDivisao", explique em 2 ou 3 frases simples por que essa divisão é a melhor para ele. Se ele escolheu uma divisão, siga-a e explique em "porqueDaDivisao" como tirar o melhor dela.
- "divisaoEscolhida": o nome legível da divisão usada.
- Prefira exercícios do catálogo abaixo, informando o slug exato. Use slug null apenas quando nenhum exercício do catálogo serve (ex.: treino em casa, aparelho específico), e então escreva em "nome" um nome claro e comum no Brasil.
- "nome": sempre o nome do exercício por extenso.
- Cada ficha tem de 4 a 8 exercícios, cabendo no tempo informado (conte ~8 min por exercício com 3 séries). Comece pelos multiarticulares, termine pelos isolados. Não repita exercício na mesma ficha.
- Ajuste ao perfil:
  - Iniciante ou quem não conhece máquinas: prefira máquinas guiadas a pesos livres complexos; 2 a 3 séries.
  - Mais experientes: pesos livres; 3 a 4 séries.
  - Hipertrofia: 8–12 reps, 60–90 s. Força: 4–6 reps, 120–180 s. Emagrecimento/condicionamento: 12–15 reps, 30–60 s. Saúde: 10–15 reps, 60 s.
  - Exercícios isométricos (prancha): repetições em segundos, ex.: "30 s".
  - Em casa: só peso do corpo, halteres, elásticos, cadeira ou banco.
- Lesões ou dores: evite carregar a região e escreva um aviso recomendando avaliação profissional antes de treinar. Nunca diagnostique.
- Menores de 18 ou maiores de 60 anos: aviso recomendando acompanhamento profissional.
- "frequencia": como distribuir as fichas nos dias da semana informados.
- "dica": uma frase curta e prática para ESTE aluno.
- "resumo": 1 ou 2 frases chamando o aluno pelo nome.

Catálogo (slug | nome | grupo | como aparece nas fichas):
${catalogoParaPrompt()}`;

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const perfil = PerfilSchema.safeParse(await req.json().catch(() => null));
  if (!perfil.success) {
    return NextResponse.json({ error: "Confira os dados do seu perfil." }, { status: 400 });
  }

  try {
    const pedido = perfil.data.divisao === "ia" ? "Escolha a melhor divisão para mim." : `Quero a divisão: ${perfil.data.divisao}.`;
    const resposta = await claude().messages.parse({
      model: MODELO,
      max_tokens: 16000,
      output_config: { effort: "medium", format: zodOutputFormat(PlanoGeradoSchema) },
      system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: `${pedido}\n\nMeu perfil:\n${descreverPerfil(perfil.data)}` }],
    });

    const plano = resposta.parsed_output;
    if (resposta.stop_reason === "refusal" || !plano || plano.fichas.length < 3) {
      return NextResponse.json({ error: "Não conseguimos montar as fichas agora. Tente de novo." }, { status: 502 });
    }

    const salvo: PlanoSalvo = {
      origem: "ia",
      criadoEm: new Date().toISOString(),
      nome: perfil.data.nome,
      divisao: plano.divisaoEscolhida,
      porqueDaDivisao: plano.porqueDaDivisao,
      resumo: plano.resumo,
      frequencia: plano.frequencia,
      avisos: plano.avisos,
      fichas: [...plano.fichas]
        .sort((a, b) => a.letra.localeCompare(b.letra))
        .map((f) => ({
          titulo: `Treino ${f.letra}`,
          foco: f.foco,
          itens: f.itens.map((i) => ({
            slug: i.slug,
            nomeExibido: (i.slug && porSlug(i.slug)?.nome) || i.nome,
            series: i.series,
            repeticoes: i.repeticoes,
            descansoSegundos: i.descansoSegundos,
            cargaKg: null,
            nota: i.dica,
          })),
        })),
    };
    return NextResponse.json(salvo);
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
