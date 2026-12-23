/**
 * BarberMap Cloudflare Pages Functions Worker (_worker.js)
 * Routes: /api/* (configured via _routes.json)
 *
 * Keeps Telegram bot tokens, Eskiz SMS credentials, ntfy topics,
 * and OpenRouter AI keys strictly server-side in Cloudflare KV / Secrets.
 */

const TENANT_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const SUPER_ADMIN_EMAILS = new Set(['neymff007@gmail.com']);
const GOOGLE_JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const ALLOWED_ORIGIN_RE = /^(https:\/\/([a-z0-9-]+\.)?barbermap-com\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/i;
const NOTIFY_RATE_LIMIT = new Map();
const NOTIFY_WINDOW_MS = 60000;
const NOTIFY_MAX_PER_WINDOW = 8;

function checkNotifyRateLimit(ip, tenantId) {
    const now = Date.now();
    const key = `${ip}|${tenantId}`;
    let hits = NOTIFY_RATE_LIMIT.get(key);
    if (!Array.isArray(hits)) hits = [];
    hits = hits.filter(ts => now - ts < NOTIFY_WINDOW_MS);
    if (hits.length >= NOTIFY_MAX_PER_WINDOW) {
        NOTIFY_RATE_LIMIT.set(key, hits);
        return false;
    }
    hits.push(now);
    NOTIFY_RATE_LIMIT.set(key, hits);
    if (NOTIFY_RATE_LIMIT.size > 500) {
        for (const [k, arr] of NOTIFY_RATE_LIMIT.entries()) {
            const fresh = arr.filter(ts => now - ts < NOTIFY_WINDOW_MS);
            if (!fresh.length) NOTIFY_RATE_LIMIT.delete(k);
            else NOTIFY_RATE_LIMIT.set(k, fresh);
        }
    }
    return true;
}

function getCorsHeaders(request) {
    const origin = request.headers.get('Origin') || '';
    const allowOrigin = (!origin || ALLOWED_ORIGIN_RE.test(origin)) ? (origin || '*') : 'https://barbermap-com.pages.dev';
    return {
        'Access-Control-Allow-Origin': allowOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Vary': 'Origin'
    };
}

function jsonResponse(request, data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...getCorsHeaders(request)
        }
    });
}

function base64UrlToUint8Array(str) {
    const pad = '='.repeat((4 - (str.length % 4)) % 4);
    const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(b64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
}

function decodeJwtPart(str) {
    const bytes = base64UrlToUint8Array(str);
    return JSON.parse(new TextDecoder().decode(bytes));
}

async function fetchGoogleJwks() {
    const cache = caches.default;
    const cacheKey = new Request(GOOGLE_JWK_URL, { method: 'GET' });
    let resp = await cache.match(cacheKey);
    if (!resp) {
        resp = await fetch(GOOGLE_JWK_URL);
        if (!resp.ok) throw new Error('Failed to fetch Google JWK certs');
        const body = await resp.text();
        resp = new Response(body, {
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'public, max-age=3600'
            }
        });
        await cache.put(cacheKey, resp.clone());
    }
    return await resp.json();
}

async function verifyFirebaseIdToken(request, env) {
    const authHeader = request.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
        return { error: 'Missing bearer token', status: 401 };
    }
    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) {
        return { error: 'Malformed JWT', status: 401 };
    }

    const projectId = env.FIREBASE_PROJECT_ID || 'barberuz-1a897';
    let header, payload;
    try {
        header = decodeJwtPart(parts[0]);
        payload = decodeJwtPart(parts[1]);
    } catch (_) {
        return { error: 'Invalid JWT encoding', status: 401 };
    }

    if (header.alg !== 'RS256' || !header.kid) {
        return { error: 'Unsupported JWT algorithm', status: 401 };
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}`) {
        return { error: 'Invalid JWT audience or issuer', status: 401 };
    }
    if (!payload.sub || typeof payload.sub !== 'string') {
        return { error: 'Missing JWT subject', status: 401 };
    }
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
        return { error: 'Expired JWT', status: 401 };
    }

    try {
        const jwks = await fetchGoogleJwks();
        const jwk = (jwks.keys || []).find(k => k.kid === header.kid);
        if (!jwk) return { error: 'Unknown signing key', status: 401 };

        const cryptoKey = await crypto.subtle.importKey(
            'jwk',
            jwk,
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
            false,
            ['verify']
        );
        const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
        const signature = base64UrlToUint8Array(parts[2]);
        const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, signature, signedData);
        if (!valid) return { error: 'Invalid JWT signature', status: 401 };
    } catch (e) {
        return { error: 'JWT verification error', status: 401 };
    }

    return {
        user: {
            uid: payload.sub,
            email: String(payload.email || '').trim().toLowerCase()
        }
    };
}

function readFsString(fields, key) {
    const f = fields && fields[key];
    return f && typeof f.stringValue === 'string' ? f.stringValue : '';
}

async function assertTenantAuthorized(user, tenantId, env) {
    if (!TENANT_ID_RE.test(String(tenantId || ''))) {
        return { ok: false, status: 400, error: 'Invalid tenantId' };
    }
    if (SUPER_ADMIN_EMAILS.has(user.email)) {
        return { ok: true };
    }
    const projectId = env.FIREBASE_PROJECT_ID || 'barberuz-1a897';
    try {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/global/saas`;
        const resp = await fetch(url);
        if (!resp.ok) {
            return { ok: false, status: 502, error: 'Failed to verify tenant ownership' };
        }
        const docJson = await resp.json();
        const values = docJson?.fields?.tenants?.arrayValue?.values || [];
        for (const item of values) {
            const fields = item?.mapValue?.fields;
            if (!fields) continue;
            const id = readFsString(fields, 'id') || (fields.id?.integerValue ? String(fields.id.integerValue) : '');
            if (id !== String(tenantId)) continue;
            const ownerUid = readFsString(fields, 'ownerUid').trim();
            const ownerEmail = readFsString(fields, 'ownerEmail').trim().toLowerCase();
            if ((ownerUid && ownerUid === user.uid) || (ownerEmail && ownerEmail === user.email)) {
                return { ok: true };
            }
            return { ok: false, status: 403, error: 'Forbidden: not owner of this tenant' };
        }
        return { ok: false, status: 403, error: 'Forbidden: tenant not found for account' };
    } catch (_) {
        return { ok: false, status: 502, error: 'Ownership verification error' };
    }
}

async function getTenantSecrets(env, tenantId) {
    if (!env.BARBERMAP_SECRETS) return {};
    try {
        const raw = await env.BARBERMAP_SECRETS.get(`tenant:${tenantId}`);
        return raw ? JSON.parse(raw) : {};
    } catch (_) {
        return {};
    }
}

async function putTenantSecrets(env, tenantId, obj) {
    if (!env.BARBERMAP_SECRETS) throw new Error('BARBERMAP_SECRETS KV not bound');
    obj.updatedAt = new Date().toISOString();
    await env.BARBERMAP_SECRETS.put(`tenant:${tenantId}`, JSON.stringify(obj));
    return obj;
}

function summarizeTenantSecrets(s) {
    return {
        telegramConnected: Boolean(s.telegramBotToken && s.telegramChatId),
        telegramChatId: s.telegramChatId || '',
        telegramBotName: s.telegramBotName || '',
        eskizConfigured: Boolean(s.eskizEmail && s.eskizPassword),
        eskizEmail: s.eskizEmail || '',
        ntfyConfigured: Boolean(s.ntfyTopic)
    };
}

function clampStr(v, max = 200) {
    return String(v ?? '').trim().slice(0, max);
}

function normalizeEskizPhone(raw) {
    const d = String(raw || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.length === 9) return '998' + d;
    return d;
}

async function readJsonBody(request) {
    try {
        const txt = await request.text();
        if (txt.length > 131072) return null;
        return txt ? JSON.parse(txt) : {};
    } catch (_) {
        return null;
    }
}

async function handleApi(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: getCorsHeaders(request) });
    }

    // 1. Health check
    if (path === '/api/health' && request.method === 'GET') {
        return jsonResponse(request, {
            ok: true,
            worker: 'barbermap-pages-api',
            kvReady: Boolean(env.BARBERMAP_SECRETS),
            tgPlatformReady: Boolean(env.PLATFORM_TG_BOT_TOKEN)
        });
    }

    // 1b. Dynamic per-role / per-cabinet PWA manifest
    if (path === '/api/manifest' && request.method === 'GET') {
        const role = String(url.searchParams.get('role') || 'app').trim().toLowerCase();
        const rawId = String(url.searchParams.get('id') || '').trim();
        const safeId = /^[a-zA-Z0-9_-]{1,80}$/.test(rawId) ? rawId : '';
        const solo = url.searchParams.get('solo') === '1';
        const cleanName = String(url.searchParams.get('name') || '')
            .replace(/[\r\n\t<>"]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 40);

        let startUrl = '/app.html?pwa=1';
        let appName = 'BarberMap — Онлайн-запись к барберу';
        let shortName = 'BarberMap';

        if (role === 'client') {
            startUrl = '/barbermap_kg.html?pwa=1&gps=0';
            appName = 'BarberMap — Карта барбершопов';
            shortName = 'BarberMap';
        } else if (role === 'owner' && safeId) {
            startUrl = `/admin.html?id=${encodeURIComponent(safeId)}&pwa=1`;
            appName = cleanName ? `${cleanName} — Админ` : `BarberMap Админ #${safeId}`;
            shortName = (cleanName || 'BarberAdmin').slice(0, 14);
        } else if (role === 'master' && safeId) {
            startUrl = `/barber.html?id=${encodeURIComponent(safeId)}&pwa=1`;
            appName = cleanName ? `${cleanName} — Кабинет` : `BarberMap Мастер #${safeId}`;
            shortName = (cleanName || 'BarberPro').slice(0, 14);
        } else if (role === 'shop' && safeId) {
            startUrl = `/index.html?id=${encodeURIComponent(safeId)}${solo ? '&solo=1' : ''}&pwa=1`;
            appName = cleanName ? `${cleanName} — Онлайн-запись` : 'BarberMap — Онлайн-запись';
            shortName = (cleanName || 'BarberMap').slice(0, 14);
        }

        const manifestBody = {
            name: appName,
            short_name: shortName,
            description: '15 000+ барбершопов и мастеров на карте. Онлайн-запись без звонков.',
            start_url: startUrl,
            scope: '/',
            display: 'standalone',
            orientation: 'portrait-primary',
            background_color: '#1c1c1e',
            theme_color: '#1c1c1e',
            lang: 'ru',
            icons: [
                { src: '/assets/pwa-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                { src: '/assets/pwa-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                { src: '/assets/pwa-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
            ]
        };

        return new Response(JSON.stringify(manifestBody, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/manifest+json; charset=utf-8',
                'Cache-Control': 'public, max-age=300',
                ...getCorsHeaders(request)
            }
        });
    }

    // 2. Public booking notification (reads secrets server-side; never returns them)
    if (path === '/api/notify/booking' && request.method === 'POST') {
        const origin = request.headers.get('Origin') || '';
        if (origin && !ALLOWED_ORIGIN_RE.test(origin)) {
            return jsonResponse(request, { ok: false, error: 'Forbidden origin' }, 403);
        }
        const body = await readJsonBody(request);
        if (!body || !TENANT_ID_RE.test(String(body.tenantId || ''))) {
            return jsonResponse(request, { ok: false, error: 'Invalid tenantId' }, 400);
        }
        const tenantId = String(body.tenantId);
        const entry = (body.entry && typeof body.entry === 'object') ? body.entry : {};
        if (!clampStr(entry.name || '', 80) || !clampStr(entry.date || '', 20) || !clampStr(entry.time || '', 15)) {
            return jsonResponse(request, { ok: false, error: 'Missing required booking fields' }, 400);
        }
        const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (!checkNotifyRateLimit(clientIp, tenantId)) {
            return jsonResponse(request, { ok: false, error: 'Too many notifications, try again shortly' }, 429);
        }
        const isCancelled = Boolean(body.isCancelled || entry.status === 'cancelled');
        const secrets = await getTenantSecrets(env, tenantId);

        let telegramSent = false;
        let ntfySent = false;

        if (secrets.telegramBotToken && secrets.telegramChatId) {
            let header = isCancelled
                ? '❌ Клиент отменил онлайн-запись!\n\n'
                : '✂️ Новая онлайн-запись в барбершоп!\n\n';
            if (!isCancelled && (entry.isGroupBooking || entry.status === 'pending_confirmation')) {
                header = `🚨 ВНИМАНИЕ: ГРУППОВАЯ БРОНЬ (${clampStr(entry.groupIndex || '3-4', 20)} чел. на один номер)!\n` +
                    '⚠️ Требуется звонок клиенту для подтверждения!\n\n';
            }
            const priceLabel = clampStr(entry.priceText || `${entry.price || 0} ${entry.currency || ''}`.trim(), 60);
            const msg = header +
                `👤 Клиент: ${clampStr(entry.name || 'Не указано', 80)}\n` +
                `📞 Телефон: ${clampStr(entry.phone || 'Не указан', 40)}\n` +
                `💈 Услуга: ${clampStr(entry.service || 'Стрижка', 120)}\n` +
                `✂️ Мастер: ${clampStr(entry.masterName || 'Любой', 80)}\n` +
                `📅 Дата: ${clampStr(entry.date || '', 20)} в ${clampStr(entry.time || '', 15)}\n` +
                `💰 Стоимость: ${priceLabel}` +
                (entry.isGroupBooking ? '\n📌 Статус: Ожидает подтверждения (звонка)' : '');

            try {
                const tgRes = await fetch(`https://api.telegram.org/bot${secrets.telegramBotToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ chat_id: secrets.telegramChatId, text: msg })
                });
                const tgData = await tgRes.json().catch(() => null);
                telegramSent = Boolean(tgData && tgData.ok);
            } catch (_) {}
        }

        if (secrets.ntfyTopic && body.sendNtfy !== false) {
            const cleanTopic = String(secrets.ntfyTopic).replace(/[^a-zA-Z0-9_-]/g, '');
            if (cleanTopic) {
                try {
                    const ntfyRes = await fetch('https://ntfy.sh', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            topic: cleanTopic,
                            title: isCancelled
                                ? `❌ Отмена записи (${clampStr(entry.time || '', 15)})`
                                : `✂️ Новая запись на ${clampStr(entry.time || '', 15)}!`,
                            message: `${clampStr(entry.name || 'Клиент', 80)} (${clampStr(entry.phone || 'без тел.', 40)})\n` +
                                `Услуга: ${clampStr(entry.service || 'Стрижка', 120)}\n` +
                                `Дата: ${clampStr(entry.date || '', 20)} в ${clampStr(entry.time || '', 15)}`,
                            priority: 5,
                            tags: isCancelled ? ['x', 'scissors'] : ['scissors', 'bell'],
                            click: `https://barbermap-com.pages.dev/barber.html?id=${encodeURIComponent(tenantId)}`
                        })
                    });
                    ntfySent = ntfyRes.ok;
                } catch (_) {}
            }
        }

        return jsonResponse(request, { ok: true, telegramSent, ntfySent });
    }

    // All endpoints below require a verified Firebase Auth ID token
    if (request.method !== 'POST') {
        return jsonResponse(request, { ok: false, error: 'Method not allowed' }, 405);
    }

    const authResult = await verifyFirebaseIdToken(request, env);
    if (authResult.error) {
        return jsonResponse(request, { ok: false, error: authResult.error }, authResult.status || 401);
    }
    const user = authResult.user;
    const body = await readJsonBody(request);
    if (!body) {
        return jsonResponse(request, { ok: false, error: 'Invalid JSON body' }, 400);
    }

    // 3. Super Admin global AI key endpoint
    if (path === '/api/ai/global-key') {
        if (!SUPER_ADMIN_EMAILS.has(user.email)) {
            return jsonResponse(request, { ok: false, error: 'Forbidden: Super Admin only' }, 403);
        }
        if (body.action === 'save') {
            const aiKey = clampStr(body.aiKey || '', 500);
            if (!env.BARBERMAP_SECRETS) return jsonResponse(request, { ok: false, error: 'KV unavailable' }, 500);
            await env.BARBERMAP_SECRETS.put('global:aiKey', JSON.stringify({ aiKey, updatedAt: new Date().toISOString() }));
            return jsonResponse(request, { ok: true, configured: Boolean(aiKey) });
        }
        let configured = false;
        if (env.BARBERMAP_SECRETS) {
            try {
                const saved = JSON.parse((await env.BARBERMAP_SECRETS.get('global:aiKey')) || '{}');
                configured = Boolean(saved && saved.aiKey);
            } catch (_) {}
        }
        return jsonResponse(request, { ok: true, configured });
    }

    // Tenant-scoped endpoints require ownership verification
    const tenantId = String(body.tenantId || '').trim();
    const authz = await assertTenantAuthorized(user, tenantId, env);
    if (!authz.ok) {
        return jsonResponse(request, { ok: false, error: authz.error }, authz.status);
    }

    // 4. Secret status (never returns raw secret values)
    if (path === '/api/secrets/status') {
        const secrets = await getTenantSecrets(env, tenantId);
        return jsonResponse(request, { ok: true, ...summarizeTenantSecrets(secrets) });
    }

    // 5. Save tenant secrets into KV
    if (path === '/api/secrets/save') {
        const existing = await getTenantSecrets(env, tenantId);
        const next = { ...existing };

        if (Object.prototype.hasOwnProperty.call(body, 'telegramBotToken')) {
            const rawTg = String(body.telegramBotToken || '').trim();
            if (!rawTg) {
                next.telegramBotToken = '';
                if (body.telegramChatId === undefined) next.telegramChatId = '';
            } else if (rawTg.includes('@@')) {
                const [tok, cid] = rawTg.split('@@');
                next.telegramBotToken = clampStr(tok, 200);
                next.telegramChatId = clampStr(cid, 64);
            } else {
                next.telegramBotToken = clampStr(rawTg, 200);
            }
        }
        if (Object.prototype.hasOwnProperty.call(body, 'telegramChatId')) {
            next.telegramChatId = clampStr(body.telegramChatId || '', 64);
        }
        if (Object.prototype.hasOwnProperty.call(body, 'telegramBotName')) {
            next.telegramBotName = clampStr(String(body.telegramBotName || '').replace(/^@/, ''), 80);
        }
        if (Object.prototype.hasOwnProperty.call(body, 'eskizEmail')) {
            next.eskizEmail = clampStr(body.eskizEmail || '', 160);
        }
        if (Object.prototype.hasOwnProperty.call(body, 'eskizPassword')) {
            const pw = String(body.eskizPassword || '');
            next.eskizPassword = pw ? pw.slice(0, 200) : '';
        }
        if (Object.prototype.hasOwnProperty.call(body, 'ntfyTopic')) {
            next.ntfyTopic = String(body.ntfyTopic || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
        }

        await putTenantSecrets(env, tenantId, next);
        return jsonResponse(request, { ok: true, status: summarizeTenantSecrets(next) });
    }

    // 6. Telegram wizard (all Bot API calls happen server-side)
    if (path === '/api/telegram/wizard') {
        const action = String(body.action || '').trim();
        const secrets = await getTenantSecrets(env, tenantId);
        const pickToken = () => {
            if (body.usePlatformBot) return env.PLATFORM_TG_BOT_TOKEN || '';
            if (body.botToken && String(body.botToken).includes(':')) return String(body.botToken).trim();
            return secrets.telegramBotToken || '';
        };

        if (action === 'getMe') {
            const botToken = pickToken();
            if (!botToken || !botToken.includes(':')) {
                return jsonResponse(request, { ok: false, error: 'Invalid bot token' }, 400);
            }
            const res = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
            const data = await res.json().catch(() => null);
            if (!data || !data.ok || !data.result) {
                return jsonResponse(request, { ok: false, error: data?.description || 'Invalid Telegram token' });
            }
            return jsonResponse(request, { ok: true, username: data.result.username || '' });
        }

        if (action === 'detectChatId') {
            const botToken = pickToken();
            if (!botToken || !botToken.includes(':')) {
                return jsonResponse(request, { ok: false, error: 'Missing bot token' }, 400);
            }
            const bindCode = clampStr(body.bindCode || '', 80);
            const res = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates?limit=50&offset=-50`);
            const data = await res.json().catch(() => null);
            if (!data || !data.ok || !Array.isArray(data.result)) {
                return jsonResponse(request, { ok: false, error: data?.description || 'Failed to read updates' });
            }

            let matched = null;
            for (let i = data.result.length - 1; i >= 0; i--) {
                const msg = data.result[i]?.message;
                if (!msg || !msg.chat) continue;
                if (bindCode) {
                    if (msg.text && (msg.text.includes(bindCode) || msg.text.includes(`solo_${tenantId}`))) {
                        matched = msg;
                        break;
                    }
                } else {
                    matched = msg;
                    break;
                }
            }
            if (!matched) {
                return jsonResponse(request, { ok: false, found: false });
            }

            const chatId = String(matched.chat.id);
            const chatName = String(matched.chat.first_name || matched.chat.title || '');
            const next = {
                ...secrets,
                telegramBotToken: botToken,
                telegramChatId: chatId
            };
            if (body.botName) next.telegramBotName = clampStr(String(body.botName).replace(/^@/, ''), 80);
            await putTenantSecrets(env, tenantId, next);

            if (body.welcomeText) {
                await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ chat_id: chatId, text: clampStr(body.welcomeText, 600) })
                }).catch(() => {});
            }

            return jsonResponse(request, { ok: true, found: true, chatId, chatName });
        }

        if (action === 'saveDirect') {
            const rawVal = String(body.botToken || '').trim();
            if (!rawVal) {
                const next = { ...secrets, telegramBotToken: '', telegramChatId: '' };
                await putTenantSecrets(env, tenantId, next);
                return jsonResponse(request, { ok: true, chatId: '' });
            }
            let botToken = rawVal;
            let chatId = clampStr(body.chatId || '', 64);
            if (rawVal.includes('@@')) {
                const parts = rawVal.split('@@');
                botToken = parts[0].trim();
                chatId = clampStr(parts[1] || '', 64);
            }
            if (!botToken.includes(':')) {
                return jsonResponse(request, { ok: false, error: 'Invalid bot token format' }, 400);
            }
            if (!chatId) {
                const res = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates?limit=10`);
                const data = await res.json().catch(() => null);
                if (data?.ok && Array.isArray(data.result)) {
                    for (let i = data.result.length - 1; i >= 0; i--) {
                        if (data.result[i]?.message?.chat?.id !== undefined) {
                            chatId = String(data.result[i].message.chat.id);
                            break;
                        }
                    }
                }
            }
            if (!chatId) {
                return jsonResponse(request, { ok: false, needChatId: true, error: 'Send /start to your bot first' });
            }
            const next = { ...secrets, telegramBotToken: botToken, telegramChatId: chatId };
            await putTenantSecrets(env, tenantId, next);
            return jsonResponse(request, { ok: true, chatId });
        }

        if (action === 'sendTest') {
            if (!secrets.telegramBotToken || !secrets.telegramChatId) {
                return jsonResponse(request, { ok: false, error: 'Telegram not connected' }, 400);
            }
            const text = clampStr(body.text || '✅ Тестовое уведомление BarberMap работает!', 800);
            const res = await fetch(`https://api.telegram.org/bot${secrets.telegramBotToken}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: secrets.telegramChatId, text })
            });
            const data = await res.json().catch(() => null);
            return jsonResponse(request, { ok: Boolean(data && data.ok), description: data?.description || '' });
        }

        if (action === 'sendMonthly') {
            if (!secrets.telegramBotToken) {
                return jsonResponse(request, { ok: false, error: 'Telegram not connected' }, 400);
            }
            const recipients = Array.isArray(body.recipients) ? body.recipients.slice(0, 50) : [];
            let sent = 0;
            let failed = 0;
            for (const r of recipients) {
                const chatId = clampStr(r?.chatId || '', 64);
                const text = clampStr(r?.text || '', 800);
                if (!chatId || !text) { failed++; continue; }
                try {
                    const res = await fetch(`https://api.telegram.org/bot${secrets.telegramBotToken}/sendMessage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ chat_id: chatId, text })
                    });
                    const data = await res.json().catch(() => null);
                    if (data && data.ok) sent++;
                    else failed++;
                } catch (_) {
                    failed++;
                }
            }
            return jsonResponse(request, { ok: true, sent, failed });
        }

        if (action === 'disconnect') {
            const next = { ...secrets, telegramBotToken: '', telegramChatId: '' };
            await putTenantSecrets(env, tenantId, next);
            return jsonResponse(request, { ok: true });
        }

        return jsonResponse(request, { ok: false, error: 'Unknown wizard action' }, 400);
    }

    // 7. Eskiz SMS sender (credentials read strictly from KV)
    if (path === '/api/sms/eskiz/send') {
        const secrets = await getTenantSecrets(env, tenantId);
        if (!secrets.eskizEmail || !secrets.eskizPassword) {
            return jsonResponse(request, { ok: false, error: 'Eskiz credentials not configured' }, 400);
        }
        const messages = Array.isArray(body.messages) ? body.messages.slice(0, 50) : [];
        if (!messages.length) {
            return jsonResponse(request, { ok: true, sent: 0, failed: 0 });
        }

        let token = null;
        try {
            const fd = new FormData();
            fd.append('email', secrets.eskizEmail);
            fd.append('password', secrets.eskizPassword);
            const authRes = await fetch('https://notify.eskiz.uz/api/auth/login', { method: 'POST', body: fd });
            if (!authRes.ok) {
                return jsonResponse(request, { ok: false, error: `Eskiz auth failed (${authRes.status})` }, 502);
            }
            const authJson = await authRes.json();
            token = authJson?.data?.token || null;
        } catch (_) {
            return jsonResponse(request, { ok: false, error: 'Eskiz auth network error' }, 502);
        }
        if (!token) {
            return jsonResponse(request, { ok: false, error: 'Eskiz token missing' }, 502);
        }

        let sent = 0;
        let failed = 0;
        for (const m of messages) {
            const phone = normalizeEskizPhone(m?.phone);
            const message = clampStr(m?.message || '', 500);
            if (!phone || phone.length < 11 || !message) { failed++; continue; }
            try {
                const fd = new FormData();
                fd.append('mobile_phone', phone);
                fd.append('message', message);
                fd.append('from', '4546');
                const res = await fetch('https://notify.eskiz.uz/api/message/sms/send', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: fd
                });
                if (res.ok) sent++;
                else failed++;
            } catch (_) {
                failed++;
            }
        }
        return jsonResponse(request, { ok: true, sent, failed });
    }

    return jsonResponse(request, { ok: false, error: 'Not found' }, 404);
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (url.pathname.startsWith('/api/')) {
            return handleApi(request, env);
        }
        return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    }
};
