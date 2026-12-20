/* AMK Land Field Report — offline service worker */
const CACHE_NAME = "amk-land-report-pwa-v12";
const PRECACHE_ASSETS = [
  "./", "./index.html", "./styles.css", "./app.js", "./manifest.json",
  "./vendor/jspdf.umd.min.js", "./vendor/html-to-image.min.js",
  "./vendor/fonts/noto-sans-bengali-bengali-400-normal.woff2",
  "./vendor/fonts/noto-sans-bengali-bengali-700-normal.woff2",
  "./vendor/fonts/noto-sans-bengali-latin-400-normal.woff2",
  "./vendor/fonts/noto-sans-bengali-latin-700-normal.woff2",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const immutable = url.pathname.includes("/vendor/") || url.pathname.includes("/icons/");
  if (immutable) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); return res;
    })));
    return;
  }
  // network first, cache fallback
  e.respondWith(fetch(req).then((res) => {
    const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("./index.html"))));
});
