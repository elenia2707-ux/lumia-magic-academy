const CACHE_NAME = 'lumia-academy-v15.6.1-static';
const MEDIA_CACHE_NAME = 'lumia-academy-v15.6.1-media';
const MAX_MEDIA_CACHE_ENTRIES = 260;
const CORE_URLS = ['./', './index.html', './manifest.webmanifest'/*__LUMIA_PRECACHE_URLS__*/];

async function trimMediaCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_MEDIA_CACHE_ENTRIES) return;
  const staleKeys = keys.slice(0, keys.length - MAX_MEDIA_CACHE_ENTRIES);
  await Promise.all(staleKeys.map((key) => cache.delete(key)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_URLS))
      .catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== MEDIA_CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Stale-While-Revalidate for same-origin GET requests
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes('/assets/') && url.pathname.endsWith('.webp')) {
    event.respondWith(
      caches.open(MEDIA_CACHE_NAME).then(async (mediaCache) => {
        const cached =
          (await mediaCache.match(req)) ||
          (await caches.open(CACHE_NAME).then((staticCache) => staticCache.match(req)));

        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              mediaCache
                .put(req, res.clone())
                .then(() => trimMediaCache(mediaCache))
                .catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    )
  );
});
