/* Żeby mapa działała też bez zasięgu: najpierw sieć (z limitem 3 s), potem kopia w telefonie. Zdjęcia dochodzą, gdy je otworzysz. */
const N = 'krowodrza-1', PLIKI = ['./', 'mapa.css', 'mapa.js', 'teren.js', 'miejsca.js', 'manifest.webmanifest', 'ikona-192.png', 'font/poltawski-latin.woff2', 'font/poltawski-latin-ext.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(PLIKI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('krowodrza-') && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(N), mam = await c.match(e.request, { ignoreSearch: true });
    const siec = fetch(e.request).then(o => { if (o.ok) c.put(e.request, o.clone()); return o; });
    if (!mam) return siec;
    siec.catch(() => {});
    return Promise.race([siec, new Promise((_, n) => setTimeout(n, 3000))]).catch(() => mam);
  })());
});
