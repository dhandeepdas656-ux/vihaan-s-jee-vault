const CACHE = "jee-vault-shell-v10";
const BASE_PATH = new URL(self.registration.scope).pathname;
const BASE = BASE_PATH.endsWith("/") ? BASE_PATH : BASE_PATH + "/";
const SHELL = [BASE, `${BASE}index.html`, `${BASE}manifest.webmanifest`];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin === "https://anibg.com" && url.pathname.startsWith("/i/s/")) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match(event.request);
      if (cached) {
        event.waitUntil(fetch(event.request).then(response => {
          if (response.ok || response.type === "opaque") return cache.put(event.request, response.clone());
        }).catch(() => {}));
        return cached;
      }
      const response = await fetch(event.request);
      if (response.ok || response.type === "opaque") await cache.put(event.request, response.clone());
      return response;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Always check the network for page navigations so GitHub Pages deployments
  // are not hidden behind an old cached app shell. Keep the last good shell
  // available for offline launches.
  if (event.request.mode === "navigate" || url.pathname === `${BASE}index.html`) {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE).then(cache => {
            cache.put(BASE, copy.clone());
            cache.put(`${BASE}index.html`, copy);
          });
        }
        return response;
      }).catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match(event.request)) || (await cache.match(BASE)) || (await cache.match(`${BASE}index.html`)) || Response.error();
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
