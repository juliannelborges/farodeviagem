const CACHE = "faro-jogo-a140ec86b175";
const FILES = ["./","assets/App-D01dLbIC.js","assets/Biblioteca-BMXW0x6J.js","assets/Cidade-C3-YguS9.js","assets/Convite-CLFdlj5F.js","assets/Curiosidades-CV08cazD.js","assets/Desafio-C5koW200.js","assets/DesafioOnline-sq_6wyUW.js","assets/Entrar-Cce6OBMF.js","assets/EntrarNoGrupo-BdUevld-.js","assets/Familia-DIrXWaJp.js","assets/FamiliaForm-BCaaaLhC.js","assets/Grupo-VeyGtSBk.js","assets/Grupos-BC0XdNoO.js","assets/ListaDeCuriosidades-Bgd-dk6o.js","assets/Livros-p_IwmB65.js","assets/Moeda-LZpmrkt7.js","assets/Musica-COh8UnIT.js","assets/NaoEncontrada-Cu4L8AdF.js","assets/NovoGrupo-CBu-LY4L.js","assets/Treino-CGsGOdrN.js","assets/cidades-C9nTBxNd.js","assets/consentimento-BFMbdVXR.js","assets/familia-Db94YxGg.js","assets/familyQuestion-OzazaXON.js","assets/fotos-DIPrPLv8.js","assets/index-BGsPXVC8.js","assets/index-DJis-8dK.css","assets/invite-CZNq9OKc.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-DperEiy3.js","assets/pergunta-CBXtzeRj.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-BZMhD1t3.js","assets/voz-DLz0Q1Zh.js","fundo-cartografico.css","mapa-mundi.svg"];
const HOME = new URL("./", self.location).href;
const FOTOS = new URL("/fotos/", self.location).href;
const ESPERA_MS = 4000;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(new URL(f, HOME), { cache: "reload" })))));
});
let assumiu = false;
self.addEventListener("message", (e) => {
  if (e.data === "assumir") { assumiu = true; e.waitUntil(self.skipWaiting()); }
});
self.addEventListener("activate", (e) => {
  e.waitUntil((assumiu ? Promise.resolve([]) : caches.keys())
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
  if (request.method !== "GET") return;
  // Fotos dos lugares: a guardada com a cidade baixada ou, se não houver, a da rede. Não guarda nada aqui.
  // Com "reload" é o download buscando a foto atual: vai direto para a rede.
  if (request.url.startsWith(FOTOS) && request.url.endsWith(".jpg") && request.cache !== "reload")
    return e.respondWith(caches.match(request.url, { cacheName: "faro-fotos" }).then((r) => r || fetch(request)));
  if (!request.url.startsWith(HOME)) return;
  if (request.mode === "navigate") return e.respondWith(rede(request, HOME));
  // Arquivos de assets/ têm o conteúdo no nome: o guardado é sempre o certo.
  // Procura em todas as versões: a página nova pode estar aberta com o service worker antigo ainda no controle.
  if (request.url.startsWith(HOME + "assets/")) return e.respondWith(caches.match(request).then((r) => r || fetch(request)));
  e.respondWith(rede(request, request));
});
