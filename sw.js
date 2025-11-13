const CACHE_NAME = 'cocteles-cache-v2';

const urlsToCache = [
  '/',
  '/index.html',
  '/main.js',
  '/css/bootstrap.min.css',
  '/css/bootstrap-icons.css',
  '/js/bootstrap.bundle.min.js',
  '/images/no-image.svg'
];

self.addEventListener('install', event => {
  console.log('Service Worker: Instalando...');

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        for (const file of urlsToCache) {
          try {
            await cache.add(file);
            console.log('Cacheado:', file);
          } catch (err) {
            console.warn('No se pudo cachear:', file, err);
          }
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  console.log('Service Worker: Activando...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🧹 Eliminando caché vieja:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.origin.includes('thecocktaildb.com')) {
    event.respondWith(
      fetch(request)
        .then(networkResponse => {
          return networkResponse;
        })
        .catch(() => {
          const offlineMock = {
            error: 'offline',
            drinks: [
              {
                strDrink: "Modo Offline Activo",
                strDrinkThumb: "/images/no-image.svg",
                strCategory: "Sin conexión",
                strAlcoholic: "Desconocido",
                strGlass: "N/A",
                strInstructions: null
              }
            ]
          };
          return new Response(JSON.stringify(offlineMock), {
            headers: { 'Content-Type': 'application/json' },
            status: 200
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request)
      .then(cachedResponse => {
        if (cachedResponse) {
          console.log('Sirviendo desde caché:', request.url);
          return cachedResponse;
        }

        return fetch(request).catch(() => {
          console.warn('Recurso no disponible offline:', request.url);
          return new Response('Offline - Recurso no disponible', {
            status: 503,
            statusText: 'Service Unavailable'
          });
        });
      })
  );
});

self.addEventListener('message', event => {
  if (event.data.action === 'skipWaiting') self.skipWaiting();

  if (event.data.action === 'clearCache') {
    event.waitUntil(
      caches.keys().then(cacheNames =>
        Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)))
      )
    );
  }
});
