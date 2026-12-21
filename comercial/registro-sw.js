// Registra el service worker solo si hay HTTPS (o localhost). Fichero aparte porque la CSP no admite scripts en línea sin hash.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  const habiaControl = !!navigator.serviceWorker.controller;
  let recargada = false;
  // Si llega una versión nueva mientras la página está abierta, se recarga una vez para estrenarla (los datos ya están guardados).
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habiaControl && !recargada) { recargada = true; location.reload(); } });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => { /* sin service worker la app sigue funcionando igual */ });
  });
}
