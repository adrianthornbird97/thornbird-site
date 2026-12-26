const CACHE = "thornbird-wc-export-radar-v1";
const SCOPE = "/wc-export-radar/";
const SHELL = [
  "/wc-export-radar/",
  "/wc-export-radar/index.html",
  "/wc-export-radar/manifest.webmanifest",
  "/wc-export-radar/icon-192.png",
  "/wc-export-radar/icon-512.png",
  "/wc-export-radar/apple-touch-icon.png",
  "/wc-export-radar/favicon-32.png",
  "/wc-export-radar/sw.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key.startsWith("thornbird-wc-export-radar-")).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE) && url.pathname !== "/wc-export-radar") return;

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
        .catch(() => cached || caches.match("/wc-export-radar/") || caches.match("/wc-export-radar/index.html"));

      if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
        return fetched;
      }
      return cached || fetched;
    })
  );
});
