const CACHE = "thornbird-cpt-str-rates-v1";
const SCOPE = "/cpt-str-rates/";
const SHELL = [
  "/cpt-str-rates/",
  "/cpt-str-rates/index.html",
  "/cpt-str-rates/manifest.webmanifest",
  "/cpt-str-rates/icon-192.png",
  "/cpt-str-rates/icon-512.png",
  "/cpt-str-rates/apple-touch-icon.png",
  "/cpt-str-rates/favicon-32.png",
  "/cpt-str-rates/sw.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key.startsWith("thornbird-cpt-str-rates-")).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE) && url.pathname !== "/cpt-str-rates") return;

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
        .catch(() => cached || caches.match("/cpt-str-rates/") || caches.match("/cpt-str-rates/index.html"));

      if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
        return fetched;
      }
      return cached || fetched;
    })
  );
});
