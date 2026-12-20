const CACHE = 'konic-static-v1.4.13';
const STATIC_FILES = [
  './', 'index.html', '404.html', 'styles.css', 'app.js', 'logic.mjs',
  'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png',
  'robots.txt', 'sitemap.xml', 'llms.txt', 'humans.txt',
  '.well-known/security.txt', 'images/og-cover.jpg',
  'images/salon.webp', 'images/salon-480.webp', 'images/salon-800.webp',
  'images/welcome.webp', 'images/welcome-480.webp', 'images/welcome-800.webp',
  'images/reception.webp', 'images/reception-480.webp', 'images/reception-800.webp',
  'images/lounge.webp', 'images/lounge-480.webp', 'images/lounge-800.webp',
  'images/wash.webp', 'images/wash-480.webp', 'images/wash-800.webp',
  'images/products.webp', 'images/products-480.webp', 'images/products-800.webp',
  'images/service-haircut.webp', 'images/service-haircut-480.webp', 'images/service-haircut-800.webp',
  'images/service-beard.webp', 'images/service-beard-480.webp', 'images/service-beard-800.webp',
  'images/service-facial.webp', 'images/service-facial-480.webp', 'images/service-facial-800.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(STATIC_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('index.html', copy));
          return response;
        })
        .catch(() => caches.match('index.html', { ignoreSearch: true }))
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
