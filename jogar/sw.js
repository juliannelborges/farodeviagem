const CACHE = "faro-jogo-929570d322ab";
const FILES = ["./","assets/App-qfoDk0Gx.js","assets/Biblioteca-5IshzLVd.js","assets/Cidade-CJ3LqCQD.js","assets/Convite-dNLi9ORT.js","assets/Curiosidades-CH6Eax7m.js","assets/Desafio-Bcqr-wKG.js","assets/DesafioOnline-Dw4H0Fgo.js","assets/Entrar-BuQiCxGE.js","assets/EntrarNoGrupo-Cl2Q1Sum.js","assets/Familia-DqLyCLe_.js","assets/FamiliaForm-CEz5Jxgd.js","assets/Grupo-CSCmNRAP.js","assets/Grupos-C7t6wTnS.js","assets/ListaDeCuriosidades-BjlZ7lnH.js","assets/Livros-Cn3-Z6XK.js","assets/Moeda-BGXg98u2.js","assets/Musica-Ctt_rOpb.js","assets/NaoEncontrada-aFHbccd0.js","assets/NovoGrupo-CkcTp7A5.js","assets/Treino-DN0HwTJr.js","assets/Viagem-D8cEzzCq.js","assets/ViagemAtividade-B2CZbTrE.js","assets/ViagemCidades-DgXUcqxA.js","assets/ViagemCustos-v9Z1ZdwY.js","assets/ViagemEstilo-C4-QBNKY.js","assets/ViagemForm-y7nsnIi-.js","assets/ViagemLevar-0L_umHjn.js","assets/ViagemLugar-CZCQXIV3.js","assets/ViagemMapa-i8HH9010.js","assets/ViagemPessoas-DAMdrE2x.js","assets/ViagemProgramacao-D21KqSkp.js","assets/ViagemRefazer-D3F2HcA1.js","assets/ViagemReserva-DhZZSiwC.js","assets/ViagemRoteiro-CEdrozYL.js","assets/ViagemSugestoes-R1bu7rH1.js","assets/ViagemVersao-CQ65d-x5.js","assets/ViagemVersoes-q5hLJ34z.js","assets/Viagens-BNV8sMXu.js","assets/campos-DIWAm-CC.js","assets/cidades-C9uMH-z3.js","assets/consentimento--4_-pZvb.js","assets/familia-BTmTSj_e.js","assets/familyQuestion-B5CNqLmC.js","assets/fotos-B9OZpItj.js","assets/index-z4nk-_vT.css","assets/index-zclkF1zF.js","assets/invite-B5PSD7Qu.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-B5wYf0NO.js","assets/pergunta-eMACOxwn.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-DFvnpehd.js","assets/tripCities-BGsnkML4.js","assets/tripCosts-CfkUIiW_.js","assets/tripDays-4u9lMxAI.js","assets/tripExport-CnbenTix.js","assets/tripImport-Btrfunqc.js","assets/tripMapDay-C7B373-P.js","assets/tripRedo-c1yX50_y.js","assets/tripReview-DMSjBSDn.js","assets/useTripSave-CYJ4u5Q8.js","assets/voz-DvRJJ-de.js","fundo-cartografico.css","mapa-mundi.svg"];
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
