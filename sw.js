// Tiny service worker: caches the app shell so it opens fast and works with a weak connection.
// Same-origin GET only (never the database), stale-while-revalidate, skips video.
const V = 'cap-v4', SHELL = ['./', 'index.html', 'style.css', 'app.js', 'api.js', 'fx.js', 'icons.js', 'theme.js', 'config.js', 'assets/owner.webp', 'assets/logo.webp', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /\.webm$/.test(u.pathname) || r.headers.has('range')) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: r.mode === 'navigate' });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit || (r.mode === 'navigate' ? c.match('index.html') : undefined));
    return hit || net;
  }));
});
