const CACHE = "thornbird-sa-trust-radar-v2";
const SCOPE = "/sa-trust-radar/";
const SHELL = [
  "/sa-trust-radar/",
  "/sa-trust-radar/index.html",
  "/sa-trust-radar/manifest.webmanifest",
  "/sa-trust-radar/icon-192.png",
  "/sa-trust-radar/icon-512.png",
  "/sa-trust-radar/apple-touch-icon.png",
  "/sa-trust-radar/favicon-32.png",
  "/sa-trust-radar/sw.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key.startsWith("thornbird-sa-trust-radar-")).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE) && url.pathname !== "/sa-trust-radar") return;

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
        .catch(() => cached || caches.match("/sa-trust-radar/") || caches.match("/sa-trust-radar/index.html"));

      if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
        return fetched;
      }
      return cached || fetched;
    })
  );
});
