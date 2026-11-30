/** Reduz a foto no navegador (maior lado 1600 px, JPEG) para caber no envio. */
export async function reduzirFoto(arquivo: File): Promise<{ base64: string; url: string }> {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL("image/jpeg", 0.82);
  return { base64: url.split(",")[1], url };
}

/** Leitura segura do localStorage (pode falhar em aba anônima). */
export function ler<T>(chave: string): T | null {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : null;
  } catch {
    return null;
  }
}
export function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {}
}

/** POST JSON com mensagem de erro amigável. */
export async function postar<T>(url: string, corpo: unknown): Promise<{ ok: true; dados: T } | { ok: false; erro: string }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  }).catch(() => null);
  if (!res) return { ok: false, erro: "Sem conexão. Tente de novo." };
  const dados = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, erro: (dados as { error?: string }).error ?? "Algo deu errado. Tente de novo." };
  return { ok: true, dados: dados as T };
}
