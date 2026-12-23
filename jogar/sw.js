const CACHE = "faro-jogo-6de9ba8949f1";
const FILES = ["./","assets/App-D5YRAmO_.js","assets/Biblioteca-DfE9uecg.js","assets/Cidade-CLjJiPNd.js","assets/Convite-SBlyrTv8.js","assets/Curiosidades-By1egcCR.js","assets/Desafio-CQ3er8tM.js","assets/DesafioOnline-D0-OVOP5.js","assets/Entrar-BumXfkSW.js","assets/EntrarNoGrupo--MptAt8f.js","assets/Familia-VDsQuegQ.js","assets/FamiliaForm-C_MyrXCy.js","assets/Grupo-Ii_v8Tl1.js","assets/Grupos-MtA4m7ky.js","assets/ListaDeCuriosidades-KEjua5Wf.js","assets/Livros-CSIG92G9.js","assets/Moeda-CtC3-pjJ.js","assets/Musica-DaTBqxw9.js","assets/NaoEncontrada-3-We0NfR.js","assets/NovoGrupo-C1b6Mewy.js","assets/Treino-ozTXSYCn.js","assets/cidades-DdDOvMHx.js","assets/consentimento-0h8XUjem.js","assets/familia-Bj64MGr4.js","assets/index-CWmKTj0-.css","assets/index-Jf3pZbIu.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-1pmZa7es.js","assets/pergunta-DIKx7MnT.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-CV0-bxSe.js","assets/voz-BfkwKgCi.js","fundo-cartografico.css","mapa-mundi.svg"];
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
