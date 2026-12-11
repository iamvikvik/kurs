var V = 'exchange-v2-2-font';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;   /* курсы валют всегда идут напрямую */
  e.respondWith(fetch(req).then(function (r) {
    var copy = r.clone();
    caches.open(V).then(function (c) { c.put(req, copy); });
    return r;
  }).catch(function () { return caches.match(req).then(function (h) { return h || caches.match('index.html'); }); }));
});
