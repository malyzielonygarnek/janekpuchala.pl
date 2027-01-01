/* Pliki mapy idą zawsze jako komplet jednej wersji z telefonu, zdjęcia dochodzą po otwarciu. Przy KAŻDEJ publikacji podbij N, bo inaczej nikt nie dostanie zmian. */
const N = 'krowodrza-7', PLIKI = ['./', 'mapa.css', 'mapa.js', 'teren.js', 'miejsca.js', 'manifest.webmanifest', 'ikona-192.png', 'uchylone.png', 'font/poltawski-latin.woff2', 'font/poltawski-latin-ext.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(PLIKI.map(p => new Request(p, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'przelacz') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('krowodrza-') && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(N), mam = await c.match(e.request, { ignoreSearch: true });
    if (mam) return mam;
    const o = await fetch(e.request, { cache: 'no-cache' }); if (o.ok) c.put(e.request, o.clone()).catch(() => {}); return o;
  })());
});
