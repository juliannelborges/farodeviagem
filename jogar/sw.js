const CACHE = "faro-jogo-7ce0650ea34f";
const FILES = ["./","assets/App-Dz30r-A9.js","assets/Biblioteca-CgdHG2dP.js","assets/Cidade-B6H345D7.js","assets/Convite-DviaAWT7.js","assets/Curiosidades-T0YK3T9r.js","assets/Desafio-3pZZVRxl.js","assets/DesafioOnline-BHtFSPrl.js","assets/Entrar-BhIR7fHB.js","assets/EntrarNoGrupo-CWHdGuif.js","assets/Familia-BWK5-v_1.js","assets/FamiliaForm-B9Xksrup.js","assets/Grupo-Chwi650S.js","assets/Grupos-DbYyeCfP.js","assets/ListaDeCuriosidades-CFyHT7t7.js","assets/Livros-uYMAT8l0.js","assets/Moeda-ib4UIh8c.js","assets/Musica-C0C5o6DB.js","assets/NaoEncontrada-tNuNKx6W.js","assets/NovoGrupo-Q-isfl4j.js","assets/Treino-BfBvwPS8.js","assets/cidades-xPsrdHnm.js","assets/consentimento-D-8RkOEA.js","assets/familia-BmwVYGGc.js","assets/index-DbzGkaHU.css","assets/index-DyU4bPdK.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-CyT7mJMc.js","assets/pergunta-CCaG-fk1.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-D9zmKW_8.js","assets/voz-Cr-YSQHJ.js","fundo-cartografico.css","mapa-mundi.svg"];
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
