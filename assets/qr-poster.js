/* ── BarberMap QR Poster (A5 Mirror Card) & Instagram Stories (9:16) Generator ── */
(function () {
    'use strict';

    function loadImg(src) {
        return new Promise(function (resolve) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = function () { resolve(img); };
            img.onerror = function () { resolve(null); };
            img.src = src;
        });
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function wrapLines(ctx, text, maxWidth, maxLines) {
        const words = String(text || '').trim().split(/\s+/).filter(Boolean);
        if (!words.length) return [];
        const lines = [];
        let cur = words[0];
        for (let i = 1; i < words.length; i++) {
            const next = cur + ' ' + words[i];
            if (ctx.measureText(next).width <= maxWidth) {
                cur = next;
            } else {
                lines.push(cur);
                cur = words[i];
                if (lines.length >= maxLines - 1) break;
            }
        }
        lines.push(cur);
        return lines.slice(0, maxLines);
    }

    function canvasHasDarkPixels(c) {
        try {
            if (!c || !c.width || !c.height) return false;
            const ctx = c.getContext('2d');
            if (!ctx) return false;
            const data = ctx.getImageData(0, 0, c.width, c.height).data;
            const step = Math.max(4, Math.floor(data.length / 4000) * 4);
            for (let i = 0; i < data.length; i += step) {
                if (data[i + 3] > 200 && (data[i] < 120 || data[i + 1] < 120 || data[i + 2] < 120)) {
                    return true;
                }
            }
        } catch (_) {}
        return false;
    }

    async function getQrSourceAsync(selector) {
        const root = typeof selector === 'string' ? document.querySelector(selector) : selector;
        if (!root) return null;
        if (root.tagName === 'CANVAS') {
            return canvasHasDarkPixels(root) ? root : null;
        }
        const c = root.querySelector('canvas');
        if (c && canvasHasDarkPixels(c)) return c;
        const img = root.querySelector('img');
        if (img && img.src) {
            if (img.complete && img.naturalWidth > 0) return img;
            const loaded = await loadImg(img.src);
            if (loaded && loaded.naturalWidth > 0) return loaded;
        }
        return null;
    }

    async function renderPosterCanvas(opts) {
        const isStory = opts.mode === 'story';
        const W = isStory ? 1080 : 1240;
        const H = isStory ? 1920 : 1754;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 1. iOS Dark Gray Backdrop (#1c1c1e) + subtle blue/cyan ambient glows
        ctx.fillStyle = '#1c1c1e';
        ctx.fillRect(0, 0, W, H);

        const g1 = ctx.createRadialGradient(W * 0.2, H * 0.08, 40, W * 0.2, H * 0.08, W * 0.85);
        g1.addColorStop(0, 'rgba(37, 99, 235, 0.26)');
        g1.addColorStop(1, 'rgba(28, 28, 30, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, W, H);

        const g2 = ctx.createRadialGradient(W * 0.85, H * 0.88, 30, W * 0.85, H * 0.88, W * 0.75);
        g2.addColorStop(0, 'rgba(14, 165, 233, 0.16)');
        g2.addColorStop(1, 'rgba(28, 28, 30, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, W, H);

        // 2. Top Brand Pill (respects Instagram Stories top safe area)
        const topY = isStory ? 190 : 108;
        const logoImg = await loadImg('assets/brand-logo.png');

        ctx.save();
        const pillW = 340;
        const pillH = 76;
        const pillX = (W - pillW) / 2;
        roundRectPath(ctx, pillX, topY, pillW, pillH, 38);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.stroke();

        if (logoImg) {
            ctx.drawImage(logoImg, pillX + 26, topY + 13, 50, 50);
        }
        ctx.font = '800 34px "Plus Jakarta Sans", Inter, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        const tx = logoImg ? pillX + 90 : pillX + 66;
        ctx.fillText('Barber', tx, topY + pillH / 2 + 1);
        const bw = ctx.measureText('Barber').width;
        ctx.fillStyle = '#60a5fa';
        ctx.fillText('Map', tx + bw, topY + pillH / 2 + 1);
        ctx.restore();

        // 3. Headline above white Liquid Glass Card
        const titleTop = topY + pillH + (isStory ? 84 : 62);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#ffffff';
        ctx.font = isStory
            ? '800 58px "Plus Jakarta Sans", Inter, -apple-system, sans-serif'
            : '800 54px "Plus Jakarta Sans", Inter, -apple-system, sans-serif';
        ctx.fillText('Онлайн-запись 24/7', W / 2, titleTop);

        ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
        ctx.font = '600 30px Inter, -apple-system, sans-serif';
        ctx.fillText('Наведите камеру — выберите время за 30 секунд', W / 2, titleTop + 48);

        // 4. Center White Liquid Glass Card
        const cardW = isStory ? 880 : 940;
        const cardH = isStory ? 1120 : 1060;
        const cardX = (W - cardW) / 2;
        const cardY = titleTop + (isStory ? 96 : 84);

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
        ctx.shadowBlur = 64;
        ctx.shadowOffsetY = 26;
        roundRectPath(ctx, cardX, cardY, cardW, cardH, 56);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        // Salon / Master Name
        const nameText = String(opts.title || 'BarberMap').trim();
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.font = '800 46px "Plus Jakarta Sans", Inter, -apple-system, sans-serif';
        const nameLines = wrapLines(ctx, nameText, cardW - 100, 2);
        let cursorY = cardY + 96;
        nameLines.forEach(function (line) {
            ctx.fillText(line, W / 2, cursorY);
            cursorY += 54;
        });

        const subText = String(opts.subtitle || '').trim();
        if (subText) {
            ctx.fillStyle = '#64748b';
            ctx.font = '600 26px Inter, -apple-system, sans-serif';
            const subLines = wrapLines(ctx, subText, cardW - 120, 1);
            if (subLines[0]) {
                ctx.fillText(subLines[0], W / 2, cursorY + 4);
                cursorY += 42;
            }
        }

        // Crisp QR Box
        const qrSize = isStory ? 600 : 580;
        const qrPad = 28;
        const qrBoxX = (W - (qrSize + qrPad * 2)) / 2;
        const qrBoxY = Math.max(cursorY + 26, cardY + 210);

        roundRectPath(ctx, qrBoxX, qrBoxY, qrSize + qrPad * 2, qrSize + qrPad * 2, 34);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        const qrSrc = opts.qrSource || await getQrSourceAsync(opts.qrSelector);
        if (qrSrc) {
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(qrSrc, qrBoxX + qrPad, qrBoxY + qrPad, qrSize, qrSize);
            ctx.restore();
        }

        // Blue CTA Pill inside card
        const ctaY = qrBoxY + qrSize + qrPad * 2 + 44;
        const ctaW = cardW - 140;
        const ctaH = 74;
        const ctaX = (W - ctaW) / 2;
        roundRectPath(ctx, ctaX, ctaY, ctaW, ctaH, 37);
        const btnGrad = ctx.createLinearGradient(0, ctaY, 0, ctaY + ctaH);
        btnGrad.addColorStop(0, '#3b82f6');
        btnGrad.addColorStop(1, '#2563eb');
        ctx.fillStyle = btnGrad;
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 28px Inter, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Сканируйте QR · Запись без звонков', W / 2, ctaY + ctaH / 2 + 1);

        // 5. Footer short link
        const cleanUrl = String(opts.url || 'barbermap-com.pages.dev')
            .replace(/^https?:\/\//i, '')
            .replace(/\/$/, '');
        ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
        ctx.font = '600 25px Inter, -apple-system, sans-serif';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(cleanUrl.length > 52 ? cleanUrl.slice(0, 52) + '…' : cleanUrl, W / 2, cardY + cardH + (isStory ? 96 : 74));

        return canvas;
    }

    async function downloadPoster(opts) {
        const cfg = opts || {};
        let qrSrc = await getQrSourceAsync(cfg.qrSelector);
        if (!qrSrc && typeof cfg.ensureQr === 'function') {
            try { cfg.ensureQr(); } catch (_) {}
            await new Promise(function (r) { setTimeout(r, 120); });
            qrSrc = await getQrSourceAsync(cfg.qrSelector);
        }
        if (!qrSrc) {
            alert('QR-код ещё не готов. Подождите секунду и попробуйте снова.');
            return false;
        }
        const canvas = await renderPosterCanvas(Object.assign({}, cfg, { qrSource: qrSrc }));
        const safeName = String((opts && opts.title) || 'barbermap')
            .toLowerCase()
            .replace(/[^a-z0-9а-яё_-]+/gi, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 32) || 'barbermap';
        const suffix = opts && opts.mode === 'story' ? 'story' : 'poster';
        const fileName = `BarberMap_${suffix}_${safeName}.png`;

        return new Promise(function (resolve) {
            canvas.toBlob(function (blob) {
                if (!blob) { resolve(false); return; }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
                resolve(true);
            }, 'image/png');
        });
    }

    window.BarberQRPoster = {
        download: downloadPoster,
        downloadSolo: function (mode) {
            const nameEl = document.getElementById('solo-name-input') || document.getElementById('solo-barber-name');
            const addrEl = document.getElementById('solo-address-input') || document.getElementById('solo-city-input');
            const linkEl = document.getElementById('solo-direct-link');
            const title = (nameEl && (nameEl.value || nameEl.textContent) || 'Мой профиль').trim();
            const subtitle = (addrEl && (addrEl.value || addrEl.textContent) || 'Личная запись к мастеру').trim();
            const url = (linkEl && linkEl.value) || window.location.origin;
            return downloadPoster({
                mode: mode || 'poster',
                qrSelector: '#solo-qr-container',
                ensureQr: function () { if (typeof window.renderSoloQRCode === 'function') window.renderSoloQRCode(); },
                title: title,
                subtitle: subtitle,
                url: url
            });
        },
        downloadAdmin: function (mode) {
            const nameEl = document.getElementById('set_shop_name');
            const addrEl = document.getElementById('set_address');
            const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : '';
            const title = (nameEl && nameEl.value) || (document.getElementById('header-shop-name')?.textContent || 'Мой барбершоп').replace(/^—\s*|\s*\(ID:.*\)$/g, '').trim();
            const subtitle = (addrEl && addrEl.value) || 'Онлайн-запись в барбершоп';
            const url = tid ? (window.location.origin + '/?id=' + encodeURIComponent(tid)) : window.location.origin;
            return downloadPoster({
                mode: mode || 'poster',
                qrSelector: '#qr-canvas',
                ensureQr: function () { if (typeof window.generateQR === 'function') window.generateQR(); },
                title: title,
                subtitle: subtitle,
                url: url
            });
        }
    };
})();
