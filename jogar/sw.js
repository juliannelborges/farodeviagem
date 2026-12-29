const CACHE = "faro-jogo-f2cdb78db4f6";
const FILES = ["./","assets/App-AE52OEwO.js","assets/Biblioteca-tPcrByxE.js","assets/Cidade-DC_4O2Bi.js","assets/Convite-Bgz5eO3J.js","assets/Curiosidades-CGhORcjn.js","assets/Desafio-cSDeJDoR.js","assets/DesafioOnline-ozlUx9uO.js","assets/Entrar-hAgO7jDJ.js","assets/EntrarNoGrupo-vz0cJdnh.js","assets/Familia-DJg0uHWr.js","assets/FamiliaForm-BHJ0flhp.js","assets/Grupo-CWKgb9ww.js","assets/Grupos-C8QAHMOm.js","assets/ListaDeCuriosidades-CLCGVKDU.js","assets/Livros-Cd6YR8PE.js","assets/Moeda-DRU-CkiE.js","assets/Musica-Dpu9e5Fu.js","assets/NaoEncontrada-C4UCGyXx.js","assets/NovoGrupo-WD7sBVsF.js","assets/Treino-B66W8-sN.js","assets/cidades-DUdssyGm.js","assets/consentimento-7xIuOQb_.js","assets/familia-Bk-tZDF6.js","assets/familyQuestion-O2oKj9m6.js","assets/index-BosneHiH.css","assets/index-C1qV7n3j.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-DnhOSG9w.js","assets/pergunta-BUJ4LQxk.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-CJucA07r.js","assets/voz-BjkOiK1M.js","fundo-cartografico.css","mapa-mundi.svg"];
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
