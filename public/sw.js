self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Network-first strategy: try network, fall back to cache if offline
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request)),
  );
});
