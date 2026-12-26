const CACHE = "thornbird-sa-gaming-radar-v2";
const SCOPE = "/sa-gaming-radar/";
const SHELL = [
  "/sa-gaming-radar/",
  "/sa-gaming-radar/index.html",
  "/sa-gaming-radar/manifest.webmanifest",
  "/sa-gaming-radar/icon-192.png",
  "/sa-gaming-radar/icon-512.png",
  "/sa-gaming-radar/apple-touch-icon.png",
  "/sa-gaming-radar/favicon-32.png",
  "/sa-gaming-radar/sw.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key.startsWith("thornbird-sa-gaming-radar-")).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE) && url.pathname !== "/sa-gaming-radar") return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetched = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || caches.match("/sa-gaming-radar/") || caches.match("/sa-gaming-radar/index.html"));

      if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
        return fetched;
      }
      return cached || fetched;
    })
  );
});
