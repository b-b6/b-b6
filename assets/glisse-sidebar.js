/* ── Glisse Liquid Glass Sidebar Controller (Admin) ── */
(function () {
    'use strict';

    const TAB_TITLES = {
        bookings: 'Записи',
        clients: 'Клиенты',
        stats: 'Статистика',
        masters: 'Мастера',
        services: 'Услуги',
        products: 'Склад',
        reviews: 'Отзывы',
        coworking: 'Коворкинг',
        settings: 'Настройки'
    };

    function getShell() {
        return document.getElementById('glisse-admin-shell');
    }

    window.toggleGlisseSidebar = function (forceOpen) {
        const shell = getShell();
        if (!shell) return;
        const isMobile = window.innerWidth <= 900;
        const backdrop = document.getElementById('glisse-sb-backdrop');
        if (isMobile) {
            const next = typeof forceOpen === 'boolean' ? forceOpen : !shell.classList.contains('mobile-sidebar-open');
            shell.classList.toggle('mobile-sidebar-open', next);
            if (backdrop) backdrop.classList.toggle('open', next);
        } else {
            const collapse = typeof forceOpen === 'boolean' ? !forceOpen : !shell.classList.contains('sidebar-collapsed');
            shell.classList.toggle('sidebar-collapsed', collapse);
        }
    };

    window.filterGlisseSidebar = function (query) {
        const q = String(query || '').trim().toLowerCase();
        const groups = document.querySelectorAll('#glisse-admin-sidebar .glisse-sb-group');
        groups.forEach(function (grp) {
            let visibleCount = 0;
            grp.querySelectorAll('.glisse-sb-item').forEach(function (btn) {
                const txt = (btn.textContent || '').toLowerCase();
                const match = !q || txt.includes(q);
                btn.style.display = match ? 'flex' : 'none';
                if (match) visibleCount++;
            });
            grp.style.display = visibleCount > 0 ? 'flex' : 'none';
        });
    };

    window.syncGlisseSidebarActive = function (tabName) {
        document.querySelectorAll('#glisse-admin-sidebar .glisse-sb-item').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-sb-tab') === tabName);
        });
        const titleEl = document.getElementById('glisse-toolbar-title');
        if (titleEl && TAB_TITLES[tabName]) {
            titleEl.textContent = TAB_TITLES[tabName];
        }
        if (window.innerWidth <= 900) {
            window.toggleGlisseSidebar(false);
        }
    };

    function syncShopMeta() {
        const src = document.getElementById('header-shop-name');
        const dst = document.getElementById('glisse-sb-shop-name');
        const av = document.getElementById('glisse-sb-avatar');
        if (!src || !dst) return;
        const name = (src.textContent || '').trim() || 'Мой салон';
        dst.textContent = name;
        if (av) av.textContent = name.charAt(0).toUpperCase() || 'B';
    }

    document.addEventListener('DOMContentLoaded', function () {
        const src = document.getElementById('header-shop-name');
        if (src) {
            syncShopMeta();
            new MutationObserver(syncShopMeta).observe(src, { childList: true, characterData: true, subtree: true });
        }
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && window.innerWidth <= 900) {
                window.toggleGlisseSidebar(false);
            }
        });
    });
})();
