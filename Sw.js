// sw.js for index.html (Lecture App)
const CACHE_NAME = 'lecture-table-cache-v5'; // <-- New version

// Only cache the core, local files on install.
const URLS_TO_CACHE = [
  '/', 
  'index.html' // <-- !!! تم التعديل هنا من bbb.html
];

self.addEventListener('install', (event) => {
  console.log('Service Worker (Lecture): Installing v5...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker (Lecture): Caching App Shell v5...');
        return cache.addAll(URLS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker (Lecture): Activating v5...');
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Delete all old caches (v1, v2, v3, v4)
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Service Worker (Lecture): Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Use a "Cache First" strategy for all requests.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // (1) Found in cache. Return it.
        if (response) {
          return response;
        }

        // (2) Not in cache. Go to network.
        return fetch(event.request)
          .then((networkResponse) => {
            
            // (3) Got from network. Cache it for next time.
            // Only cache valid responses
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseToCache);
                });
            }
            
            return networkResponse;
          })
          .catch(() => {
            // (4) Network failed and not in cache.
            console.warn('Fetch failed, user offline, asset not in cache:', event.request.url);
            return new Response('', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});