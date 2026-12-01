// Service worker do Personalise.AI: deixa as telas e as fichas disponíveis sem internet.
// As fichas, o perfil e o histórico ficam no localStorage; aqui só guardamos as páginas e arquivos.
const VERSAO = "personalise-v1";
const PAGINAS = ["/", "/fichas", "/treino", "/perfil", "/foto", "/aparelhos", "/compartilhar", "/exercicio/livre"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(PAGINAS).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  // Arquivos com hash do Next, ícones e imagens: cache primeiro.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/assets/") || url.pathname.startsWith("/icons/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copia = res.clone(); caches.open(VERSAO).then((c) => c.put(req, copia)); }
        return res;
      })),
    );
    return;
  }

  // Páginas e dados de navegação: rede primeiro, cache se estiver offline.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copia = res.clone(); caches.open(VERSAO).then((c) => c.put(req, copia)); }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: req.mode === "navigate" }).then(
          (hit) => hit || (req.mode === "navigate" ? caches.match("/fichas") : Response.error()),
        ),
      ),
  );
});
