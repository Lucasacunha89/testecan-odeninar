import { NextResponse } from "next/server";
import { z } from "zod";
import type Anthropic from "@anthropic-ai/sdk";
import { claude, MODELO, dentroDoLimite, mensagemDeErro, LIMITE, textoDe } from "@/lib/claude";
import type { Video } from "@/lib/guia";

export const maxDuration = 120;

const Entrada = z.object({ nome: z.string().trim().min(2).max(120) });

const SISTEMA = `Você encontra vídeos do YouTube que mostram a execução correta de exercícios de musculação.
Use a busca na web. Prefira vídeos em português do Brasil, curtos, de profissionais de Educação Física ou canais confiáveis, que mostrem claramente a execução do exercício pedido (não variações diferentes).
No final, responda SOMENTE com uma lista JSON, sem texto antes ou depois, com até 3 vídeos:
[{"url": "https://www.youtube.com/watch?v=...", "motivo": "por que esse vídeo é bom"}]`;

const RE_ID = /(?:youtube\.com\/(?:watch\?(?:[^"\s]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/g;

function idsDe(texto: string): string[] {
  return [...texto.matchAll(RE_ID)].map((m) => m[1]);
}

/** Confere no YouTube se o vídeo existe e pode ser incorporado, e pega título e canal. */
async function conferir(id: string): Promise<Video | null> {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) }).catch(() => null);
  if (!res?.ok) return null;
  const d = (await res.json().catch(() => null)) as { title?: string; author_name?: string } | null;
  return d?.title ? { id, titulo: d.title, canal: d.author_name ?? "YouTube" } : null;
}

export async function POST(req: Request) {
  if (!dentroDoLimite(req)) return NextResponse.json(LIMITE, { status: 429 });
  const entrada = Entrada.safeParse(await req.json().catch(() => null));
  if (!entrada.success) return NextResponse.json({ error: "Exercício inválido." }, { status: 400 });

  try {
    const messages: Anthropic.MessageParam[] = [
      { role: "user", content: `Encontre vídeos mostrando como executar: ${entrada.data.nome}` },
    ];
    let resposta: Anthropic.Message | null = null;
    // pause_turn: a busca pode pausar o turno; continuamos até 3 vezes.
    for (let i = 0; i < 3; i++) {
      resposta = await claude().messages.create({
        model: MODELO,
        max_tokens: 8000,
        output_config: { effort: "low" },
        system: SISTEMA,
        tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 3, allowed_domains: ["youtube.com"] }],
        messages,
      });
      if (resposta.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: resposta.content });
    }
    if (!resposta || resposta.stop_reason === "refusal") {
      return NextResponse.json({ error: "Não conseguimos buscar vídeos agora." }, { status: 502 });
    }

    // Primeiro os vídeos que a IA escolheu; depois os que apareceram na busca, como reserva.
    const escolhidos = idsDe(textoDe(resposta));
    const daBusca = resposta.content.flatMap((b) =>
      b.type === "web_search_tool_result" && Array.isArray(b.content) ? b.content.flatMap((r) => idsDe(r.url)) : [],
    );
    const candidatos = [...new Set([...escolhidos, ...daBusca])].slice(0, 6);
    const conferidos = (await Promise.all(candidatos.map(conferir))).filter((v): v is Video => v !== null);
    return NextResponse.json({ videos: conferidos.slice(0, 3) });
  } catch (err) {
    const { status, error } = mensagemDeErro(err);
    return NextResponse.json({ error }, { status });
  }
}
