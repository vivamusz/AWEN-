const CACHE = 'awen-v1';
const PRECACHE = [
  './',
  './index.html',
  './awen-catalog.json',
  './awen-curation.json',
  './awen-discovery.css',
  './awen-my-playlists.css',
  './mobile-awen.css',
  './awen-player-enhance.css',
  './awen-player-enhance.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok && (e.request.url.includes('awen-') || e.request.url.endsWith('.js') || e.request.url.endsWith('.css'))) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
