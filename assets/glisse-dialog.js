/* ── Glisse iOS 26/27 Liquid Glass Dialog Controller ── */
(function () {
    'use strict';

    let backdrop = null;
    let titleEl = null;
    let descEl = null;
    let cancelBtn = null;
    let confirmBtn = null;
    let activeResolve = null;

    function ensureDom() {
        if (backdrop) return;
        backdrop = document.createElement('div');
        backdrop.className = 'glisse-dialog-backdrop';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        backdrop.setAttribute('aria-labelledby', 'glisse-dialog-title');

        const card = document.createElement('div');
        card.className = 'glisse-dialog-card';

        titleEl = document.createElement('h3');
        titleEl.id = 'glisse-dialog-title';
        titleEl.className = 'glisse-dialog-title';

        descEl = document.createElement('p');
        descEl.className = 'glisse-dialog-desc';

        const actions = document.createElement('div');
        actions.className = 'glisse-dialog-actions';

        cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'glisse-btn';

        confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'glisse-btn glisse-btn-destructive';

        actions.appendChild(cancelBtn);
        actions.appendChild(confirmBtn);
        card.appendChild(titleEl);
        card.appendChild(descEl);
        card.appendChild(actions);
        backdrop.appendChild(card);
        document.body.appendChild(backdrop);

        backdrop.addEventListener('click', function (e) {
            if (e.target === backdrop) close(false);
        });
        cancelBtn.addEventListener('click', function () { close(false); });
        confirmBtn.addEventListener('click', function () { close(true); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) {
                close(false);
            }
        });
    }

    function close(result) {
        if (!backdrop) return;
        backdrop.classList.remove('open');
        const resolve = activeResolve;
        activeResolve = null;
        if (typeof resolve === 'function') resolve(!!result);
    }

    function confirmDialog(opts) {
        ensureDom();
        if (typeof activeResolve === 'function') {
            activeResolve(false);
            activeResolve = null;
        }
        const o = opts || {};
        titleEl.textContent = o.title || 'Подтвердите действие';
        if (o.description) {
            descEl.textContent = o.description;
            descEl.style.display = 'block';
        } else {
            descEl.textContent = '';
            descEl.style.display = 'none';
        }
        cancelBtn.textContent = o.cancelText || 'Отмена';
        confirmBtn.textContent = o.confirmText || 'Удалить';
        const isDestructive = o.destructive !== false;
        confirmBtn.className = 'glisse-btn ' + (isDestructive ? 'glisse-btn-destructive' : 'glisse-btn-primary');

        return new Promise(function (resolve) {
            activeResolve = resolve;
            requestAnimationFrame(function () {
                backdrop.classList.add('open');
                cancelBtn.focus();
            });
        });
    }

    window.GlisseDialog = {
        confirm: confirmDialog,
        close: close
    };

    window.showCustomConfirm = function (message, callback, opts) {
        const msg = String(message || 'Вы уверены?');
        const isLogout = /выйти/i.test(msg);
        const title = (opts && opts.title) || (isLogout ? 'Выйти из аккаунта?' : 'Подтвердите действие');
        const confirmText = (opts && opts.confirmText) || (isLogout ? 'Выйти' : 'Удалить');
        confirmDialog({
            title: title,
            description: msg,
            confirmText: confirmText,
            cancelText: (opts && opts.cancelText) || 'Отмена',
            destructive: opts && typeof opts.destructive === 'boolean' ? opts.destructive : true
        }).then(function (ok) {
            if (ok && typeof callback === 'function') callback();
        });
    };
})();
