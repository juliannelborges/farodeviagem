const CACHE = "faro-jogo-ffc3961d064b";
const FILES = ["./","assets/App-DNJECFnx.js","assets/Biblioteca-DY3kYK-w.js","assets/Cidade-DEnH6tT0.js","assets/Convite-BzLGyRe1.js","assets/Curiosidades-BvrSx3JX.js","assets/Desafio-CJRcIFs-.js","assets/DesafioOnline-D6phumA1.js","assets/Entrar-MGgex3yj.js","assets/EntrarNoGrupo-DF6SjjH_.js","assets/Familia-CjP0DIOl.js","assets/FamiliaForm-S5n9OL2F.js","assets/Grupo-BnLEifj4.js","assets/Grupos-DIKFpDXo.js","assets/ListaDeCuriosidades-DUu3kwGq.js","assets/Livros-Cq9ZiAeb.js","assets/Moeda-Dr8Df3f3.js","assets/Musica-DrlzUuft.js","assets/NaoEncontrada-BiI62CPb.js","assets/NovoGrupo-fpt7eLs-.js","assets/Treino-BQe1M2Dq.js","assets/cidades-BndpQt60.js","assets/consentimento-Ot5gwDGf.js","assets/familia-Co3uWRUy.js","assets/familyQuestion-C_b6zIz7.js","assets/fotos-C4_fOQOo.js","assets/index-CXgjJMWX.js","assets/index-DJis-8dK.css","assets/invite-CZNq9OKc.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-DdCY5L-_.js","assets/pergunta-D8DJUNVW.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-X5n41WHW.js","assets/voz-DV_SuLQw.js","fundo-cartografico.css","mapa-mundi.svg"];
const HOME = new URL("./", self.location).href;
const ESPERA_MS = 4000;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(new URL(f, HOME), { cache: "reload" })))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith("faro-jogo-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const guardado = (r) => caches.open(CACHE).then((c) => c.match(r, { ignoreSearch: true }));
// Rede primeiro; sem resposta em 4 s (internet ruim), usa o que está guardado, se houver.
async function rede(req, chave) {
  const daRede = fetch(req);
  daRede.catch(() => {});
  const espera = new Promise((_, no) => setTimeout(() => no(new Error("demorou")), ESPERA_MS));
  try { return await Promise.race([daRede, espera]); }
  catch { return (await guardado(chave)) || daRede; }
}
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(HOME)) return;
  if (request.mode === "navigate") return e.respondWith(rede(request, HOME));
  // Arquivos de assets/ têm o conteúdo no nome: o guardado é sempre o certo.
  // Procura em todas as versões: a página nova pode estar aberta com o service worker antigo ainda no controle.
  if (request.url.startsWith(HOME + "assets/")) return e.respondWith(caches.match(request).then((r) => r || fetch(request)));
  e.respondWith(rede(request, request));
});
