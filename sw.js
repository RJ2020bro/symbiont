// Symbiont service worker: works offline after the first visit, and always prefers the network
// so a new version shows up on the next open.
const CACHE = 'symbiont-v4.5';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/bagel.woff2', 'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'js/core.js', 'js/audio.js', 'js/i18n.js', 'js/three.min.js', 'js/gfx.js', 'js/view3d.js', 'music/sym-title.mp3', 'music/sym-early.mp3', 'music/sym-late.mp3', 'js/data.js', 'js/game.js', 'js/render.js', 'js/post.js', 'js/ui.js', 'js/classroom.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('symbiont-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(fetch(req, { cache: 'no-store' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key, { ignoreSearch: true })));
});
