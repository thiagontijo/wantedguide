// Service worker do Wanted Guide, gerado por tools/pwa.js. Versão e762ffb5ac.
const CACHE = 'wanted-e762ffb5ac';
const FONTES = 'wanted-fontes';
const GUARDAR = ["./","index.html","guia.json","mapa.json","mapa-base.json","loja.json","guia.en.json","guia.es.json","img/aimle-tech.png","img/amb-colecao.jpg","img/amb-historia.jpg","img/amb-inicio.jpg","img/amb-mundo.jpg","img/amb-segredos.jpg","img/fundo-colecao.jpg","img/fundo-historia.jpg","img/fundo-inicio.jpg","img/fundo-mundo.jpg","img/fundo-segredos.jpg","img/tile-colecao.jpg","img/tile-historia.jpg","img/tile-mundo.jpg","img/tile-segredos.jpg","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-touch-icon.png","icons/favicon-32.png"];
const FONTES_CSS = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;1,700;1,800&family=Barlow:wght@400;500;600;700&display=swap";

// guarda as fontes do tema já na instalação, para a primeira abertura sem internet sair com o visual certo
async function guardarFontes() {
  if (!FONTES_CSS) return;
  try {
    const c = await caches.open(FONTES);
    if (await c.match(FONTES_CSS)) return;
    const css = await fetch(FONTES_CSS);
    if (!css.ok) return;
    const texto = await css.clone().text();
    await c.put(FONTES_CSS, css);
    const urls = texto.split('url(').slice(1).map(p => p.split(')')[0].replace(/["']/g, '')).filter(u => u.startsWith('https://fonts.gstatic.com/'));
    await Promise.all(urls.map(u => fetch(u).then(r => r.ok && c.put(u, r)).catch(() => {})));
  } catch (e) { /* sem internet na instalação: as fontes ficam para a próxima abertura */ }
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(GUARDAR.map(u => new Request(u, { cache: 'reload' })))).then(guardarFontes).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== FONTES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // fontes do Google: guarda na primeira vez, depois abre sem internet
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTES).then(async c => {
      const salvo = await c.match(req);
      if (salvo) return salvo;
      const resp = await fetch(req);
      if (resp.ok || resp.type === 'opaque') c.put(req, resp.clone());
      return resp;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // páginas: sempre a do pacote (o app tem uma página só)
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
