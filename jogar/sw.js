const CACHE = "faro-jogo-0836cc21057a";
const FILES = ["./","assets/App-CMFDcmbh.js","assets/Biblioteca-I_fvfP_R.js","assets/Cidade-BhrWvpUV.js","assets/Convite-DyF6tb_T.js","assets/Curiosidades-Clx03yNR.js","assets/Desafio-D2SC6F8O.js","assets/DesafioOnline-DUijRt-U.js","assets/Entrar-DX-Bg7Ag.js","assets/EntrarNoGrupo-BNEE3kqK.js","assets/Familia-CiLlnyvy.js","assets/FamiliaForm-DjtnTTwu.js","assets/Grupo-DnzjzgsI.js","assets/Grupos-Cl0J7fF_.js","assets/ListaDeCuriosidades-DHvBungX.js","assets/Livros-DJs6uOeJ.js","assets/Moeda-MlRbDtN_.js","assets/Musica-BUS2Amv1.js","assets/NaoEncontrada-D2NAGwML.js","assets/NovoGrupo-DgFwGvaa.js","assets/Treino-BnlHVUub.js","assets/Viagem-D5KFBAPq.js","assets/ViagemAtividade-k6SCM2p4.js","assets/ViagemCidades-BwvfzDfy.js","assets/ViagemCustos-CsmTU1NJ.js","assets/ViagemEstilo-Bb5hXBns.js","assets/ViagemForm-DMVaTf4r.js","assets/ViagemLevar-DRHJvfqm.js","assets/ViagemLugar-6Ui48O0S.js","assets/ViagemMapa-DfpneNgT.js","assets/ViagemPessoas-DkDZQPFB.js","assets/ViagemProgramacao-B3ElWySQ.js","assets/ViagemRefazer-BJnUN6Ge.js","assets/ViagemReserva-CMWrMNJP.js","assets/ViagemRoteiro-DFqe5CrQ.js","assets/ViagemSugestoes--5WcAsrC.js","assets/ViagemVersao-B12qCSyF.js","assets/ViagemVersoes-DKAdp85h.js","assets/Viagens-BVFO_axx.js","assets/campos-C3F14p48.js","assets/cidades-DxYnaI9s.js","assets/consentimento-BzFJlQGW.js","assets/familia-Bl_kXX6L.js","assets/familyQuestion-Cy3rT_rt.js","assets/fotos-hxbyiicb.js","assets/index-BsPCGEsG.js","assets/index-z4nk-_vT.css","assets/invite-B5PSD7Qu.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-BeA10kTL.js","assets/pergunta-CI_4CUrO.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-DmuQKnEs.js","assets/tripCities-Dc3oTj62.js","assets/tripCosts-C9O0Zz9z.js","assets/tripDays-DrWD6PFC.js","assets/tripExport-ChvC24ie.js","assets/tripImport-BNHnvF5z.js","assets/tripMapDay-fFJP7Rvc.js","assets/tripRedo-Ckt58bs6.js","assets/tripReview-Dc9_Ypki.js","assets/useTripSave-C1W-n604.js","assets/voz-BBJ4Nm1P.js","fundo-cartografico.css","mapa-mundi.svg"];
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
