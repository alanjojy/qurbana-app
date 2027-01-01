const CACHE_NAME = 'syro-malabar-qurbana-v1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './data/order_raza.json',
  './data/qudashe.json',
  './data/propria.json',
  './data/readings_2027_2028.json',
  './data/music_meta.json'
  // Add './icons/icon-192.png' and './icons/icon-512.png' once placed in icons/
  // Add individual './audio/*.mp3' tracks here if you want them cached offline
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});