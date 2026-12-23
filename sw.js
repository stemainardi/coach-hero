// Coach Hero: copia il gioco sul telefono, così parte anche senza rete.
const CACHE = 'coach-hero-b3bdec6c5b';
const FILES = ["./","./app-cebbb78fb5.js","./font/barlow-400-latin-ext.woff2","./font/barlow-400-latin.woff2","./font/barlow-500-latin-ext.woff2","./font/barlow-500-latin.woff2","./font/barlow-600-latin-ext.woff2","./font/barlow-600-latin.woff2","./font/barlow-condensed-500-latin-ext.woff2","./font/barlow-condensed-500-latin.woff2","./font/barlow-condensed-600-latin-ext.woff2","./font/barlow-condensed-600-latin.woff2","./font/barlow-condensed-700-latin-ext.woff2","./font/barlow-condensed-700-latin.woff2","./font/black-ops-one-400-latin-ext.woff2","./font/black-ops-one-400-latin.woff2","./font/bungee-400-latin-ext.woff2","./font/bungee-400-latin.woff2","./gioco/minigiochi/grappe.html","./gioco/minigiochi/sculacciata.html","./gioco/minigiochi/toro.html","./icone/icona-180.png","./icone/icona-192.png","./icone/icona-512.png","./icone/icona-maschera-512.png","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // Si cancellano solo le vecchie copie di questo gioco: l'indirizzo è condiviso con altri siti dello stesso account.
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('coach-hero-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Pagina: prima la rete, chiedendo sempre se è cambiata (GitHub la farebbe tenere per 10 minuti), con la copia salvata dopo 3 secondi o senza rete.
async function page(req) {
  const saved = () => caches.match('./index.html', { cacheName: CACHE });
  const net = fetch(req.url, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r; });
  net.catch(() => {});
  const late = new Promise((ok) => setTimeout(ok, 3000)).then(saved).then((r) => r || net);
  return Promise.race([net, late]).catch(async () => (await saved()) || Response.error());
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // I mini-giochi sono pagine in un riquadro, con i nomi dei giocatori dopo il "?": si cercano senza guardare quella parte.
  const frame = new URL(request.url).pathname.includes('/minigiochi/');
  if (request.mode === 'navigate' && !frame) return e.respondWith(page(request));
  e.respondWith(caches.match(request, { cacheName: CACHE, ignoreSearch: frame }).then((r) => r || fetch(request)));
});
