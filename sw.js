/* Minimal service worker — enables «Установить приложение» / Add to Home Screen on many browsers */
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = event.notification && event.notification.data ? event.notification.data.url : '';
  const targetUrl = (typeof rawUrl === 'string' && /^\/[a-zA-Z0-9_.\-/?=&%]+$/.test(rawUrl))
    ? rawUrl
    : '/barber.html';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
