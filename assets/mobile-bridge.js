/**
 * Unified Multi-Tenant Barber SaaS Mobile Bridge (iOS / Android / Web)
 * Supports:
 * - Session Persistence (AsyncStorage / Capacitor Preferences / localStorage)
 * - Role Routing (Client, Owner, Solo-Master)
 * - Deferred Deep Linking (Universal Links / Android App Links / Install Referrer)
 * - Strict Client-Only Geolocation Permission Gate
 * - Live Geolocation Pin Sync between Admin/Barber & barbermap_kg.html
 * - FCM Push Notifications & Real-time Booking Alerts
 */
(function () {
    'use strict';

    const SESSION_KEY = 'barber_saas_session';
    const CLIENT_PREFS_KEY = 'barber_client_prefs';
    const SESSION_COOKIE = 'bm_sess_v1';
    const CLIENT_COOKIE = 'bm_cli_v1';
    const IDB_NAME = 'barbermap_persist_v1';
    const IDB_STORE = 'kv';
    const DEFERRED_LINK_KEY = 'barber_deferred_deeplink_id';
    const CUSTOM_LOCATIONS_KEY = 'barber_custom_map_locations';
    const FCM_TOKENS_KEY = 'barber_fcm_tokens';

    let _deferredInstallPrompt = null;
    try {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            _deferredInstallPrompt = e;
            window.dispatchEvent(new CustomEvent('barber-pwa-installable'));
        });
        window.addEventListener('appinstalled', () => {
            _deferredInstallPrompt = null;
            window.dispatchEvent(new CustomEvent('barber-pwa-installed'));
        });
    } catch (_) {}

    function writePersistCookie(name, obj, days = 180) {
        try {
            const val = encodeURIComponent(JSON.stringify(obj));
            if (val.length > 3500) return;
            const maxAge = Math.floor(days * 86400);
            const secure = (typeof location !== 'undefined' && location.protocol === 'https:') ? '; Secure' : '';
            document.cookie = `${name}=${val}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
        } catch (_) {}
    }

    function readPersistCookie(name) {
        try {
            const prefix = name + '=';
            const parts = String(document.cookie || '').split(';');
            for (let i = 0; i < parts.length; i++) {
                const c = parts[i].trim();
                if (c.startsWith(prefix)) {
                    return JSON.parse(decodeURIComponent(c.slice(prefix.length)));
                }
            }
        } catch (_) {}
        return null;
    }

    function deletePersistCookie(name) {
        try {
            const secure = (typeof location !== 'undefined' && location.protocol === 'https:') ? '; Secure' : '';
            document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax${secure}`;
        } catch (_) {}
    }

    function openPersistIDB() {
        return new Promise((resolve) => {
            if (typeof indexedDB === 'undefined') return resolve(null);
            let done = false;
            const finish = (v) => { if (!done) { done = true; resolve(v); } };
            const timer = setTimeout(() => finish(null), 1200);
            try {
                const req = indexedDB.open(IDB_NAME, 1);
                req.onupgradeneeded = () => {
                    try {
                        const db = req.result;
                        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
                    } catch (_) {}
                };
                req.onsuccess = () => { clearTimeout(timer); finish(req.result); };
                req.onerror = () => { clearTimeout(timer); finish(null); };
                req.onblocked = () => { clearTimeout(timer); finish(null); };
            } catch (_) {
                clearTimeout(timer);
                finish(null);
            }
        });
    }

    async function idbPut(key, val) {
        const db = await openPersistIDB();
        if (!db) return false;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                tx.objectStore(IDB_STORE).put(val, key);
                tx.oncomplete = () => { try { db.close(); } catch (_) {} resolve(true); };
                tx.onerror = () => { try { db.close(); } catch (_) {} resolve(false); };
            } catch (_) {
                try { db.close(); } catch (__) {}
                resolve(false);
            }
        });
    }

    async function idbGet(key) {
        const db = await openPersistIDB();
        if (!db) return null;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readonly');
                const req = tx.objectStore(IDB_STORE).get(key);
                req.onsuccess = () => { try { db.close(); } catch (_) {} resolve(req.result || null); };
                req.onerror = () => { try { db.close(); } catch (_) {} resolve(null); };
            } catch (_) {
                try { db.close(); } catch (__) {}
                resolve(null);
            }
        });
    }

    async function idbDel(key) {
        const db = await openPersistIDB();
        if (!db) return false;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                tx.objectStore(IDB_STORE).delete(key);
                tx.oncomplete = () => { try { db.close(); } catch (_) {} resolve(true); };
                tx.onerror = () => { try { db.close(); } catch (_) {} resolve(false); };
            } catch (_) {
                try { db.close(); } catch (__) {}
                resolve(false);
            }
        });
    }

    // Native WebView / Capacitor / React Native postMessage helper
    function postToNative(type, payload) {
        try {
            const msg = JSON.stringify({ type, payload, timestamp: Date.now() });
            if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
                window.ReactNativeWebView.postMessage(msg);
            }
            if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences) {
                if (type === 'SAVE_SESSION') {
                    window.Capacitor.Plugins.Preferences.set({ key: SESSION_KEY, value: JSON.stringify(payload) });
                } else if (type === 'CLEAR_SESSION') {
                    window.Capacitor.Plugins.Preferences.remove({ key: SESSION_KEY });
                }
            }
        } catch (e) {
            console.warn('Native bridge postMessage error:', e);
        }
    }

    const BarberMobileBridge = {
        SESSION_KEY,
        DEFERRED_LINK_KEY,
        CUSTOM_LOCATIONS_KEY,

        // ─── 1. SESSION PERSISTENCE (3-Layer: localStorage + 180d Cookie + IndexedDB) ───
        getSession() {
            try {
                const raw = localStorage.getItem(SESSION_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && parsed.role && parsed.tenantId) return parsed;
                }
            } catch (e) {}
            const fromCookie = readPersistCookie(SESSION_COOKIE);
            if (fromCookie && fromCookie.role && fromCookie.tenantId) {
                try {
                    localStorage.setItem(SESSION_KEY, JSON.stringify(fromCookie));
                    localStorage.setItem('tenant_id', String(fromCookie.tenantId));
                } catch (_) {}
                return fromCookie;
            }
            return null;
        },

        async hydrateSessionFromBackup() {
            const syncSess = this.getSession();
            if (syncSess) return syncSess;
            const fromIdb = await idbGet(SESSION_KEY);
            if (fromIdb && fromIdb.role && fromIdb.tenantId) {
                try {
                    localStorage.setItem(SESSION_KEY, JSON.stringify(fromIdb));
                    localStorage.setItem('tenant_id', String(fromIdb.tenantId));
                } catch (_) {}
                writePersistCookie(SESSION_COOKIE, {
                    role: fromIdb.role,
                    tenantId: String(fromIdb.tenantId),
                    shopName: String(fromIdb.shopName || '').slice(0, 60),
                    ownerEmail: String(fromIdb.ownerEmail || '').slice(0, 90),
                    ownerUid: String(fromIdb.ownerUid || '').slice(0, 64)
                });
                return fromIdb;
            }
            return null;
        },

        saveSession(sessionData) {
            const payload = {
                role: sessionData.role, // 'owner' | 'master'
                tenantId: String(sessionData.tenantId),
                shopName: sessionData.shopName || sessionData.tenantId,
                masterId: sessionData.masterId || 'solo_master_1',
                masterName: sessionData.masterName || sessionData.shopName || 'Мастер',
                ownerEmail: sessionData.ownerEmail || '',
                ownerUid: sessionData.ownerUid || '',
                savedAt: new Date().toISOString()
            };
            try {
                localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
                localStorage.setItem('tenant_id', payload.tenantId);
            } catch (_) {}
            writePersistCookie(SESSION_COOKIE, {
                role: payload.role,
                tenantId: payload.tenantId,
                shopName: String(payload.shopName || '').slice(0, 60),
                ownerEmail: String(payload.ownerEmail || '').slice(0, 90),
                ownerUid: String(payload.ownerUid || '').slice(0, 64)
            });
            idbPut(SESSION_KEY, payload).catch(() => {});
            if (payload.role === 'owner') {
                sessionStorage.setItem('adminAuth', 'true');
                sessionStorage.setItem('adminAuthTenantId', payload.tenantId);
            } else if (payload.role === 'master') {
                sessionStorage.setItem('barberSoloAuth', 'true');
                sessionStorage.setItem('barberSoloAuthTenantId', payload.tenantId);
            }
            postToNative('SAVE_SESSION', payload);
            return payload;
        },

        clearSession() {
            try { localStorage.removeItem(SESSION_KEY); } catch (_) {}
            deletePersistCookie(SESSION_COOKIE);
            idbDel(SESSION_KEY).catch(() => {});
            sessionStorage.removeItem('adminAuth');
            sessionStorage.removeItem('adminAuthTenantId');
            sessionStorage.removeItem('barberSoloAuth');
            sessionStorage.removeItem('barberSoloAuthTenantId');
            postToNative('CLEAR_SESSION', null);
        },

        getClientPrefs() {
            try {
                const raw = localStorage.getItem(CLIENT_PREFS_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object') return parsed;
                }
            } catch (_) {}
            const fromCookie = readPersistCookie(CLIENT_COOKIE);
            if (fromCookie && typeof fromCookie === 'object') {
                try { localStorage.setItem(CLIENT_PREFS_KEY, JSON.stringify(fromCookie)); } catch (_) {}
                return fromCookie;
            }
            return null;
        },

        async hydrateClientPrefsFromBackup() {
            const syncPrefs = this.getClientPrefs();
            if (syncPrefs) return syncPrefs;
            const fromIdb = await idbGet(CLIENT_PREFS_KEY);
            if (fromIdb && typeof fromIdb === 'object') {
                try { localStorage.setItem(CLIENT_PREFS_KEY, JSON.stringify(fromIdb)); } catch (_) {}
                writePersistCookie(CLIENT_COOKIE, fromIdb);
                return fromIdb;
            }
            return null;
        },

        saveClientPrefs(patch) {
            const prev = this.getClientPrefs() || {};
            const next = {
                role: 'client',
                lastCountry: prev.lastCountry || 'all',
                lastCity: prev.lastCity || 'all',
                ...(patch || {}),
                updatedAt: new Date().toISOString()
            };
            try { localStorage.setItem(CLIENT_PREFS_KEY, JSON.stringify(next)); } catch (_) {}
            writePersistCookie(CLIENT_COOKIE, {
                role: next.role,
                lastCountry: String(next.lastCountry || 'all').slice(0, 12),
                lastCity: String(next.lastCity || 'all').slice(0, 50)
            });
            idbPut(CLIENT_PREFS_KEY, next).catch(() => {});
            return next;
        },

        clearClientPrefs() {
            try { localStorage.removeItem(CLIENT_PREFS_KEY); } catch (_) {}
            deletePersistCookie(CLIENT_COOKIE);
            idbDel(CLIENT_PREFS_KEY).catch(() => {});
        },

        isStandalonePWA() {
            try {
                return Boolean(
                    window.navigator.standalone === true ||
                    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
                );
            } catch (_) {
                return false;
            }
        },

        isIOSSafari() {
            try {
                const ua = navigator.userAgent || '';
                const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
                return isIOS && !this.isStandalonePWA();
            } catch (_) {
                return false;
            }
        },

        canShowInstallButton() {
            if (this.isStandalonePWA()) return false;
            return Boolean(_deferredInstallPrompt || this.isIOSSafari());
        },

        setDynamicManifest(opts) {
            try {
                const cfg = opts || {};
                const params = new URLSearchParams();
                if (cfg.role) params.set('role', String(cfg.role));
                if (cfg.id) params.set('id', String(cfg.id));
                if (cfg.solo) params.set('solo', '1');
                if (cfg.name) params.set('name', String(cfg.name).trim().slice(0, 40));
                const href = '/api/manifest?' + params.toString();
                let link = document.querySelector('link[rel="manifest"]');
                if (!link) {
                    link = document.createElement('link');
                    link.rel = 'manifest';
                    document.head.appendChild(link);
                }
                if (link.getAttribute('href') !== href) link.setAttribute('href', href);

                if (cfg.name) {
                    let titleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
                    if (!titleMeta) {
                        titleMeta = document.createElement('meta');
                        titleMeta.name = 'apple-mobile-web-app-title';
                        document.head.appendChild(titleMeta);
                    }
                    titleMeta.content = String(cfg.name).trim().slice(0, 24);
                }
            } catch (_) {}
        },

        async triggerInstallOrGuide(opts) {
            const cfg = opts || {};
            if (_deferredInstallPrompt) {
                try {
                    _deferredInstallPrompt.prompt();
                    const choice = await _deferredInstallPrompt.userChoice;
                    _deferredInstallPrompt = null;
                    window.dispatchEvent(new CustomEvent('barber-pwa-installed'));
                    return { mode: 'native', outcome: choice && choice.outcome };
                } catch (_) {}
            }
            const existing = document.getElementById('bm-pwa-ios-guide');
            if (existing) existing.remove();
            const isPartner = Boolean(cfg.isPartner);
            const titleText = cfg.title || 'Добавить на экран «Домой»';
            const overlay = document.createElement('div');
            overlay.id = 'bm-pwa-ios-guide';
            overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.58);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:flex-end;justify-content:center;padding:14px;';
            overlay.innerHTML = `<div style="width:100%;max-width:410px;background:rgba(28,28,30,.96);color:#f5f5f7;border:1px solid rgba(255,255,255,.15);border-radius:24px;padding:20px 18px 18px;box-shadow:0 24px 60px rgba(0,0,0,.55);font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <img src="/assets/pwa-icon-192.png" alt="" style="width:36px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.16);">
                        <div style="font-size:15.5px;font-weight:800;letter-spacing:-.02em;">${titleText}</div>
                    </div>
                    <button type="button" id="bm-pwa-guide-close" aria-label="Закрыть" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.08);color:#f5f5f7;font-size:18px;cursor:pointer;display:grid;place-items:center;">×</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;line-height:1.45;color:#e5e5ea;">
                    <div style="display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:10px 12px;">
                        <span style="width:22px;height:22px;border-radius:50%;background:#dc2626;color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center;flex:none;">1</span>
                        <span>Внизу браузера нажмите кнопку <b>«Поделиться»</b> (квадрат со стрелкой вверх)</span>
                    </div>
                    <div style="display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:10px 12px;">
                        <span style="width:22px;height:22px;border-radius:50%;background:#dc2626;color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center;flex:none;">2</span>
                        <span>Пролистайте и выберите <b>«На экран «Домой»</b> → <b>«Добавить»</b></span>
                    </div>
                    ${isPartner ? `<div style="font-size:12px;color:#a1a1aa;padding:2px 4px;">💡 На iPhone откройте добавленную иконку и войдите 1 раз — дальше ваш кабинет будет открываться сразу автоматически.</div>` : `<div style="font-size:12px;color:#a1a1aa;padding:2px 4px;">✨ Иконка будет сразу открывать карту барбершопов без лишних шагов.</div>`}
                </div>
                <button type="button" id="bm-pwa-guide-ok" style="margin-top:14px;width:100%;height:44px;border-radius:14px;border:0;background:linear-gradient(135deg,#ef4444 0%,#dc2626 100%);color:#fff;font-size:14px;font-weight:700;cursor:pointer;">Понятно</button>
            </div>`;
            const close = () => overlay.remove();
            overlay.addEventListener('click', (ev) => { if (ev.target === overlay) close(); });
            document.body.appendChild(overlay);
            overlay.querySelector('#bm-pwa-guide-close').addEventListener('click', close);
            overlay.querySelector('#bm-pwa-guide-ok').addEventListener('click', close);
            return { mode: 'guide' };
        },

        logout() {
            this.clearSession();
            window.location.href = 'app.html?logged_out=1';
        },

        // ─── 2. DEFERRED DEEP LINKING (Universal Links / App Links) ───
        captureIncomingDeepLink() {
            try {
                const params = new URLSearchParams(window.location.search);
                // Check direct ?book_id= or Play Install Referrer ?referrer=id%3D...
                let deepId = params.get('book_id') || params.get('deeplink_id');
                const referrer = params.get('referrer');
                if (!deepId && referrer) {
                    const refParams = new URLSearchParams(decodeURIComponent(referrer));
                    deepId = refParams.get('id') || refParams.get('book_id');
                }
                if (deepId) {
                    localStorage.setItem(DEFERRED_LINK_KEY, deepId);
                    return deepId;
                }
            } catch (e) {}
            return localStorage.getItem(DEFERRED_LINK_KEY) || null;
        },

        consumeDeferredDeepLink() {
            const id = this.captureIncomingDeepLink();
            if (id) {
                localStorage.removeItem(DEFERRED_LINK_KEY);
                return id;
            }
            return null;
        },

        getUniversalBookLink(tenantId, isSoloMaster) {
            const base = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
            const extra = isSoloMaster ? '&solo=1' : '';
            return `${base}book.html?id=${encodeURIComponent(tenantId)}${extra}`;
        },

        // ─── 3. STRICT CLIENT-ONLY GPS PERMISSION GATE ───
        requestClientLocation(callback) {
            postToNative('REQUEST_CLIENT_GPS', {});
            if (!navigator.geolocation) {
                callback({ granted: false, lat: null, lon: null });
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = {
                        granted: true,
                        lat: pos.coords.latitude,
                        lon: pos.coords.longitude
                    };
                    sessionStorage.setItem('client_gps_coords', JSON.stringify(coords));
                    callback(coords);
                },
                () => {
                    sessionStorage.setItem('client_gps_coords', JSON.stringify({ granted: false }));
                    callback({ granted: false, lat: null, lon: null });
                },
                { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
            );
        },

        // ─── 4. CUSTOM BARBERSHOP GEOLOCATION SYNC (Admin -> BarberMap) ───
        getCustomLocationsLocal() {
            try {
                return JSON.parse(localStorage.getItem(CUSTOM_LOCATIONS_KEY) || '{}');
            } catch (e) {
                return {};
            }
        },

        async saveBarbershopLocation(tenantId, locData) {
            const id = String(tenantId || '').trim();
            if (!id) return null;
            const all = this.getCustomLocationsLocal();
            const existing = (all[id] && typeof all[id] === 'object') ? all[id] : {};

            const parseValidCoords = (obj) => {
                if (!obj || typeof obj !== 'object') return null;
                const la = parseFloat(obj.lat);
                const lo = parseFloat(obj.lon ?? obj.lng);
                if (isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 && (la !== 0 || lo !== 0)) {
                    return { lat: la, lon: lo };
                }
                return null;
            };

            const buildEntry = (base) => {
                const merged = { ...(base || {}), ...(locData || {}) };
                const coords = parseValidCoords(locData) || parseValidCoords(base);
                if (!coords) return null;
                const entry = {
                    id,
                    name: merged.name || merged.shopName || 'Барбершоп',
                    city: merged.city || 'Бишкек',
                    address: merged.address || 'Адрес указан на карте',
                    lat: coords.lat,
                    lon: coords.lon,
                    rating: parseFloat(merged.rating) || 5.0,
                    reviews: parseInt(merged.reviews, 10) || 25,
                    hours: merged.hours || `${merged.openTime || '10:00'} - ${merged.closeTime || '21:00'}`,
                    phone: merged.phone !== undefined ? String(merged.phone || '') : '',
                    updatedAt: new Date().toISOString()
                };
                if (merged.isSolo) entry.isSolo = true;
                if (merged.active === false) entry.active = false;
                if (merged.tenantId) entry.tenantId = String(merged.tenantId);
                if (merged.spec) entry.spec = String(merged.spec);
                if (merged.avatar) entry.avatar = String(merged.avatar);
                if (merged.chairRent !== undefined) entry.chairRent = merged.chairRent;
                return entry;
            };

            let savedEntry = buildEntry(existing);
            if (savedEntry) {
                all[id] = savedEntry;
                localStorage.setItem(CUSTOM_LOCATIONS_KEY, JSON.stringify(all));
            }

            // Also persist atomically via Firestore transaction so concurrent admins never overwrite each other's pins
            try {
                if (window.appDB && window.appDB.useFirebase && window.appDB.fs) {
                    const { doc, runTransaction, getDoc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                    const ref = doc(window.appDB.fs, 'global/data_locations');
                    if (typeof runTransaction === 'function') {
                        await runTransaction(window.appDB.fs, async (transaction) => {
                            const snap = await transaction.get(ref);
                            const remoteMap = snap.exists() && snap.data().items ? { ...snap.data().items } : {};
                            const txEntry = buildEntry({ ...existing, ...(remoteMap[id] || {}) });
                            if (!txEntry) return;
                            savedEntry = txEntry;
                            remoteMap[id] = txEntry;
                            transaction.set(ref, { items: remoteMap });
                        });
                    } else {
                        const snap = await getDoc(ref);
                        const remoteMap = snap.exists() && snap.data().items ? { ...snap.data().items } : {};
                        const fallbackEntry = buildEntry({ ...existing, ...(remoteMap[id] || {}) });
                        if (fallbackEntry) {
                            savedEntry = fallbackEntry;
                            remoteMap[id] = fallbackEntry;
                            await setDoc(ref, { items: remoteMap });
                        }
                    }
                    if (savedEntry) {
                        all[id] = savedEntry;
                        localStorage.setItem(CUSTOM_LOCATIONS_KEY, JSON.stringify(all));
                    }
                }
            } catch (e) {
                console.warn('Firebase map location sync fallback to local:', e);
            }
            return savedEntry;
        },

        async deleteBarbershopLocation(pointId) {
            const key = String(pointId);
            const all = this.getCustomLocationsLocal();
            delete all[key];
            localStorage.setItem(CUSTOM_LOCATIONS_KEY, JSON.stringify(all));
            try {
                if (window.appDB && window.appDB.useFirebase && window.appDB.fs) {
                    const { doc, runTransaction, getDoc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                    const ref = doc(window.appDB.fs, 'global/data_locations');
                    if (typeof runTransaction === 'function') {
                        await runTransaction(window.appDB.fs, async (transaction) => {
                            const snap = await transaction.get(ref);
                            if (!snap.exists() || !snap.data().items) return;
                            const remoteMap = { ...snap.data().items };
                            if (key in remoteMap) {
                                delete remoteMap[key];
                                transaction.set(ref, { items: remoteMap });
                            }
                        });
                    } else {
                        const snap = await getDoc(ref);
                        if (snap.exists() && snap.data().items) {
                            const remoteMap = { ...snap.data().items };
                            delete remoteMap[key];
                            await setDoc(ref, { items: remoteMap });
                        }
                    }
                }
            } catch (e) {}
            return true;
        },

        async syncRemoteLocationsToMap() {
            try {
                if (window.appDB && window.appDB.useFirebase && window.appDB.fs) {
                    const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                    const ref = doc(window.appDB.fs, 'global/data_locations');
                    const snap = await getDoc(ref);
                    if (snap.exists() && snap.data().items) {
                        const rawRemote = snap.data().items || {};
                        const cleanRemote = {};
                        Object.keys(rawRemote).forEach(k => {
                            const item = rawRemote[k];
                            if (!item || typeof item !== 'object') return;
                            const la = parseFloat(item.lat);
                            const lo = parseFloat(item.lon ?? item.lng);
                            if (isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 && (la !== 0 || lo !== 0)) {
                                cleanRemote[k] = { ...item, lat: la, lon: lo };
                            }
                        });
                        localStorage.setItem(CUSTOM_LOCATIONS_KEY, JSON.stringify(cleanRemote));
                        return cleanRemote;
                    }
                }
            } catch (e) {}
            return this.getCustomLocationsLocal();
        },

        // ─── 5. WEB PUSH NOTIFICATIONS & BOOKING ALERTS ───
        urlBase64ToUint8Array(base64String) {
            const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
            const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
            const rawData = atob(base64);
            const outputArray = new Uint8Array(rawData.length);
            for (let i = 0; i < rawData.length; ++i) {
                outputArray[i] = rawData.charCodeAt(i);
            }
            return outputArray;
        },

        getWebPushSupportInfo() {
            const ua = navigator.userAgent || '';
            const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
            const isStandalone = Boolean(
                (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
                window.navigator.standalone === true
            );
            const supported = Boolean(
                'Notification' in window &&
                'serviceWorker' in navigator &&
                'PushManager' in window
            );
            const permission = ('Notification' in window) ? Notification.permission : 'unsupported';
            return {
                supported,
                permission,
                isIos,
                isStandalone,
                needsHomeScreen: isIos && !isStandalone
            };
        },

        async _resolveAuthToken(explicitToken) {
            if (explicitToken) return explicitToken;
            try {
                if (window.appDB && typeof window.appDB.getIdToken === 'function') {
                    return await window.appDB.getIdToken();
                }
            } catch (_) {}
            return '';
        },

        async subscribeWebPush(tenantId, role = 'owner', authToken = null, opts = {}) {
            const info = this.getWebPushSupportInfo();
            if (!info.supported) {
                return { ok: false, reason: info.needsHomeScreen ? 'ios_home_screen_required' : 'unsupported', info };
            }
            if (!tenantId) {
                return { ok: false, reason: 'missing_tenant', info };
            }

            let perm = Notification.permission;
            if (perm === 'default' && opts.requestPermission !== false && !opts.silent) {
                try {
                    perm = await Notification.requestPermission();
                } catch (_) {}
            }
            if (perm !== 'granted') {
                return { ok: false, reason: perm === 'denied' ? 'permission_denied' : 'permission_default', info: this.getWebPushSupportInfo() };
            }

            try {
                const reg = await navigator.serviceWorker.register('sw.js');
                await navigator.serviceWorker.ready;
                const keyRes = await fetch('/api/push/vapid-public-key');
                const keyData = await keyRes.json().catch(() => null);
                if (!keyRes.ok || !keyData || !keyData.publicKey) {
                    return { ok: false, reason: 'vapid_key_unavailable', info: this.getWebPushSupportInfo() };
                }

                let sub = await reg.pushManager.getSubscription();
                const expectedKey = this.urlBase64ToUint8Array(keyData.publicKey);
                if (!sub) {
                    sub = await reg.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: expectedKey
                    });
                }

                const token = await this._resolveAuthToken(authToken);
                if (!token) {
                    return { ok: false, reason: 'auth_required', subscription: sub.toJSON(), info: this.getWebPushSupportInfo() };
                }

                const subJson = sub.toJSON();
                const saveRes = await fetch('/api/push/subscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        tenantId: String(tenantId),
                        role: String(role || 'owner'),
                        subscription: subJson,
                        userAgent: (navigator.userAgent || '').slice(0, 160)
                    })
                });
                const saveData = await saveRes.json().catch(() => null);
                if (!saveRes.ok || !saveData || !saveData.ok) {
                    return { ok: false, reason: (saveData && saveData.error) || 'subscribe_api_error', info: this.getWebPushSupportInfo() };
                }
                return { ok: true, count: saveData.count || 1, endpoint: subJson.endpoint, info: this.getWebPushSupportInfo() };
            } catch (e) {
                return { ok: false, reason: (e && e.message) || 'subscribe_failed', info: this.getWebPushSupportInfo() };
            }
        },

        async unsubscribeWebPush(tenantId, authToken = null) {
            let endpoint = '';
            try {
                if ('serviceWorker' in navigator) {
                    const reg = await navigator.serviceWorker.getRegistration('sw.js') || await navigator.serviceWorker.ready;
                    if (reg && reg.pushManager) {
                        const sub = await reg.pushManager.getSubscription();
                        if (sub) {
                            endpoint = sub.endpoint || '';
                            await sub.unsubscribe().catch(() => {});
                        }
                    }
                }
            } catch (_) {}

            const token = await this._resolveAuthToken(authToken);
            if (token && tenantId) {
                try {
                    const res = await fetch('/api/push/unsubscribe', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            tenantId: String(tenantId),
                            endpoint
                        })
                    });
                    const data = await res.json().catch(() => null);
                    return { ok: Boolean(res.ok && data && data.ok), count: data ? data.count : 0 };
                } catch (_) {}
            }
            return { ok: true, count: 0 };
        },

        async getWebPushStatus(tenantId, authToken = null) {
            const info = this.getWebPushSupportInfo();
            let subscribed = false;
            let endpoint = '';
            if (info.supported) {
                try {
                    const reg = await navigator.serviceWorker.getRegistration('sw.js') || await navigator.serviceWorker.ready;
                    if (reg && reg.pushManager) {
                        const sub = await reg.pushManager.getSubscription();
                        if (sub) {
                            subscribed = true;
                            endpoint = sub.endpoint || '';
                        }
                    }
                } catch (_) {}
            }
            let serverCount = 0;
            const token = await this._resolveAuthToken(authToken);
            if (token && tenantId) {
                try {
                    const res = await fetch('/api/push/status', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ tenantId: String(tenantId) })
                    });
                    const data = await res.json().catch(() => null);
                    if (res.ok && data && data.ok) {
                        serverCount = Number(data.count || 0);
                    }
                } catch (_) {}
            }
            return { ...info, subscribed, endpoint, serverCount };
        },

        async registerPushNotifications(tenantId, role) {
            postToNative('REGISTER_FCM', { tenantId, role });
            try {
                if ('serviceWorker' in navigator) {
                    await navigator.serviceWorker.register('sw.js').catch(() => {});
                }
                if ('Notification' in window && Notification.permission === 'default') {
                    await Notification.requestPermission().catch(() => {});
                }
                if ('Notification' in window && Notification.permission === 'granted' && tenantId) {
                    await this.subscribeWebPush(tenantId, role || 'owner', null, { silent: true }).catch(() => {});
                }
            } catch (e) {}
        },

        async sendNtfyPush({ topic, title, message, priority = 5, tags = ['scissors', 'bell'], clickUrl = '', delay = '', sequenceId = '' }) {
            const cleanTopic = String(topic || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
            if (!cleanTopic) return false;
            try {
                const payload = {
                    topic: cleanTopic,
                    title: String(title || '🔔 Новая запись!'),
                    message: String(message || ''),
                    priority: Number(priority) || 5,
                    tags: Array.isArray(tags) ? tags : ['scissors']
                };
                if (clickUrl) payload.click = clickUrl;
                if (delay !== undefined && delay !== null && delay !== '') {
                    payload.delay = typeof delay === 'number' ? String(Math.floor(delay)) : String(delay);
                }
                if (sequenceId) {
                    const cleanSeq = String(sequenceId).trim().replace(/[^a-zA-Z0-9_-]/g, '');
                    if (cleanSeq) payload.sequence_id = cleanSeq;
                }
                const res = await fetch('https://ntfy.sh', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                return res.ok;
            } catch (e) {
                console.warn('sendNtfyPush error:', e);
                return false;
            }
        },

        async cancelNtfyPush(topic, sequenceId) {
            const cleanTopic = String(topic || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
            const cleanSeq = String(sequenceId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
            if (!cleanTopic || !cleanSeq) return false;
            try {
                const res = await fetch(`https://ntfy.sh/${encodeURIComponent(cleanTopic)}/${encodeURIComponent(cleanSeq)}`, {
                    method: 'DELETE'
                });
                return res.ok;
            } catch (e) {
                console.warn('cancelNtfyPush error:', e);
                return false;
            }
        },

        resolveReminderMinutes(settingsObj) {
            if (!settingsObj || settingsObj.solo_reminder_minutes === undefined || settingsObj.solo_reminder_minutes === null || settingsObj.solo_reminder_minutes === '') {
                return 15;
            }
            const n = Number(settingsObj.solo_reminder_minutes);
            return Number.isFinite(n) && n >= 0 ? n : 15;
        },

        computeBookingStartMs(booking, settingsObj) {
            if (!booking || !booking.date || !booking.time) return NaN;
            const dMatch = String(booking.date).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
            const tMatch = String(booking.time).trim().match(/^(\d{1,2}):(\d{2})/);
            if (!dMatch || !tMatch) return NaN;

            const yr = parseInt(dMatch[1], 10);
            const mo = parseInt(dMatch[2], 10) - 1;
            const da = parseInt(dMatch[3], 10);
            const hh = parseInt(tMatch[1], 10);
            const mm = parseInt(tMatch[2], 10);
            const dt = new Date(yr, mo, da, hh, mm, 0, 0);
            if (isNaN(dt.getTime())) return NaN;

            // Match BookingLogic night-shift rule (e.g. open 10:00, close 02:00 -> 00:30 belongs to next calendar morning)
            const st = settingsObj || {};
            const parseHHMM = (str, defMin) => {
                const m = String(str || '').trim().match(/^(\d{1,2}):(\d{2})/);
                return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : defMin;
            };
            const openMins = parseHHMM(st.soloWorkStart || st.workStart || st.openTime, 10 * 60);
            const closeMins = parseHHMM(st.soloWorkEnd || st.workEnd || st.closeTime, 21 * 60);
            const slotMins = hh * 60 + mm;
            if (closeMins <= openMins && closeMins <= 4 * 60 && slotMins < openMins && hh <= 4) {
                dt.setDate(dt.getDate() + 1);
            }
            return dt.getTime();
        },

        _getReminderSchedKey(tenantId) {
            return `barber_ntfy_sched_v1_${String(tenantId || 'default').replace(/[^a-zA-Z0-9_-]/g, '')}`;
        },

        _readReminderSchedMap(tenantId) {
            try {
                const raw = localStorage.getItem(this._getReminderSchedKey(tenantId));
                const parsed = raw ? JSON.parse(raw) : {};
                return (parsed && typeof parsed === 'object') ? parsed : {};
            } catch (e) {
                return {};
            }
        },

        _writeReminderSchedMap(tenantId, map) {
            try {
                const cutoff = Date.now() - 2 * 86400000;
                const pruned = {};
                const keys = Object.keys(map || {}).slice(-200);
                keys.forEach(k => {
                    const entry = map[k];
                    if (entry && (!entry.remindAtMs || entry.remindAtMs > cutoff)) {
                        pruned[k] = entry;
                    }
                });
                localStorage.setItem(this._getReminderSchedKey(tenantId), JSON.stringify(pruned));
            } catch (e) {}
        },

        _bookingReminderSeqId(booking) {
            const cleanId = String((booking && booking.id) || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '');
            return `brem_${cleanId}`;
        },

        async scheduleSoloMasterReminder(tenantId, booking, settingsObj, opts) {
            if (!booking || !booking.id || booking.isBreak) {
                return { scheduled: false, reason: 'invalid_booking' };
            }
            let st = settingsObj;
            if (!st && window.appDB && window.appDB.getSettings) {
                try { st = await window.appDB.getSettings(); } catch (e) {}
            }
            if (booking.status === 'cancelled' || booking.status === 'completed') {
                await this.cancelSoloMasterReminder(tenantId, booking, st);
                return { scheduled: false, reason: 'inactive_status' };
            }

            const leadMin = this.resolveReminderMinutes(st);
            if (leadMin <= 0) {
                await this.cancelSoloMasterReminder(tenantId, booking, st);
                return { scheduled: false, reason: 'disabled' };
            }

            const apptMs = this.computeBookingStartMs(booking, st);
            if (!Number.isFinite(apptMs)) {
                return { scheduled: false, reason: 'invalid_datetime' };
            }

            const remindAtMs = apptMs - leadMin * 60 * 1000;
            const diffSec = Math.floor((remindAtMs - Date.now()) / 1000);
            const seqId = this._bookingReminderSeqId(booking);
            const title = `⏰ Через ${leadMin} мин клиент (${booking.time || ''})!`;
            const body = `${booking.name || 'Клиент'} (${booking.phone || 'без тел.'})\nУслуга: ${booking.service || 'Стрижка'}\nЗапись на ${booking.date || ''} в ${booking.time || ''}`;

            const bid = String(booking.id);
            const schedMap = this._readReminderSchedMap(tenantId);
            const existing = schedMap[bid];
            const skipSame = Boolean(opts && opts.skipIfSame);
            const sameTiming = Boolean(existing && existing.remindAtMs === remindAtMs && existing.leadMin === leadMin);
            const ntfyTopic = (st && st.solo_push_topic && st.solo_push_enabled !== false) ? String(st.solo_push_topic) : '';

            // Native Expo APK local offline alarm (works for any future date > 3 days too)
            const hasNative = Boolean(window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function');
            let nativeDone = Boolean(sameTiming && existing.nativeSent);
            if (hasNative && remindAtMs > Date.now() + 5000 && (!skipSame || !nativeDone)) {
                try {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'SCHEDULE_NOTIFICATION',
                        identifier: seqId,
                        title,
                        body,
                        triggerTimestampMs: remindAtMs
                    }));
                    nativeDone = true;
                } catch (e) {}
            }

            if (!ntfyTopic) {
                if (existing && existing.ntfyTopicSent) {
                    await this.cancelNtfyPush(existing.ntfyTopicSent, seqId).catch(() => {});
                }
                if (nativeDone) {
                    if (!sameTiming || !existing.nativeSent || (existing && existing.ntfyTopicSent)) {
                        schedMap[bid] = { remindAtMs, leadMin, ntfyTopicSent: '', nativeSent: true, updatedAt: Date.now() };
                        this._writeReminderSchedMap(tenantId, schedMap);
                    }
                } else if (existing) {
                    delete schedMap[bid];
                    this._writeReminderSchedMap(tenantId, schedMap);
                }
                return { scheduled: nativeDone, reason: 'ntfy_not_configured', remindAtMs, leadMin };
            }

            if (existing && existing.ntfyTopicSent && existing.ntfyTopicSent !== ntfyTopic) {
                await this.cancelNtfyPush(existing.ntfyTopicSent, seqId).catch(() => {});
            }

            // ntfy.sh supports delay from 10s up to 3 days (use 2-min margin below 3d)
            const MAX_NTFY_DELAY_SEC = 3 * 86400 - 120;
            if (diffSec < 10) {
                return { scheduled: false, reason: diffSec < 0 ? 'reminder_time_passed' : 'too_soon', remindAtMs, leadMin };
            }
            if (diffSec > MAX_NTFY_DELAY_SEC) {
                if (nativeDone && (!sameTiming || !existing.nativeSent)) {
                    schedMap[bid] = { remindAtMs, leadMin, ntfyTopicSent: '', nativeSent: true, updatedAt: Date.now() };
                    this._writeReminderSchedMap(tenantId, schedMap);
                }
                return { scheduled: false, reason: 'beyond_3d_limit', remindAtMs, leadMin };
            }

            if (skipSame && sameTiming && existing.ntfyTopicSent === ntfyTopic) {
                return { scheduled: true, reason: 'already_scheduled', remindAtMs, leadMin };
            }

            const base = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
            const clickUrl = `${base}barber.html?id=${encodeURIComponent(tenantId || '')}`;
            const ok = await this.sendNtfyPush({
                topic: ntfyTopic,
                title,
                message: body,
                priority: 5,
                tags: ['alarm_clock', 'scissors'],
                clickUrl,
                delay: Math.floor(remindAtMs / 1000),
                sequenceId: seqId
            });

            if (ok || nativeDone) {
                schedMap[bid] = {
                    remindAtMs,
                    leadMin,
                    ntfyTopicSent: ok ? ntfyTopic : (sameTiming ? existing.ntfyTopicSent || '' : ''),
                    nativeSent: nativeDone,
                    updatedAt: Date.now()
                };
                this._writeReminderSchedMap(tenantId, schedMap);
            }
            return { scheduled: ok, reason: ok ? 'queued_ntfy' : 'ntfy_failed', remindAtMs, leadMin };
        },

        async cancelSoloMasterReminder(tenantId, booking, settingsObj) {
            if (!booking || !booking.id) return false;
            const seqId = this._bookingReminderSeqId(booking);
            try {
                if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'CANCEL_NOTIFICATION',
                        identifier: seqId
                    }));
                }
            } catch (e) {}

            let st = settingsObj;
            if (!st && window.appDB && window.appDB.getSettings) {
                try { st = await window.appDB.getSettings(); } catch (e) {}
            }
            const bid = String(booking.id);
            const schedMap = this._readReminderSchedMap(tenantId);
            const topic = (st && st.solo_push_topic) || (schedMap[bid] && (schedMap[bid].ntfyTopicSent || schedMap[bid].topic)) || '';
            delete schedMap[bid];
            this._writeReminderSchedMap(tenantId, schedMap);

            if (topic) {
                return this.cancelNtfyPush(topic, seqId);
            }
            return true;
        },

        async sendBookingPushNotification(tenantId, booking, settingsObj) {
            const isCancel = booking && booking.status === 'cancelled';
            const title = isCancel ? '❌ Клиент отменил запись' : '✂️ Новая онлайн-запись!';
            const body = `${booking.name || 'Клиент'} (${booking.phone || '—'})\n${booking.service || 'Стрижка'} • ${booking.date || ''} в ${booking.time || ''}`;

            // 1. Notify Native Wrapper (React Native / Capacitor FCM Bridge)
            postToNative('SEND_FCM_PUSH', {
                tenantId,
                title,
                body,
                booking
            });

            // 2. Write push event to Firestore `tenants/{tenantId}/data/last_push`
            try {
                if (window.appDB && window.appDB.useFirebase && window.appDB.fs) {
                    const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                    const ref = doc(window.appDB.fs, `tenants/${tenantId}/data/last_push`);
                    await setDoc(ref, {
                        id: booking.id || String(Date.now()),
                        title,
                        body,
                        booking,
                        timestamp: Date.now()
                    });
                }
            } catch (e) {}

            // 3. Deliver real background Push to locked screen / over TikTok & Instagram via ntfy
            try {
                let st = settingsObj;
                if (!st && window.appDB && window.appDB.getSettings) {
                    st = await window.appDB.getSettings();
                }
                if (st && st.solo_push_topic && st.solo_push_enabled !== false) {
                    const base = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
                    const clickUrl = `${base}barber.html?id=${encodeURIComponent(tenantId)}`;
                    await this.sendNtfyPush({
                        topic: st.solo_push_topic,
                        title: isCancel ? `❌ Отмена записи (${booking.time || ''})` : `✂️ Новая запись на ${booking.time || ''}!`,
                        message: `${booking.name || 'Клиент'} (${booking.phone || 'без тел.'})\nУслуга: ${booking.service || 'Стрижка'}\nДата: ${booking.date || ''} в ${booking.time || ''}`,
                        priority: 5,
                        tags: isCancel ? ['x', 'scissors'] : ['scissors', 'bell'],
                        clickUrl
                    });
                }
            } catch (e) {}
        },

        vibrate(pattern) {
            try {
                if (navigator && typeof navigator.vibrate === 'function') {
                    navigator.vibrate(pattern || [200, 100, 200]);
                }
            } catch (e) {}
        },

        playNotificationSound() {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, ctx.currentTime);
                osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
                gain.gain.setValueAtTime(0.18, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.45);
            } catch (e) {}
        },

        playReminderSound() {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                const notes = [659.25, 880, 1046.5];
                notes.forEach((freq, i) => {
                    const t = ctx.currentTime + i * 0.16;
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, t);
                    gain.gain.setValueAtTime(0.22, t);
                    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(t);
                    osc.stop(t + 0.28);
                });
            } catch (e) {}
        },

        normalizeWhatsAppPhone(rawPhone, defaultCountryCode = '996') {
            const digits = String(rawPhone || '').replace(/\D/g, '');
            if (!digits || digits.length < 9 || /^0+$/.test(digits)) return '';
            if (digits === '996555000000' || digits === '555000000') return '';

            const defCc = String(defaultCountryCode || '996').replace(/\D/g, '') || '996';
            let normalized = digits;
            if (digits.length === 10 && digits.startsWith('0')) {
                normalized = defCc + digits.slice(1);
            } else if (digits.length === 9) {
                normalized = defCc + digits;
            } else if (digits.length === 11 && digits.startsWith('8')) {
                normalized = '7' + digits.slice(1);
            }

            if (normalized.length < 11 || normalized.length > 15) return '';
            return normalized;
        },

        findDormantClients(bookings, daysThreshold = 25, refDateIso) {
            const threshold = Number(daysThreshold) || 25;
            const BL = (typeof window !== 'undefined') ? window.BookingLogic : null;
            const todayIso = refDateIso || (BL && BL.getLocalIsoDate ? BL.getLocalIsoDate() : new Date().toISOString().split('T')[0]);
            const map = {};
            (Array.isArray(bookings) ? bookings : []).forEach(b => {
                if (!b || b.isBreak || b.status === 'cancelled') return;
                const waPhone = this.normalizeWhatsAppPhone(b.phone || b.clientPhone || '');
                if (!waPhone) return;
                const date = String(b.date || '');
                if (!date) return;
                if (!map[waPhone]) {
                    map[waPhone] = { name: b.name || b.clientName || 'Клиент', phone: b.phone || b.clientPhone || '', waPhone, lastDate: date, lastService: b.service || '', visits: 0, hasFuture: false };
                }
                const c = map[waPhone];
                c.visits++;
                if (date >= todayIso) c.hasFuture = true;
                if (date >= c.lastDate) {
                    c.lastDate = date;
                    c.name = b.name || b.clientName || c.name;
                    c.lastService = b.service || c.lastService;
                }
            });
            const todayMs = Date.parse(todayIso + 'T12:00:00Z');
            return Object.values(map)
                .map(c => ({ ...c, daysSince: Math.floor((todayMs - Date.parse(c.lastDate + 'T12:00:00Z')) / 86400000) }))
                .filter(c => !c.hasFuture && c.daysSince >= threshold)
                .sort((a, b) => b.daysSince - a.daysSince)
                .slice(0, 20);
        },

        buildDormantReminderWhatsAppUrl(client, ctx = {}) {
            const c = client || {};
            const lang = ctx.lang || 'ru';
            const name = c.name || '';
            const shop = ctx.shopName || 'BarberMap';
            const link = ctx.bookingUrl ? `\n${ctx.bookingUrl}` : '';
            const T = {
                ru: `Здравствуйте, ${name}! Это ${shop}. Прошло уже больше месяца с вашего последнего визита — пора освежить стрижку. Запишитесь на удобное время:${link}`,
                kg: `Саламатсызбы, ${name}! Бул ${shop}. Акыркы келгениңизге бир айдан ашты — чачты жаңыртууга убакыт болду. Ыңгайлуу убакытка жазылыңыз:${link}`,
                uz: `Assalomu alaykum, ${name}! Bu ${shop}. Oxirgi tashrifingizdan bir oydan oshdi — soch turmagini yangilash vaqti keldi. Qulay vaqtga yoziling:${link}`,
                kz: `Сәлеметсіз бе, ${name}! Бұл ${shop}. Соңғы келгеніңізге бір айдан асты — шашты жаңартатын уақыт болды. Ыңғайлы уақытқа жазылыңыз:${link}`,
                en: `Hi ${name}! This is ${shop}. It's been over a month since your last visit — time for a fresh cut. Book a time that suits you:${link}`
            };
            const text = T[lang] || T.ru;
            return `https://wa.me/${c.waPhone || ''}?text=${encodeURIComponent(text)}`;
        },
        buildWhatsAppBookingMessage(booking, opts = {}) {
            const b = booking || {};
            const lang = String(opts.lang || 'kg').toLowerCase();
            const rawName = String(b.name || b.clientName || '').trim();
            const isGenericName = !rawName || /^(клиент|кардар|client)$/i.test(rawName);
            const shopLabel = String(opts.shopName || b.shopName || opts.masterName || b.masterName || 'BarberMap').trim();
            const masterName = String(opts.masterName || b.masterName || '').trim();
            const srvName = String(b.service || b.serviceName || '').trim();

            let priceText = String(opts.priceFormatted || '').trim();
            if (!priceText && Number(b.price) > 0) {
                const c = b.currency || 'KGS';
                if (typeof window !== 'undefined' && window.BarberCurrency && window.BarberCurrency.format) {
                    priceText = window.BarberCurrency.format(b.price, c, false, c);
                } else {
                    priceText = `${b.price} ${c === 'KGS' ? 'сом' : c}`;
                }
            }

            let dateText = String(b.date || '').trim();
            const dm = dateText.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (dm) dateText = `${dm[3]}.${dm[2]}.${dm[1]}`;
            const timeText = String(b.time || '').trim();

            const cityPart = String(opts.city || '').trim();
            const addrPart = String(opts.address || '').trim();
            const isPlaceholder = !addrPart || addrPart === 'Адрес указан на карте' || addrPart === 'Точка с карты Super Admin';
            const locationText = (!isPlaceholder && cityPart && !addrPart.toLowerCase().includes(cityPart.toLowerCase()))
                ? `${cityPart}, ${addrPart}`
                : (!isPlaceholder ? addrPart : cityPart);

            const lines = [];
            if (lang === 'ru') {
                lines.push(isGenericName ? 'Здравствуйте! ✂️' : `Здравствуйте, ${rawName}! ✂️`);
                lines.push(opts.isSolo
                    ? `Вы записаны к мастеру «${shopLabel}»:`
                    : `Вы записаны в «${shopLabel}»:`);
                if (!opts.isSolo && masterName && masterName !== 'Любой') lines.push(`👤 Мастер: ${masterName}`);
                if (srvName) lines.push(`💈 Услуга: ${srvName}${priceText ? ' — ' + priceText : ''}`);
                if (dateText || timeText) lines.push(`📅 Дата: ${dateText}${timeText ? ' • 🕒 Время: ' + timeText : ''}`);
                if (locationText) lines.push(`📍 Адрес: ${locationText}`);
                if (opts.bookingUrl) lines.push(`🔗 Онлайн-запись: ${opts.bookingUrl}`);
                lines.push('');
                lines.push('Ждём вас к назначенному времени! 🤝');
            } else if (lang === 'uz') {
                lines.push(isGenericName ? 'Assalomu alaykum! ✂️' : `Assalomu alaykum, ${rawName}! ✂️`);
                lines.push(opts.isSolo
                    ? `Siz «${shopLabel}» ustasiga yozildingiz:`
                    : `Siz «${shopLabel}» barbershopiga yozildingiz:`);
                if (!opts.isSolo && masterName && !/^(любой|istalgan|каалаган)$/i.test(masterName)) {
                    lines.push(`👤 Usta: ${masterName}`);
                }
                if (srvName) lines.push(`💈 Xizmat: ${srvName}${priceText ? ' — ' + priceText : ''}`);
                if (dateText || timeText) lines.push(`📅 Sana: ${dateText}${timeText ? ' • 🕒 Vaqt: ' + timeText : ''}`);
                if (locationText) lines.push(`📍 Manzil: ${locationText}`);
                if (opts.bookingUrl) lines.push(`🔗 Onlayn yozilish: ${opts.bookingUrl}`);
                lines.push('');
                lines.push('Belgilangan vaqtda kutamiz! 🤝');
            } else if (lang === 'kz') {
                lines.push(isGenericName ? 'Сәлеметсіз бе! ✂️' : `Сәлеметсіз бе, ${rawName}! ✂️`);
                lines.push(opts.isSolo
                    ? `Сіз «${shopLabel}» шеберіне жазылдыңыз:`
                    : `Сіз «${shopLabel}» барбершопына жазылдыңыз:`);
                if (!opts.isSolo && masterName && !/^(любой|кез келген|каалаган)$/i.test(masterName)) {
                    lines.push(`👤 Шебер: ${masterName}`);
                }
                if (srvName) lines.push(`💈 Қызмет: ${srvName}${priceText ? ' — ' + priceText : ''}`);
                if (dateText || timeText) lines.push(`📅 Күні: ${dateText}${timeText ? ' • 🕒 Уақыты: ' + timeText : ''}`);
                if (locationText) lines.push(`📍 Мекенжайы: ${locationText}`);
                if (opts.bookingUrl) lines.push(`🔗 Онлайн-жазылу: ${opts.bookingUrl}`);
                lines.push('');
                lines.push('Белгіленген уақытта күтеміз! 🤝');
            } else {
                lines.push(isGenericName ? 'Саламатсызбы! ✂️' : `Саламатсызбы, ${rawName}! ✂️`);
                lines.push(opts.isSolo
                    ? `Сиз «${shopLabel}» чеберине жазылдыңыз:`
                    : `Сиз «${shopLabel}» барбершопуна жазылдыңыз:`);
                if (!opts.isSolo && masterName && !/^(любой|каалаган)$/i.test(masterName)) {
                    lines.push(`👤 Чебер: ${masterName}`);
                }
                if (srvName) lines.push(`💈 Кызмат: ${srvName}${priceText ? ' — ' + priceText : ''}`);
                if (dateText || timeText) lines.push(`📅 Күнү: ${dateText}${timeText ? ' • 🕒 Саат: ' + timeText : ''}`);
                if (locationText) lines.push(`📍 Дарек: ${locationText}`);
                if (opts.bookingUrl) lines.push(`🔗 Онлайн-жазуу: ${opts.bookingUrl}`);
                lines.push('');
                lines.push('Белгиленген убакытта күтөбүз! 🤝');
            }
            return lines.join('\n');
        },

        openBookingWhatsAppChat(booking, opts = {}) {
            const inferredCode = opts.defaultCountryCode
                || (opts.lang === 'uz' ? '998' : (opts.lang === 'kz' ? '7' : '996'));
            const cleanPhone = this.normalizeWhatsAppPhone(booking && (booking.phone || booking.clientPhone), inferredCode);
            const text = this.buildWhatsAppBookingMessage(booking, opts);
            if (!cleanPhone) {
                return { opened: false, reason: 'no_phone', cleanPhone: '', url: '', text };
            }
            const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
            let opened = false;
            try {
                const win = window.open(url, '_blank');
                if (win && !win.closed) {
                    opened = true;
                } else {
                    window.location.href = url;
                    opened = true;
                }
            } catch (e) {
                try {
                    window.location.href = url;
                    opened = true;
                } catch (e2) {}
            }
            return { opened, reason: opened ? 'ok' : 'failed', cleanPhone, url, text };
        },

        async showLocalNotification(title, body, opts) {
            const safeTitle = title || '✂️ Новая запись!';
            const safeBody = body || '';
            try {
                if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'LOCAL_NOTIFICATION',
                        title: safeTitle,
                        body: safeBody
                    }));
                }
            } catch (e) {}

            try {
                if (!('Notification' in window) || Notification.permission !== 'granted') return;
                const notifOpts = {
                    body: safeBody,
                    icon: 'assets/pwa-icon-192.png',
                    badge: 'assets/pwa-icon-192.png',
                    vibrate: [200, 100, 200, 100, 300],
                    requireInteraction: true,
                    renotify: true,
                    tag: (opts && opts.tag) || ('barber_notif_' + Date.now()),
                    data: { url: (opts && opts.url) || 'barber.html' }
                };
                if ('serviceWorker' in navigator) {
                    const reg = await navigator.serviceWorker.getRegistration();
                    if (reg && reg.showNotification) {
                        await reg.showNotification(safeTitle, notifOpts);
                        return;
                    }
                }
                new Notification(safeTitle, notifOpts);
            } catch (e) {}
        },

        /**
         * Shared Stage-1 Partner Email Binding Banner & Modal for legacy PIN-only tenants.
         * Used on admin.html (owner) and barber.html (master) without duplicating markup/logic.
         */
        mountPartnerEmailBindBanner(opts) {
            const cfg = opts || {};
            const tenant = cfg.tenantRecord;
            if (!tenant || !tenant.id) return null;
            const boundEmail = window.appDB && window.appDB.normalizeEmail
                ? window.appDB.normalizeEmail(tenant.ownerEmail)
                : String(tenant.ownerEmail || '').trim().toLowerCase();
            if (boundEmail && boundEmail.includes('@')) return null;

            const existingBanner = document.getElementById('partner-bind-email-banner');
            if (existingBanner) existingBanner.remove();

            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            const shopLabel = esc(tenant.shopName || ((cfg.role === 'master') ? `Мастер #${tenant.id}` : `Салон #${tenant.id}`));

            const banner = document.createElement('div');
            banner.id = 'partner-bind-email-banner';
            banner.style.cssText = 'background:linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%);border:1.5px solid #f59e0b;border-radius:16px;padding:14px 18px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;box-shadow:0 4px 14px rgba(245,158,11,0.12);';
            banner.innerHTML = `
                <div style="display:flex;align-items:center;gap:12px;min-width:230px;flex:1;">
                    <div style="width:40px;height:40px;border-radius:12px;background:#fef08a;color:#92400e;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">🔐</div>
                    <div>
                        <div style="font-size:13.5px;font-weight:800;color:#78350f;margin-bottom:2px;">Привяжите Email и пароль к «${shopLabel}»</div>
                        <div style="font-size:12px;color:#92400e;line-height:1.35;">Скоро вход по старому 4-значному PIN будет закрыт. Привяжите Gmail за 10 секунд, чтобы защитить свой кабинет.</div>
                    </div>
                </div>
                <button type="button" id="partner-bind-email-open-btn" style="background:#0c192c;color:#ffffff;border:none;border-radius:11px;padding:10px 16px;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;box-shadow:0 4px 10px rgba(12,25,44,0.18);">
                    Привязать Email →
                </button>
            `;

            const beforeEl = cfg.insertBeforeSelector ? document.querySelector(cfg.insertBeforeSelector) : null;
            const hostEl = cfg.mountTargetSelector ? document.querySelector(cfg.mountTargetSelector) : null;
            if (beforeEl && beforeEl.parentNode) {
                beforeEl.parentNode.insertBefore(banner, beforeEl);
            } else if (hostEl) {
                hostEl.prepend(banner);
            } else {
                document.body.prepend(banner);
            }

            let modal = document.getElementById('partner-bind-email-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'partner-bind-email-modal';
                modal.style.cssText = 'position:fixed;inset:0;background:rgba(12,25,44,0.68);backdrop-filter:blur(4px);z-index:10050;display:none;align-items:center;justify-content:center;padding:16px;';
                modal.innerHTML = `
                    <div style="background:#ffffff;border-radius:20px;max-width:420px;width:100%;padding:24px;box-shadow:0 20px 50px rgba(12,25,44,0.28);position:relative;">
                        <button type="button" id="pb-close-btn" aria-label="Закрыть" style="position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:999px;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
                        <div style="width:46px;height:46px;border-radius:14px;background:#fef3c7;color:#92400e;display:flex;align-items:center;justify-content:center;font-size:22px;margin-bottom:12px;">🔐</div>
                        <h3 style="margin:0 0 6px;font-size:18px;font-weight:800;color:#0c192c;">Защита кабинета по Email</h3>
                        <p style="margin:0 0 14px;font-size:13px;color:#475569;line-height:1.45;">Привяжите ваш <b>Google-аккаунт</b> в 1 клик или укажите Gmail и пароль (минимум 6 символов). Сразу после сохранения вы сможете входить без PIN.</p>
                        <button type="button" id="pb-google-btn" style="width:100%;height:44px;border-radius:12px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;font-size:13.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:12px;">
                            <svg width="17" height="17" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                            <span>Привязать через Google</span>
                        </button>
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;color:#94a3b8;font-size:11.5px;font-weight:700;"><span style="flex:1;height:1px;background:#e2e8f0;"></span><span>или</span><span style="flex:1;height:1px;background:#e2e8f0;"></span></div>
                        <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:4px;">Ваш Email (Gmail)</label>
                        <input type="email" id="pb-email-input" placeholder="barber@gmail.com" autocomplete="email" style="width:100%;box-sizing:border-box;padding:11px 13px;border-radius:11px;border:1.5px solid #cbd5e1;font-size:14px;margin-bottom:10px;outline:none;">
                        <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:4px;">Пароль (мин. 6 знаков)</label>
                        <input type="password" id="pb-pass-input" placeholder="Минимум 6 символов" autocomplete="new-password" style="width:100%;box-sizing:border-box;padding:11px 13px;border-radius:11px;border:1.5px solid #cbd5e1;font-size:14px;margin-bottom:12px;outline:none;">
                        <p id="pb-err" style="display:none;margin:0 0 10px;padding:9px 11px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:12.5px;font-weight:700;"></p>
                        <button type="button" id="pb-submit-btn" style="width:100%;padding:12px 16px;border-radius:12px;border:none;background:#0c192c;color:#ffffff;font-size:14px;font-weight:800;cursor:pointer;">Сохранить и привязать Email</button>
                    </div>
                `;
                document.body.appendChild(modal);
                const closeModal = () => { modal.style.display = 'none'; };
                modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
                modal.querySelector('#pb-close-btn').addEventListener('click', closeModal);
            }

            const openBtn = banner.querySelector('#partner-bind-email-open-btn');
            const emailEl = modal.querySelector('#pb-email-input');
            const passEl = modal.querySelector('#pb-pass-input');
            const errEl = modal.querySelector('#pb-err');
            const submitBtn = modal.querySelector('#pb-submit-btn');
            const googleBtn = modal.querySelector('#pb-google-btn');

            if (googleBtn) {
                googleBtn.onclick = async () => {
                    errEl.style.display = 'none';
                    if (!window.appDB || !window.appDB.signInPartnerWithGoogle) {
                        errEl.textContent = 'Модуль авторизации ещё загружается. Повторите через 2 секунды.';
                        errEl.style.display = 'block';
                        return;
                    }
                    googleBtn.disabled = true;
                    const oldHtml = googleBtn.innerHTML;
                    googleBtn.textContent = '⏳ Подключаем Google...';
                    try {
                        const user = await window.appDB.signInPartnerWithGoogle();
                        if (!user) return;
                        const updated = await window.appDB.bindEmailToTenant(tenant.id, user);
                        await this.saveSession({
                            role: cfg.role || tenant.role || 'owner',
                            tenantId: String(tenant.id),
                            shopName: updated.shopName || tenant.shopName || '',
                            ownerEmail: updated.ownerEmail,
                            ownerUid: updated.ownerUid
                        });
                        modal.style.display = 'none';
                        banner.remove();
                        if (typeof cfg.onBound === 'function') cfg.onBound(updated);
                        alert(`✅ Google-аккаунт ${updated.ownerEmail} привязан к кабинету #${tenant.id}!`);
                    } catch (err) {
                        errEl.textContent = (err && err.message) ? err.message : 'Не удалось привязать Google-аккаунт.';
                        errEl.style.display = 'block';
                    } finally {
                        googleBtn.disabled = false;
                        googleBtn.innerHTML = oldHtml;
                    }
                };
            }

            openBtn.addEventListener('click', () => {
                errEl.style.display = 'none';
                if (!emailEl.value && tenant.email && String(tenant.email).includes('@')) {
                    emailEl.value = String(tenant.email).trim();
                }
                modal.style.display = 'flex';
            });

            submitBtn.onclick = async () => {
                errEl.style.display = 'none';
                const email = (emailEl.value || '').trim();
                const pass = passEl.value || '';
                if (!window.appDB || !window.appDB.registerOrSignInWithEmail) {
                    errEl.textContent = 'Модуль авторизации ещё загружается. Повторите через 2 секунды.';
                    errEl.style.display = 'block';
                    return;
                }
                submitBtn.disabled = true;
                const oldLabel = submitBtn.textContent;
                submitBtn.textContent = '⏳ Привязываем Email...';
                try {
                    const { user } = await window.appDB.registerOrSignInWithEmail(email, pass);
                    const updated = await window.appDB.bindEmailToTenant(tenant.id, user);
                    await this.saveSession({
                        role: cfg.role || tenant.role || 'owner',
                        tenantId: String(tenant.id),
                        shopName: updated.shopName || tenant.shopName || '',
                        ownerEmail: updated.ownerEmail,
                        ownerUid: updated.ownerUid
                    });
                    modal.style.display = 'none';
                    banner.remove();
                    if (typeof cfg.onBound === 'function') cfg.onBound(updated);
                    alert(`✅ Email ${updated.ownerEmail} привязан к кабинету #${tenant.id}!\n\nТеперь вы можете входить по Email и паролю с любого устройства.`);
                } catch (err) {
                    errEl.textContent = (err && err.message) ? err.message : 'Не удалось привязать Email.';
                    errEl.style.display = 'block';
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.textContent = oldLabel;
                }
            };
            return banner;
        }
    };

    window.BarberMobileBridge = BarberMobileBridge;
})();
