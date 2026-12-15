/* ── Glisse iOS 26/27 Liquid Glass Floating TabBar Controller ── */
(function () {
    'use strict';

    function ensureIndicator(bar) {
        let ind = bar.querySelector('.glisse-tabbar-indicator');
        if (!ind) {
            ind = document.createElement('span');
            ind.className = 'glisse-tabbar-indicator';
            ind.setAttribute('aria-hidden', 'true');
            bar.insertBefore(ind, bar.firstChild);
        }
        return ind;
    }

    function syncBar(bar) {
        if (!bar) return;
        const ind = ensureIndicator(bar);
        const active = bar.querySelector('.glisse-tabbar-item.active');
        if (!active || bar.offsetParent === null) {
            ind.classList.remove('ready');
            return;
        }
        const left = active.offsetLeft;
        const width = active.offsetWidth;
        if (width <= 0) return;
        ind.style.width = width + 'px';
        ind.style.transform = 'translate3d(' + left + 'px, 0, 0)';
        ind.classList.add('ready');
    }

    function attachBar(bar) {
        if (!bar || bar.dataset.glisseBound === '1') {
            syncBar(bar);
            return;
        }
        bar.dataset.glisseBound = '1';
        ensureIndicator(bar);

        bar.addEventListener('click', function (e) {
            const btn = e.target.closest('.glisse-tabbar-item');
            if (!btn || !bar.contains(btn)) return;
            requestAnimationFrame(function () { syncBar(bar); });
        });

        const mo = new MutationObserver(function () {
            requestAnimationFrame(function () { syncBar(bar); });
        });
        mo.observe(bar, { attributes: true, subtree: true, attributeFilter: ['class'] });

        requestAnimationFrame(function () { syncBar(bar); });
    }

    function initAll() {
        document.querySelectorAll('.glisse-tabbar').forEach(attachBar);
    }

    window.GlisseTabBar = {
        sync: function (target) {
            if (!target) {
                initAll();
                return;
            }
            const el = typeof target === 'string' ? document.querySelector(target) : target;
            if (el) syncBar(el);
        },
        initAll: initAll
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }
    window.addEventListener('resize', function () {
        document.querySelectorAll('.glisse-tabbar').forEach(syncBar);
    });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            document.querySelectorAll('.glisse-tabbar').forEach(syncBar);
        });
    }
})();
