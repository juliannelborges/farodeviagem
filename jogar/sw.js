const CACHE = "faro-jogo-b22b2bddf261";
const FILES = ["./","assets/App-C2fDrWve.js","assets/Biblioteca-Dan383PB.js","assets/Cidade-D1uhzHlZ.js","assets/Convite-BMANlVDH.js","assets/Curiosidades-CX_2rNz4.js","assets/Desafio-DyMYU5qv.js","assets/Entrar-CGpgDG7r.js","assets/EntrarNoGrupo-CB12WtcM.js","assets/Familia-DqV_OUjE.js","assets/FamiliaForm-6c7eK-0M.js","assets/Grupo-9Ib81Iu3.js","assets/Grupos-dxD7vtF0.js","assets/Livros-BUk2aMcW.js","assets/Moeda-IfX8-QEI.js","assets/Musica-gsrAleIS.js","assets/NaoEncontrada-35mwdc_k.js","assets/NovoGrupo-B_xsv1cC.js","assets/Treino-MW5adD3S.js","assets/cidades-fv6W5OIG.js","assets/consentimento-CMsMhmRS.js","assets/familia-B_0G7Xjc.js","assets/index-C4AtWOQ4.css","assets/index-DLFQNfMz.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-BKUn_Dv9.js","assets/pergunta-CL008oFq.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-CaywkOho.js","fundo-cartografico.css","mapa-mundi.svg"];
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
