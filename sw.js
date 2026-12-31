/* Service Worker — PWA install + real Web Push notifications when app/screen is closed */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Minimal pass-through fetch handler for broad Android/Chrome/Samsung Internet PWA installability
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(event.request));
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
    url: notif.url || (payload.data && payload.data.url) || '/admin'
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
    : '/admin';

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
