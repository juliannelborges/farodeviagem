const CACHE = "faro-jogo-5fd0ad6d172f";
const FILES = ["./","assets/App-Beiosp8B.js","assets/Biblioteca-CUCXv3dV.js","assets/Cidade-bHXAaWXW.js","assets/Convite-DZZ6Y2We.js","assets/Curiosidades-BT3U0MOF.js","assets/Desafio-OZ6FKv7R.js","assets/DesafioOnline-DmVreLWJ.js","assets/Entrar-CAjX2oQG.js","assets/EntrarNoGrupo-CPJAkRAg.js","assets/Familia-DFch0hXy.js","assets/FamiliaForm-k2Z776Kp.js","assets/Grupo-LlHzHkxt.js","assets/Grupos-CRvZawzZ.js","assets/ListaDeCuriosidades-DXtMyTbz.js","assets/Livros-2X0qHpyd.js","assets/Moeda-Bv3zhbjB.js","assets/Musica-Cv1Rd9-v.js","assets/NaoEncontrada-D0VndQAp.js","assets/NovoGrupo-xH78889H.js","assets/Treino-vgi3_KQt.js","assets/cidades-wZ4krb0d.js","assets/consentimento-B1KmZM-a.js","assets/familia-DtDmTL_Q.js","assets/familyQuestion-BWO0n_Tp.js","assets/fotos-BbO0N9TE.js","assets/index-6s5Kv6So.js","assets/index-DJis-8dK.css","assets/invite-CZNq9OKc.js","assets/logo-faro-de-viagem-claro-VPDmOa_b.png","assets/pacotes-COWBu1HC.js","assets/pergunta-BHpszkcF.js","assets/raposa-faro-de-viagem-app-DcX3ZOYY.png","assets/treino-CUfUkd3g.js","assets/voz-DdaBmxOi.js","fundo-cartografico.css","mapa-mundi.svg"];
const HOME = new URL("./", self.location).href;
const FOTOS = new URL("/fotos/", self.location).href;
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
  if (request.method !== "GET") return;
  // Fotos dos lugares: a guardada com a cidade baixada ou, se não houver, a da rede. Não guarda nada aqui.
  if (request.url.startsWith(FOTOS) && request.url.endsWith(".jpg"))
    return e.respondWith(caches.match(request.url, { cacheName: "faro-fotos" }).then((r) => r || fetch(request)));
  if (!request.url.startsWith(HOME)) return;
  if (request.mode === "navigate") return e.respondWith(rede(request, HOME));
  // Arquivos de assets/ têm o conteúdo no nome: o guardado é sempre o certo.
  // Procura em todas as versões: a página nova pode estar aberta com o service worker antigo ainda no controle.
  if (request.url.startsWith(HOME + "assets/")) return e.respondWith(caches.match(request).then((r) => r || fetch(request)));
  e.respondWith(rede(request, request));
});
