/* Service Worker — PWA install + real Web Push notifications when app/screen is closed */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    try {
      payload = { body: event.data ? event.data.text() : '' };
    } catch (__) {}
  }

  const notif = payload.notification || payload;
  const title = notif.title || '✂️ Новая запись в барбершоп!';
  const body = notif.body || 'Проверьте панель управления';
  const data = Object.assign({}, payload.data || {}, {
    url: notif.url || (payload.data && payload.data.url) || '/admin.html'
  });

  const options = {
    body,
    icon: notif.icon || '/assets/pwa-icon-192.png',
    badge: notif.badge || '/assets/pwa-icon-192.png',
    tag: notif.tag || 'barbermap-booking',
    renotify: true,
    requireInteraction: notif.requireInteraction !== false,
    vibrate: [220, 100, 220],
    data
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const rawUrl = data.url || '';
  const targetUrl = (typeof rawUrl === 'string' && /^\/[a-zA-Z0-9_.\-/?=&%]+$/.test(rawUrl))
    ? rawUrl
    : '/admin.html';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const targetPath = targetUrl.split('?')[0];
      for (const client of clientList) {
        if (client.url && client.url.includes(targetPath) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
