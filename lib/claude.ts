import Anthropic from "@anthropic-ai/sdk";

// A chave fica só no Vercel (Settings → Environment Variables), nunca no Git.
// Nome usado no projeto: ClaudeKEY. ANTHROPIC_API_KEY também é aceito.
export const MODELO = "claude-opus-5-5";

class SemChave extends Error {}

let cliente: Anthropic | null = null;
export function claude(): Anthropic {
  if (!cliente) {
    const apiKey = process.env.ClaudeKEY || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new SemChave();
    cliente = new Anthropic({ apiKey });
  }
  return cliente;
}

/** Limite simples por IP para o protótipo aberto não virar uma conta alta de API. */
const janelas = new Map<string, number[]>();
export function dentroDoLimite(req: Request, maxPorHora = 40): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const agora = Date.now();
  const recentes = (janelas.get(ip) ?? []).filter((t) => agora - t < 3_600_000);
  if (recentes.length >= maxPorHora) return false;
  recentes.push(agora);
  janelas.set(ip, recentes);
  return true;
}

/** Converte erros em mensagens para o aluno, sem vazar detalhes. */
export function mensagemDeErro(err: unknown): { status: number; error: string } {
  console.error("[IA]", err);
  if (err instanceof SemChave) {
    return { status: 503, error: "A IA ainda não foi configurada neste site (falta a chave no Vercel)." };
  }
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    return { status: 503, error: "A chave da IA foi recusada. O dono do site precisa conferir a chave no Vercel." };
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { status: 429, error: "Muita gente usando agora. Tente de novo em 1 minuto." };
  }
  if (err instanceof Anthropic.BadRequestError && /credit balance/i.test(err.message)) {
    return { status: 503, error: "A IA está sem crédito no momento. Tente mais tarde." };
  }
  if (err instanceof Anthropic.BadRequestError) {
    return { status: 400, error: "Não conseguimos processar esse pedido. Tente outra foto ou revise os dados." };
  }
  if (err instanceof Anthropic.APIError) {
    return { status: 502, error: "A IA está indisponível no momento. Tente de novo em instantes." };
  }
  return { status: 500, error: "Algo deu errado. Tente de novo." };
}

export const LIMITE = { error: "Você atingiu o limite de pedidos por hora. Tente mais tarde." };

/** Junta os blocos de texto de uma resposta. */
export function textoDe(msg: Anthropic.Message): string {
  return msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}
