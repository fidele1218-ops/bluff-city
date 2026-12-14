// offline cache: app shell + data + Rive + audio
const V = 'bc-v45';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'story.js', 'lib/rive.js', 'lib/rive.wasm', 'cast.js', 'data/cash.json', 'data/tourney.json', 'icon.svg', 'fonts/caveat-latin-700-normal.woff2', 'fonts/space-grotesk-latin-500-normal.woff2', 'fonts/space-grotesk-latin-700-normal.woff2', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)).catch(() => {}); return r; }).catch(() => caches.match(e.request))));
