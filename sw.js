/*
 * sw.js — Permite instalar la app y usarla sin internet.
 * Cuando cambies cualquier archivo, sube la VERSION para que los
 * celulares descarguen la versión nueva.
 */
var VERSION = 'cruz-presupuesto-v19';
var ARCHIVOS = [
  './',
  'index.html',
  'css/styles.css',
  'js/calc.js',
  'js/catalogo.js',
  'js/store.js',
  'js/app.js',
  'js/anibal-marca.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'fonts/barlow-400.woff2',
  'fonts/barlow-500.woff2',
  'fonts/barlow-600.woff2',
  'fonts/barlow-condensed-600.woff2',
  'fonts/barlow-condensed-700.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Primero responde desde la caché (rápido y sin internet) y actualiza por detrás.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(VERSION).then(function (cache) {
      return cache.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(function (guardado) {
        var red = fetch(e.request).then(function (resp) {
          if (resp && (resp.ok || resp.type === 'opaque')) cache.put(e.request, resp.clone());
          return resp;
        }).catch(function () { return guardado; });
        return guardado || red;
      });
    })
  );
});
