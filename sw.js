const CACHE_NAME = 'anwar-maraghina-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './reminders.bundle.js',
  './reminder-ui.js'
];
const EXTERNAL_CACHE_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'upload.wikimedia.org',
  'www.islamiclandmarks.com'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isAllowedExternal = EXTERNAL_CACHE_HOSTS.some(h => url.hostname === h || url.hostname.endsWith('.' + h));
  if (!isSameOrigin && !isAllowedExternal) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(event.request).then(cached => {
        const fetchPromise = fetch(event.request).then(networkRes => {
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            cache.put(event.request, networkRes.clone()).catch(() => {});
          }
          return networkRes;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    )
  );
});
