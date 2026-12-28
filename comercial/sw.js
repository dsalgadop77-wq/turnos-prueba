// Service worker de Partida (OPCIONAL: solo para cuando la aplicación se aloje en una dirección HTTPS).
// No se usa al abrir dist/partida.html con doble clic (file://), donde un service worker no existe.
// Estrategia: precachear el HTML y los iconos al instalar; después, «caché primero» y, si no está, la red.
// Nunca toca los datos del usuario (viven en el almacén local del navegador) ni hace peticiones a otros dominios.
const VERSION = 'partida-pwa-comercial-v10'; // súbela a mano cada vez que se publique un partida.html nuevo
// Solo se borran las cachés de esta misma edición (base y comercial comparten origen y no deben vaciarse entre sí).
const PREFIJO = VERSION.replace(/\d+$/, '');
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icons/icono-192.png', './icons/icono-512.png', './icons/icono-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k.startsWith(PREFIJO)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // solo lo propio
  // La página (HTML) va primero a la red: así una versión nueva llega en cuanto hay conexión; sin red, la copia guardada.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put('./index.html', copia)); }
      return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); }
    return r;
  }).catch(() => (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
