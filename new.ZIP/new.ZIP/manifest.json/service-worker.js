const CACHE_NAME = "veyron-cache-v1";

const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/dashboard.html",
  "/service.html",
  "/retail.html",
  "/history.html",
  "/inventory.html",
  "/reports.html",
  "/settings.html",
  "/css/style.css",
  "/js/app.js",
  "/js/invoice.js",
  "/js/history.js",
  "/js/dashboard.js",
  "/js/reports.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
});

self.addEventListener("fetch", function (event) {
  event.respondWith(
    caches.match(event.request).then(function (response) {
      return response || fetch(event.request);
    })
  );
});