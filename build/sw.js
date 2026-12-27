// CACHE and ASSETS are supplied by the release build. Keep the previous
// worker active until its last window closes, including during a live run.
const urls = new Set(
  ASSETS.map((path) => new URL(path, self.registration.scope).href),
);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(PREFIX) && k !== CACHE)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    /\/(leaderboard|submit)(\/|$)/.test(url.pathname)
  )
    return;
  if (request.mode === "navigate") url.search = "";
  if (url.href === self.registration.scope) url.pathname += "index.html";
  if (!urls.has(url.href)) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(url.href))
      .catch(() => undefined)
      .then((hit) => hit || fetch(request)),
  );
});
