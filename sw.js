
const CACHE_NAME = 'nexora-shell-v3';

const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
  './logo-nexora-dark.svg',
  './logo-nexora-light.svg'
];

const CACHEABLE_PATHS = new Set(
  SHELL_ASSETS.map(asset => new URL(asset, self.location.href).pathname)
);

const APP_SHELL_PATH = new URL('./', self.location.href).pathname;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            (key.startsWith('meu-financeiro-') ||
             key.startsWith('nexora-')) &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (
    url.origin !== self.location.origin ||
    url.search ||
    !CACHEABLE_PATHS.has(url.pathname)
  ) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put(APP_SHELL_PATH, copy))
              .catch(error => console.error('Erro no cache:', error));
          }

          return response;
        })
        .catch(() => caches.match(APP_SHELL_PATH))
    );

    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);

      if (cached) return cached;

      const response = await fetch(request);

      if (response.ok) {
        const copy = response.clone();

        caches.open(CACHE_NAME)
          .then(cache => cache.put(request, copy))
          .catch(error => console.error('Erro no cache:', error));
      }

      return response;
    })()
  );
});
