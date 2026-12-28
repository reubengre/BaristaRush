const PREFIX="barista:"+self.registration.scope+":";
 const CACHE=PREFIX+"6e5b5c4bf4126d78dcb0";
 const ASSETS=["./assets/atlas-X3yZVKFf.png","./assets/bosses-BpwhsVR7.png","./assets/docks-DjNKMovG.png","./assets/index-DramCs2O.js","./assets/index-a09S6k74.css","./assets/maps-B8c1BH7O.png","./assets/market-Cn9h9HzT.png","./assets/roastery-QQLMPaX1.png","./assets/spire-CClHZyjF.png","./assets/street-CHJUvYO4.png","./assets/three-core-PUkaWqoN.js","./assets/three-webgl-C_tz2Sid.js","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"];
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
