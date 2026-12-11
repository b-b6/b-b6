/* Firebase Cloud Messaging Service Worker for Multi-Tenant Barber SaaS */
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

self.addEventListener('push', function (event) {
    let payload = {};
    try {
        payload = event.data ? event.data.json() : {};
    } catch (e) {
        payload = {
            notification: {
                title: '✂️ Новая запись!',
                body: event.data ? event.data.text() : 'Проверьте панель управления'
            }
        };
    }

    const title = (payload.notification && payload.notification.title) || '✂️ Новая запись в барбершоп!';
    const options = {
        body: (payload.notification && payload.notification.body) || 'Новая бронь клиента',
        icon: 'assets/pwa-icon-192.png',
        badge: 'assets/pwa-icon-192.png',
        vibrate: [200, 100, 200],
        data: payload.data || {}
    };

    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    const data = (event.notification && event.notification.data) || {};
    const tenantId = data.tenantId || 'default';
    const role = String(data.role || '').toLowerCase();
    const explicitUrl = typeof data.url === 'string' && /^\/[a-zA-Z0-9_.\-/?=&%]+$/.test(data.url) ? data.url : '';
    const defaultPage = role === 'master' ? '/barber.html' : '/admin.html';
    const targetUrl = explicitUrl || `${defaultPage}?id=${encodeURIComponent(tenantId)}`;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
            const targetPath = targetUrl.split('?')[0];
            for (const client of windowClients) {
                if (client.url && client.url.includes(targetPath) && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) return clients.openWindow(targetUrl);
        })
    );
});
