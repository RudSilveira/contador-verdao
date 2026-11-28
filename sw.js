// Guarda o app no aparelho para abrir mesmo sem internet no estádio.
const CACHE = "verdao-v5";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const doSite = url.origin === self.location.origin;
  // Arquivos do próprio app: sempre busca a versão mais nova na rede (sem cache do navegador).
  // Fontes e outros: rede normal. Sem sinal: usa o que está guardado.
  const pedido = doSite ? fetch(e.request.url, { cache: "no-store" }) : fetch(e.request);
  e.respondWith(
    pedido.then(r => {
      if (r && (r.ok || r.type === "opaque")) {
        const copia = r.clone();
        const chave = doSite ? url.origin + url.pathname : e.request;
        caches.open(CACHE).then(c => c.put(chave, copia));
      }
      return r;
    }).catch(() => caches.match(doSite ? url.origin + url.pathname : e.request).then(r => r || caches.match("./index.html")))
  );
});
