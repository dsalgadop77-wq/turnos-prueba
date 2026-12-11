// Registra el service worker solo si hay HTTPS (o localhost). Fichero aparte porque la CSP no admite scripts en línea sin hash.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => { /* sin service worker la app sigue funcionando igual */ }); });
}
