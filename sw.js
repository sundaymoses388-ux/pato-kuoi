/* ==========================================================================
   Pato Kuoi Madia — service worker
   Keeps the shell and recently viewed stories available offline.
   Bump CACHE when you change the site's core files.
   ========================================================================== */
var CACHE = "pato-v1";
var SHELL = [
  "./",
  "index.html",
  "category.html",
  "article.html",
  "about.html",
  "contact.html",
  "css/style.css",
  "js/data.js",
  "js/icons.js",
  "js/store.js",
  "js/app.js",
  "js/home.js",
  "js/category.js",
  "js/article.js",
  "manifest.webmanifest"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(SHELL.map(function (url) { return new Request(url, { cache: "reload" }); }));
    }).catch(function () { /* first visit may be offline */ })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;

  // Pages: network first so new stories appear, cache as a fallback for offline reading.
  if (request.mode === "navigate" || /\.html?$/.test(new URL(request.url).pathname)) {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        return response;
      }).catch(function () {
        return caches.match(request).then(function (hit) {
          return hit || caches.match("index.html");
        });
      })
    );
    return;
  }

  // Assets: cache first, refresh in the background.
  event.respondWith(
    caches.match(request).then(function (hit) {
      var network = fetch(request).then(function (response) {
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
