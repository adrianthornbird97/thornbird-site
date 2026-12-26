const CACHE = "thornbird-sa-health-radar-v1";
const SCOPE = "/sa-health-radar/";
const SHELL = [
  "/sa-health-radar/",
  "/sa-health-radar/index.html",
  "/sa-health-radar/manifest.webmanifest",
  "/sa-health-radar/icon-192.png",
  "/sa-health-radar/icon-512.png",
  "/sa-health-radar/apple-touch-icon.png",
  "/sa-health-radar/favicon-32.png",
  "/sa-health-radar/sw.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key.startsWith("thornbird-sa-health-radar-")).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE) && url.pathname !== "/sa-health-radar") return;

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
        .catch(() => cached || caches.match("/sa-health-radar/") || caches.match("/sa-health-radar/index.html"));

      if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
        return fetched;
      }
      return cached || fetched;
    })
  );
});
