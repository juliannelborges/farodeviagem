const CACHE = "faro-jogo-f3e2561ec805";
const FILES = ["./","assets/App-DOLNVSko.js","assets/Biblioteca-B0rfIuLh.js","assets/Cidade-CjXZrMT-.js","assets/Convite-CsJk6P4d.js","assets/Curiosidades-BDX4HFik.js","assets/Desafio-DUU2AtE9.js","assets/DesafioOnline-CgcC1suQ.js","assets/Entrar-B-nYPOAk.js","assets/EntrarNoGrupo-CiikBvWG.js","assets/Familia-BLwpYH7g.js","assets/FamiliaForm-CbWEsCDh.js","assets/Grupo-BHNGaJrW.js","assets/Grupos-Dr1lZi7V.js","assets/ListaDeCuriosidades-DLBEtGIW.js","assets/Livros-CjoYVVrf.js","assets/Moeda-Bg3UDyAE.js","assets/Musica-B2DTKo0v.js","assets/NaoEncontrada-C3zQDLMr.js","assets/NovoGrupo-BjEn8y9U.js","assets/Treino-DqCXOQPc.js","assets/cidades-Djih4km_.js","assets/consentimento-v_i9TwYL.js","assets/familia-DieuWz3Z.js","assets/familyQuestion-DNIBZNM8.js","assets/index-BCPOyVEN.css","assets/index-Bzn0AfBY.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-B9F8Qvu6.js","assets/pergunta-y7qOQ7R9.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-DnT0f5Bb.js","assets/voz-dBeXzTn9.js","fundo-cartografico.css","mapa-mundi.svg"];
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
