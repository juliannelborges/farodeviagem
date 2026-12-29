const CACHE = "faro-jogo-b43234de43a5";
const FILES = ["./","assets/App-CmL3TKjh.js","assets/Biblioteca-FFlxXyi7.js","assets/Cidade-BVeZIs32.js","assets/Convite-CyV7zUoE.js","assets/Curiosidades-B8x4MI43.js","assets/Desafio-Dd5G0aUn.js","assets/DesafioOnline-Bc3_1Kvc.js","assets/Entrar-B6wqiCJD.js","assets/EntrarNoGrupo-FUolgBTw.js","assets/Familia-BHkZMW56.js","assets/FamiliaForm-CyWY1wO7.js","assets/Grupo-EmoebCpc.js","assets/Grupos-BU_btDrG.js","assets/ListaDeCuriosidades-B4C1tWgG.js","assets/Livros-CGPMFlbK.js","assets/Moeda-BZ8HER9i.js","assets/Musica-ZoFYa5RM.js","assets/NaoEncontrada-DPmlwD-u.js","assets/NovoGrupo-aUDYPvW6.js","assets/Treino-DtfKzPb2.js","assets/cidades-C8jYA7fV.js","assets/consentimento-Da5SwkCJ.js","assets/familia-DND4hI_9.js","assets/familyQuestion-BNvtnyaJ.js","assets/index-C2Vu9C5C.js","assets/index-DJis-8dK.css","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-B7uFVFx_.js","assets/pergunta-Cv7BRR6h.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-D8rmW0nd.js","assets/voz-BbCdMAhw.js","fundo-cartografico.css","mapa-mundi.svg"];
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
