// Keeps a copy of the game on the device, so it opens quickly and phone-only play works without internet.
const V = 'wave-@@VERSION@@', CORE = ['./', 'index.html', 'tv.html', 'phone.html', 'play.html', 'config.js', 'icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'wave-engine-@@ENGINE@@').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp4')) return;
  if (u.pathname.includes('/engine/')) { // large and unchanging: use the saved copy first
    e.respondWith(caches.open('wave-engine-@@ENGINE@@').then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; })); return;
  }
  // Newest version first, but do not keep anyone waiting on a weak connection
  e.respondWith((async () => {
    const saved = () => caches.match(e.request, { ignoreSearch: true }), net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; }); net.catch(() => {});
    const quick = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 3000, null))]); return quick || await saved() || net;
  })());
});
