// Barber Real-time Database Layer (Hybrid Firebase / LocalStorage SaaS Model)

window.escapeHTML = function(str) {
    if(typeof str !== 'string' || !str) return str;
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag])
    );
};
class BarberDB {
    constructor() {
        this.listeners = new Map();
        
        // Multi-tenant configuration
        const urlParams = new URLSearchParams(window.location.search);
        let urlTenant = urlParams.get('shop') || urlParams.get('id') || urlParams.get('tgWebAppStartParam');

        // Parse Telegram location hash (#tgWebAppData=...&tgWebAppStartParam=...)
        if (!urlTenant && window.location.hash) {
            try {
                const hashParams = new URLSearchParams(window.location.hash.substring(1));
                urlTenant = hashParams.get('tgWebAppStartParam') || hashParams.get('startapp') || hashParams.get('start_param');
            } catch(e) {}
        }

        // Check Telegram WebApp SDK start_param fallback
        if (!urlTenant && typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe) {
            const tgStart = window.Telegram.WebApp.initDataUnsafe.start_param;
            if (tgStart) {
                urlTenant = tgStart.replace(/^shop_/, '');
            }
        }

        const urlShopName = urlParams.get('shopName') || '';
        this.rawUrlTenant = urlTenant || '';
        this.urlShopName = urlShopName;

        if (urlTenant) {
            try {
                const globalTenants = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]');
                urlTenant = this._resolveTenantIdFromCatalog(urlTenant, urlShopName, globalTenants);
            } catch (e) {}
            this.tenantId = urlTenant;
            try { localStorage.setItem('tenant_id', urlTenant); } catch(e) {}
        } else {
            this.tenantId = localStorage.getItem('tenant_id') || 'markazibarbershop1';
        }
        this.useFirebase = false;
        this.fs = null; // Firestore reference
        
        this.collections = {
            bookings: 'barber_bookings',
            masters: 'barber_masters',
            services: 'barber_services',
            settings: 'barber_settings',
            products: 'barber_products',
            reviews: 'barber_reviews'
        };
        
        // Support cross-tab sync for LocalStorage mode
        window.addEventListener('storage', (e) => {
            if(!this.useFirebase && e.key && e.key.startsWith(this.tenantId)) {
                const type = e.key.replace(this.tenantId + '_', '');
                this._notifyListeners(type);
            }
        });
        
        this.initPromise = this._initFirebase();
    }
    
    _resolveTenantIdFromCatalog(rawTenant, urlShopName, tenantsList) {
        if (!rawTenant || !Array.isArray(tenantsList) || tenantsList.length === 0) return rawTenant;
        const rawStr = String(rawTenant).trim();
        const shopStr = String(urlShopName || '').trim();
        const shopLower = shopStr.toLowerCase();

        // 1. Exact tenant ID match
        const exact = tenantsList.find(t => String(t.id) === rawStr);
        if (exact && exact.id) return String(exact.id);

        // 2. Bound catalogId match
        const byCat = tenantsList.find(t => t.catalogId && String(t.catalogId) === rawStr);
        if (byCat && byCat.id) return String(byCat.id);

        // 3. URL shopName matches a tenant ID (e.g. ?id=shop_179...&shopName=0203) or tenant shopName
        if (shopStr) {
            const byShopId = tenantsList.find(t => String(t.id) === shopStr);
            if (byShopId && byShopId.id) return String(byShopId.id);

            const byShopTitle = tenantsList.find(t => t.shopName && String(t.shopName).trim().toLowerCase() === shopLower);
            if (byShopTitle && byShopTitle.id) return String(byShopTitle.id);
        }

        // 4. Check custom map locations & BARBERSHOPS_DATA for point name matching tenant ID or shopName
        try {
            const customLocs = JSON.parse(localStorage.getItem('barber_custom_map_locations') || '{}');
            const locObj = customLocs[rawStr] || (Array.isArray(window.BARBERSHOPS_DATA) ? window.BARBERSHOPS_DATA.find(s => String(s.id) === rawStr) : null);
            if (locObj && locObj.name) {
                const locName = String(locObj.name).trim();
                const locLower = locName.toLowerCase();
                const byLocId = tenantsList.find(t => String(t.id) === locName);
                if (byLocId && byLocId.id) return String(byLocId.id);

                const byLocTitle = tenantsList.find(t => t.shopName && String(t.shopName).trim().toLowerCase() === locLower);
                if (byLocTitle && byLocTitle.id) return String(byLocTitle.id);
            }
        } catch (e) {}

        return rawStr;
    }

    async _initFirebase() {
        const configStr = `{
            "apiKey": "AIzaSyDQvE3XhMCae6rmpYMhmTA057KG0CuT0t4",
            "authDomain": "barberuz-1a897.firebaseapp.com",
            "projectId": "barberuz-1a897",
            "storageBucket": "barberuz-1a897.firebasestorage.app",
            "messagingSenderId": "69731333006",
            "appId": "1:69731333006:web:0ab8c1feefa9b76234eadf",
            "measurementId": "G-ZW0TBKREBH"
        }`;
        
        // Timeout: if Firebase doesn't connect in 5s, fall back to localStorage
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Firebase connection timeout (5s)')), 5000));
        
        try {
            const firebaseInit = (async () => {
                // Parallel ESM load cuts Firebase cold boot time nearly in half
                const [appMod, fsMod] = await Promise.all([
                    import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js'),
                    import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js')
                ]);
                const { initializeApp } = appMod;
                const { getFirestore, doc, setDoc, getDoc, onSnapshot, runTransaction, increment } = fsMod;
                this.fsTools = { doc, setDoc, getDoc, onSnapshot, runTransaction, increment };
                
                const config = JSON.parse(configStr);
                this.firebaseApiKey = config.apiKey;
                const app = initializeApp(config);
                this.fs = getFirestore(app);
                this.app = app;
                this.useFirebase = true;

                // Only block initPromise on global/saas lookup when opening a non-numeric catalog URL
                // that has not yet been resolved to a numeric tenant ID.
                const syncGlobalTenants = async () => {
                    try {
                        const testRef = doc(this.fs, `global/saas`);
                        const testSnap = await Promise.race([
                            getDoc(testRef),
                            new Promise((_, rej) => setTimeout(() => rej(new Error('Firestore read timeout')), 4500))
                        ]);
                        if (testSnap && testSnap.exists() && Array.isArray(testSnap.data().tenants)) {
                            const remoteTenants = testSnap.data().tenants;
                            try { localStorage.setItem('global_saas_tenants', JSON.stringify(remoteTenants)); } catch (e) {}
                            const resolved = this._resolveTenantIdFromCatalog(this.rawUrlTenant || this.tenantId, this.urlShopName, remoteTenants);
                            if (resolved && resolved !== this.tenantId) {
                                this.tenantId = String(resolved);
                                try { localStorage.setItem('tenant_id', this.tenantId); } catch (e) {}
                            }
                        }
                    } catch (_) {}
                };

                const needsCatalogResolution = Boolean(this.rawUrlTenant) && !/^\d+$/.test(String(this.tenantId || ''));
                if (needsCatalogResolution) {
                    await syncGlobalTenants();
                } else {
                    syncGlobalTenants();
                }
                
                console.log("Firebase SaaS Connected (Tenant:", this.tenantId, ")");
                setTimeout(() => { this.trackSitePageView(); }, 350);
            })();
            
            await Promise.race([firebaseInit, timeout]);
        } catch(e) {
            this.useFirebase = false;
            console.warn("⚠️ Firebase offline/timeout. Using localStorage.", e.message);
        }
    }

    getCachedSync(type, fallback = null) {
        try {
            const raw = localStorage.getItem(`${this.tenantId}_${type}_cache`)
                || localStorage.getItem(`${this.tenantId}_${type}`)
                || ((this.tenantId === '1' || this.tenantId === 'markazibarbershop1') ? localStorage.getItem(type) : null);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        } catch (e) {
            return fallback;
        }
    }

    async _get(type, fallback = []) {
        await this.initPromise;
        if (this.useFirebase) {
            try {
                const docRef = this.fsTools.doc(this.fs, `tenants/${this.tenantId}/data/${type}`);
                const snap = await Promise.race([
                    this.fsTools.getDoc(docRef),
                    new Promise((_, rej) => setTimeout(() => rej(new Error('Read timeout')), 5000))
                ]);
                if (snap.exists()) {
                    const data = snap.data().items || fallback;
                    // Cache to localStorage for offline fallback
                    try { localStorage.setItem(`${this.tenantId}_${type}_cache`, JSON.stringify(data)); } catch(e) {}
                    return data;
                }
                return fallback;
            } catch(e) {
                console.warn('⚠️ Firebase read failed, trying localStorage cache:', e.message);
                let cached = localStorage.getItem(`${this.tenantId}_${type}_cache`) || localStorage.getItem(`${this.tenantId}_${type}`);
                if (!cached && (this.tenantId === '1' || this.tenantId === 'markazibarbershop1')) {
                    cached = localStorage.getItem(type);
                }
                return cached ? JSON.parse(cached) : fallback;
            }
        } else {
            return new Promise(resolve => {
                setTimeout(() => {
                    let d = localStorage.getItem(`${this.tenantId}_${type}`);
                    if (!d && (this.tenantId === '1' || this.tenantId === 'markazibarbershop1')) {
                        d = localStorage.getItem(type); // Backward compatibility only for default legacy tenant
                    }
                    resolve(d ? JSON.parse(d) : fallback);
                }, 50);
            });
        }
    }


    async _save(type, data) {
        await this.initPromise;
        if (this.useFirebase) {
            try {
                const docRef = this.fsTools.doc(this.fs, `tenants/${this.tenantId}/data/${type}`);
                // Timeout for save — if it takes too long, save locally as fallback
                await Promise.race([
                    this.fsTools.setDoc(docRef, { items: data }),
                    new Promise((_, rej) => setTimeout(() => rej(new Error('Save timeout')), 5000))
                ]);
                return true;
            } catch(e) {
                console.warn('⚠️ Firebase save failed, saving to localStorage:', e.message);
                localStorage.setItem(`${this.tenantId}_${type}`, JSON.stringify(data));
                this._notifyListeners(type);
                return true;
            }
        } else {
            localStorage.setItem(`${this.tenantId}_${type}`, JSON.stringify(data));
            this._notifyListeners(type); // Notify own tab as well
            return true;
        }
    }

    async subscribe(type, callback) {
        await this.initPromise;
        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }
        this.listeners.get(type).add(callback);

        if (this.useFirebase) {
            const docRef = this.fsTools.doc(this.fs, `tenants/${this.tenantId}/data/${type}`);
            this.fsTools.onSnapshot(docRef, (doc) => {
                let data;
                if (doc.exists()) {
                    data = doc.data().items;
                    // If items is undefined/null, determine fallback by type
                    if (data === undefined || data === null) {
                        data = (type === this.collections.settings) ? {} : [];
                    }
                } else {
                    data = (type === this.collections.settings) ? {} : [];
                }
                try { localStorage.setItem(`${this.tenantId}_${type}_cache`, JSON.stringify(data)); } catch (e) {}
                this.listeners.get(type).forEach(cb => cb(data));
            }, (error) => {
                console.warn('⚠️ onSnapshot error for', type, error.message);
            });
        } else {
            this._get(type).then(data => callback(data));
        }
    }

    async _notifyListeners(type) {
        if (this.listeners.has(type)) {
            this._get(type).then(data => {
                this.listeners.get(type).forEach(cb => cb(data));
            });
        }
    }

    // Specific Getters
    async getBookings() { return this._get(this.collections.bookings, []); }
    async getMasters() { return this._get(this.collections.masters, []); } 
    async getServices() { return this._get(this.collections.services, []); }
    async getSettings() { return this._get(this.collections.settings, {}); }
    async getProducts() { return this._get(this.collections.products, []); }
    async getReviews() { return this._get(this.collections.reviews, []); }

    // Specific Setters
    async saveBookings(data) { return this._save(this.collections.bookings, data); }
    _sanitizeBookingEntry(entry) {
        const o = { ...entry };
        if (typeof o.name === 'string') o.name = window.escapeHTML(o.name.trim());
        if (typeof o.phone === 'string') o.phone = window.escapeHTML(o.phone.trim());
        if (o.comment && typeof o.comment === 'string') o.comment = window.escapeHTML(o.comment);
        if (!o.timestamp) o.timestamp = new Date().toISOString();
        return o;
    }

    /**
     * Атомарное добавление записи: проверка слота совпадает с UI + транзакция Firestore против гонок.
     */
    async commitNewBooking(rawEntry, ctx) {
        await this.initPromise;
        const BL = typeof window !== 'undefined' ? window.BookingLogic : null;
        if (!BL) throw Object.assign(new Error('BookingLogic module missing'), { code: 'NO_LOGIC' });

        const type = this.collections.bookings;
        const safe = this._sanitizeBookingEntry(rawEntry);
        const cand = {
            date: safe.date,
            time: safe.time,
            masterId: safe.masterId,
            serviceKey: safe.serviceKey,
            duration: safe.duration,
            isBreak: Boolean(safe.isBreak),
            name: safe.name,
            phone: safe.phone
        };

        if (!ctx || !ctx.masters || !ctx.services || !ctx.settings) {
            throw Object.assign(new Error('commitNewBooking requires ctx: { masters, services, settings }'), { code: 'BAD_CTX' });
        }

        if (!this.useFirebase) {
            const all = await this.getBookings();
            const err = BL.validateNewBooking(all, cand, ctx);
            if (err) {
                const e = err === 'SLOT_TAKEN'
                    ? new Error('Выбранное время только что заняли.')
                    : new Error(typeof err === 'string' ? err : 'Не удалось создать запись');
                e.code = err;
                throw e;
            }

            // Умная групповая бронь: 1-я и 2-я запись подтверждаются сразу, 3-я и 4-я требуют подтверждения админа
            const activeCount = BL.getActiveBookingsForPhone(all.filter(b => b && !b.isBreak), safe.phone).length;
            if (activeCount >= 2 && !ctx.allowAdminBypass && !safe.isBreak) {
                safe.status = 'pending_confirmation';
                safe.isGroupBooking = true;
                safe.groupIndex = activeCount + 1;
            } else if (!safe.status) {
                safe.status = 'confirmed';
            }

            all.push(safe);
            await this._save(type, all);
            return { ok: true, items: all, entry: safe };
        }

        const docRef = this.fsTools.doc(this.fs, `tenants/${this.tenantId}/data/${type}`);
        let committedItems = [];

        await this.fsTools.runTransaction(this.fs, async (transaction) => {
            const snap = await transaction.get(docRef);
            let items = snap.exists() ? (snap.data().items || []) : [];
            if (!Array.isArray(items)) items = [];

            const err = BL.validateNewBooking(items, cand, ctx);
            if (err) {
                const e = err === 'SLOT_TAKEN'
                    ? new Error('Выбранное время только что заняли.')
                    : new Error(typeof err === 'string' ? err : 'Не удалось создать запись');
                e.code = err;
                throw e;
            }

            const activeCount = BL.getActiveBookingsForPhone(items.filter(b => b && !b.isBreak), safe.phone).length;
            if (activeCount >= 2 && !ctx.allowAdminBypass && !safe.isBreak) {
                safe.status = 'pending_confirmation';
                safe.isGroupBooking = true;
                safe.groupIndex = activeCount + 1;
            } else if (!safe.status) {
                safe.status = 'confirmed';
            }

            committedItems = [...items, safe];
            transaction.set(docRef, { items: committedItems });
        });

        try { localStorage.setItem(`${this.tenantId}_${type}_cache`, JSON.stringify(committedItems)); } catch (e) {}
        return { ok: true, items: committedItems, entry: safe };
    }

    async addBooking(booking) {
        if(booking.name) booking.name = window.escapeHTML(booking.name);
        if(booking.phone) booking.phone = window.escapeHTML(booking.phone);
        if(booking.comment) booking.comment = window.escapeHTML(booking.comment);
        
        return this.mutateBookingsList((items) => [...items, booking]);
    }

    /**
     * Транзакционное изменение массива записей (отмена, завершение, перенос, перерыв)
     * Исключает перезапись записей, созданных параллельно другими клиентами/устройствами.
     */
    async mutateBookingsList(transformFn) {
        await this.initPromise;
        const type = this.collections.bookings;
        if (!this.useFirebase || !this.fsTools || !this.fsTools.runTransaction || !this.fs) {
            const all = await this.getBookings();
            const next = await transformFn(Array.isArray(all) ? all.slice() : []);
            await this._save(type, next);
            return next;
        }
        const docRef = this.fsTools.doc(this.fs, `tenants/${this.tenantId}/data/${type}`);
        let resultItems = [];
        await this.fsTools.runTransaction(this.fs, async (transaction) => {
            const snap = await transaction.get(docRef);
            let items = snap.exists() ? (snap.data().items || []) : [];
            if (!Array.isArray(items)) items = [];
            resultItems = await transformFn(items.slice());
            transaction.set(docRef, { items: resultItems });
        });
        try { localStorage.setItem(`${this.tenantId}_${type}_cache`, JSON.stringify(resultItems)); } catch (e) {}
        return resultItems;
    }

    async mutateBooking(bookingId, updaterFn) {
        return this.mutateBookingsList((items) => {
            const targetId = String(bookingId);
            const idx = items.findIndex(x => String(x && x.id) === targetId);
            if (idx === -1) return items;
            const current = { ...items[idx] };
            const updated = updaterFn(current, items, idx);
            if (updated === null) {
                items.splice(idx, 1);
            } else if (updated && typeof updated === 'object') {
                items[idx] = updated;
            }
            return items;
        });
    }
    async saveMasters(data) { return this._save(this.collections.masters, data); }
    async saveServices(data) { return this._save(this.collections.services, data); }
    async saveSettings(data) { return this._save(this.collections.settings, data); }
    async saveProducts(data) { return this._save(this.collections.products, data); }
    async saveReviews(data) { return this._save(this.collections.reviews, data); }

    // --- SaaS GLOBAL ARCHITECTURE ---
    toPublicTenantProjection(t) {
        if (!t || !t.id) return null;
        const proj = {
            id: String(t.id),
            role: t.role === 'master' ? 'master' : 'owner',
            shopName: String(t.shopName || t.name || '').slice(0, 120),
            name: String(t.name || t.shopName || '').slice(0, 120),
            catalogId: String(t.catalogId || '').slice(0, 120),
            city: String(t.city || '').slice(0, 80),
            address: String(t.address || '').slice(0, 240),
            isSoloMaster: Boolean(t.isSoloMaster || t.role === 'master'),
            status: String(t.status || 'active').slice(0, 32),
            workFormat: String(t.workFormat || '').slice(0, 60),
            instagram: String(t.instagram || '').slice(0, 100)
        };
        if (typeof t.customLat === 'number' && Number.isFinite(t.customLat)) proj.customLat = t.customLat;
        if (typeof t.customLon === 'number' && Number.isFinite(t.customLon)) proj.customLon = t.customLon;
        return proj;
    }

    async getPublicCatalog() {
        await this.initPromise;
        let localList = [];
        try {
            localList = JSON.parse(localStorage.getItem('global_public_catalog') || '[]');
        } catch (_) {}
        if (!this.useFirebase) return localList;
        try {
            const docRef = this.fsTools.doc(this.fs, 'global/public_catalog');
            const snap = await Promise.race([
                this.fsTools.getDoc(docRef),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Public catalog read timeout')), 5000))
            ]);
            if (snap.exists()) {
                const remoteList = snap.data().tenants || [];
                if (Array.isArray(remoteList) && remoteList.length > 0) {
                    try { localStorage.setItem('global_public_catalog', JSON.stringify(remoteList)); } catch (_) {}
                    return remoteList;
                }
            }
            return localList;
        } catch (e) {
            console.warn('⚠️ getPublicCatalog failed:', e.message);
            return localList;
        }
    }

    async syncPublicCatalog(tenantsList) {
        await this.initPromise;
        if (!this.useFirebase) return false;
        const projected = (Array.isArray(tenantsList) ? tenantsList : [])
            .map(t => this.toPublicTenantProjection(t))
            .filter(Boolean);
        try { localStorage.setItem('global_public_catalog', JSON.stringify(projected)); } catch (_) {}
        try {
            const docRef = this.fsTools.doc(this.fs, 'global/public_catalog');
            await Promise.race([
                this.fsTools.setDoc(docRef, { tenants: projected }),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Public catalog sync timeout')), 5000))
            ]);
            return true;
        } catch (e) {
            // Non-fatal for non-super-admin partners (Firestore rules restrict write to super admin)
            return false;
        }
    }

    async getGlobalTenants() {
        await this.initPromise;
        let localList = [];
        try {
            localList = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]');
        } catch (e) {}

        if (!this.useFirebase) return localList;
        try {
            const docRef = this.fsTools.doc(this.fs, `global/saas`);
            const snap = await Promise.race([
                this.fsTools.getDoc(docRef),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Global tenants read timeout')), 5000))
            ]);
            const remoteList = snap.exists() ? (snap.data().tenants || []) : [];
            if (remoteList.length > 0) {
                try { localStorage.setItem('global_saas_tenants', JSON.stringify(remoteList)); } catch (e) {}
                return remoteList;
            }
            return localList;
        } catch(e) {
            console.warn('⚠️ getGlobalTenants failed:', e.message);
            return localList;
        }
    }

    async saveGlobalTenants(tenantsList) {
        await this.initPromise;
        this._lastGlobalTenantsSaveError = null;
        const safeTenants = JSON.parse(JSON.stringify(tenantsList || []));
        try {
            localStorage.setItem('global_saas_tenants', JSON.stringify(safeTenants));
        } catch (e) {}
        if(!this.useFirebase) { return true; }
        try {
            const docRef = this.fsTools.doc(this.fs, `global/saas`);
            await Promise.race([
                this.fsTools.setDoc(docRef, { tenants: safeTenants }),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Global tenants save timeout')), 5000))
            ]);
            // Keep PII-free public map catalog synchronized (non-fatal if caller is not super admin)
            this.syncPublicCatalog(safeTenants).catch(() => {});
            return true;
        } catch(e) {
            this._lastGlobalTenantsSaveError = e.message || String(e);
            console.warn('⚠️ saveGlobalTenants failed:', e.message);
            return false;
        }
    }

    /**
     * Атомарное выделение нового уникального numeric ID и добавление партнёра в global/saas
     */
    async allocateAndSaveTenant(tenantTemplate) {
        await this.initPromise;
        this._lastGlobalTenantsSaveError = null;
        const role = (tenantTemplate && tenantTemplate.role === 'master') ? 'master' : 'owner';
        const baseStart = role === 'master' ? 2001 : 1001;

        const buildNextList = (list) => {
            const safeList = Array.isArray(list) ? list.map(t => ({ ...t })) : [];
            const usedIds = new Set(safeList.map(t => String(t.id)));
            const desiredId = tenantTemplate && /^\d+$/.test(String(tenantTemplate.id || '')) && !usedIds.has(String(tenantTemplate.id))
                ? String(tenantTemplate.id)
                : '';
            let nextId = desiredId;
            if (!nextId) {
                let n = baseStart;
                while (usedIds.has(String(n))) n++;
                nextId = String(n);
            }
            const entry = JSON.parse(JSON.stringify({ ...tenantTemplate, id: nextId }));
            return { nextList: [...safeList, entry], entry };
        };

        if (!this.useFirebase || !this.fsTools || !this.fsTools.runTransaction || !this.fs) {
            let local = [];
            try { local = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]'); } catch (e) {}
            const { nextList, entry } = buildNextList(local);
            try { localStorage.setItem('global_saas_tenants', JSON.stringify(nextList)); } catch (e) {}
            return entry;
        }

        try {
            const docRef = this.fsTools.doc(this.fs, `global/saas`);
            let created = null;
            let finalList = [];
            await this.fsTools.runTransaction(this.fs, async (transaction) => {
                const snap = await transaction.get(docRef);
                const cur = snap.exists() && Array.isArray(snap.data().tenants) ? snap.data().tenants : [];
                const { nextList, entry } = buildNextList(cur);
                created = entry;
                finalList = nextList;
                transaction.set(docRef, { tenants: finalList });
            });
            try { localStorage.setItem('global_saas_tenants', JSON.stringify(finalList)); } catch (e) {}
            return created;
        } catch (e) {
            this._lastGlobalTenantsSaveError = e.message || String(e);
            console.warn('⚠️ allocateAndSaveTenant failed:', e.message);
            return null;
        }
    }

    /**
     * Атомарное обновление/добавление одного партнёра (имя, PIN, email, catalogId) в global/saas
     */
    async upsertGlobalTenant(tenantRecord) {
        if (!tenantRecord || !tenantRecord.id) return false;
        await this.initPromise;
        this._lastGlobalTenantsSaveError = null;
        const targetId = String(tenantRecord.id);
        const safeRec = JSON.parse(JSON.stringify(tenantRecord));

        const applyUpdate = (list) => {
            const safeList = Array.isArray(list) ? list.map(t => ({ ...t })) : [];
            const idx = safeList.findIndex(t => String(t.id) === targetId);
            if (idx >= 0) safeList[idx] = { ...safeList[idx], ...safeRec };
            else safeList.push(safeRec);
            return safeList;
        };

        if (!this.useFirebase || !this.fsTools || !this.fsTools.runTransaction || !this.fs) {
            let local = [];
            try { local = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]'); } catch (e) {}
            const next = applyUpdate(local);
            try { localStorage.setItem('global_saas_tenants', JSON.stringify(next)); } catch (e) {}
            return true;
        }

        try {
            const docRef = this.fsTools.doc(this.fs, `global/saas`);
            let finalList = [];
            await this.fsTools.runTransaction(this.fs, async (transaction) => {
                const snap = await transaction.get(docRef);
                const cur = snap.exists() && Array.isArray(snap.data().tenants) ? snap.data().tenants : [];
                finalList = applyUpdate(cur);
                transaction.set(docRef, { tenants: finalList });
            });
            try { localStorage.setItem('global_saas_tenants', JSON.stringify(finalList)); } catch (e) {}
            return true;
        } catch (e) {
            this._lastGlobalTenantsSaveError = e.message || String(e);
            console.warn('⚠️ upsertGlobalTenant failed:', e.message);
            return false;
        }
    }

    async getGlobalSettings() {
        await this.initPromise;
        if(!this.useFirebase) return JSON.parse(localStorage.getItem('global_saas_settings') || '{}');
        try {
            const docRef = this.fsTools.doc(this.fs, `global/settings`);
            const snap = await Promise.race([
                this.fsTools.getDoc(docRef),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Global settings read timeout')), 5000))
            ]);
            const data = snap.exists() ? snap.data() : {};
            // Cache globally for offline fallback
            try { localStorage.setItem('global_saas_settings', JSON.stringify(data)); } catch(e) {}
            return data;
        } catch(e) {
            console.warn('⚠️ getGlobalSettings failed:', e.message);
            return JSON.parse(localStorage.getItem('global_saas_settings') || '{}');
        }
    }

    async saveGlobalSettings(data) {
        await this.initPromise;
        if(!this.useFirebase) { localStorage.setItem('global_saas_settings', JSON.stringify(data)); return true; }
        try {
            const docRef = this.fsTools.doc(this.fs, `global/settings`);
            await Promise.race([
                this.fsTools.setDoc(docRef, data),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Global settings save timeout')), 5000))
            ]);
            return true;
        } catch(e) {
            console.warn('⚠️ saveGlobalSettings failed:', e.message);
            localStorage.setItem('global_saas_settings', JSON.stringify(data));
            return true;
        }
    }

    async getAccessRequests() {
        await this.initPromise;
        const localReqs = JSON.parse(localStorage.getItem('global_access_requests') || '[]');
        if (!this.useFirebase) return localReqs;
        try {
            const docRef = this.fsTools.doc(this.fs, `global/access_requests`);
            const snap = await Promise.race([
                this.fsTools.getDoc(docRef),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Access requests read timeout')), 5000))
            ]);
            const remoteReqs = snap.exists() ? (snap.data().requests || []) : [];
            if (remoteReqs.length > 0 || localReqs.length === 0) {
                try { localStorage.setItem('global_access_requests', JSON.stringify(remoteReqs)); } catch (e) {}
                return remoteReqs;
            }
            return localReqs;
        } catch (e) {
            console.warn('⚠️ getAccessRequests failed:', e.message);
            return localReqs;
        }
    }

    async saveAccessRequests(requestsList) {
        await this.initPromise;
        try {
            localStorage.setItem('global_access_requests', JSON.stringify(requestsList));
        } catch (e) {}
        if (!this.useFirebase) return true;
        try {
            const docRef = this.fsTools.doc(this.fs, `global/access_requests`);
            await Promise.race([
                this.fsTools.setDoc(docRef, { requests: requestsList }),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Access requests save timeout')), 5000))
            ]);
            return true;
        } catch (e) {
            console.warn('⚠️ saveAccessRequests failed:', e.message);
            return true;
        }
    }

    async seedTenantSettings(targetTenantId, settingsObj, servicesList) {
        await this.initPromise;
        const tid = String(targetTenantId);
        const safeSettings = JSON.parse(JSON.stringify(settingsObj || {}));
        const safeServices = Array.isArray(servicesList) ? JSON.parse(JSON.stringify(servicesList)) : [];
        try {
            localStorage.setItem(tid + '_barber_settings', JSON.stringify(safeSettings));
            if (safeServices.length > 0) {
                localStorage.setItem(tid + '_barber_services', JSON.stringify(safeServices));
            }
        } catch (e) {}
        if (!this.useFirebase) return true;
        try {
            const setRef = this.fsTools.doc(this.fs, `tenants/${tid}/data/barber_settings`);
            await Promise.race([
                this.fsTools.setDoc(setRef, { items: safeSettings, updatedAt: new Date().toISOString() }),
                new Promise((_, rej) => setTimeout(() => rej(new Error('seedTenantSettings timeout')), 5000))
            ]);
            if (safeServices.length > 0) {
                const srvRef = this.fsTools.doc(this.fs, `tenants/${tid}/data/barber_services`);
                await Promise.race([
                    this.fsTools.setDoc(srvRef, { items: safeServices, updatedAt: new Date().toISOString() }),
                    new Promise((_, rej) => setTimeout(() => rej(new Error('seedTenantServices timeout')), 5000))
                ]);
            }
        } catch (e) {
            console.warn('⚠️ seedTenantSettings remote sync fallback:', e.message);
        }
        return true;
    }

    /**
     * Подписка на произвольный документ в tenants/{tenantId}/data/{docName} (например, last_push)
     */
    async subscribeRawDoc(docName, callback) {
        await this.initPromise;
        if (!this.useFirebase || !this.fsTools || !this.fs) return () => {};
        const docRef = this.fsTools.doc(this.fs, `tenants/${this.tenantId}/data/${docName}`);
        return this.fsTools.onSnapshot(docRef, (snap) => {
            callback(snap.exists() ? snap.data() : null);
        }, (error) => {
            console.warn('⚠️ subscribeRawDoc error for', docName, error.message);
        });
    }

    // ================= PARTNER / ADMIN FIREBASE AUTH & APPROVAL HELPERS =================

    normalizeEmail(email) {
        return String(email || '').trim().toLowerCase();
    }

    getSuperAdminEmails() {
        const base = ['neymff007@gmail.com'];
        const extra = Array.isArray(this._extraSuperAdminEmails) ? this._extraSuperAdminEmails : [];
        return Array.from(new Set(base.concat(extra).map(e => this.normalizeEmail(e)).filter(Boolean)));
    }

    isSuperAdminEmail(email) {
        const norm = this.normalizeEmail(email);
        if (!norm) return false;
        return this.getSuperAdminEmails().includes(norm);
    }

    isDirectTenantOwner(tenant, user) {
        if (!tenant || !user) return false;
        const uUid = String(user.uid || '').trim();
        const uEmail = this.normalizeEmail(user.email);
        if (!uEmail && !uUid) return false;
        const tUid = String(tenant.ownerUid || '').trim();
        const tEmail = this.normalizeEmail(tenant.ownerEmail);
        if (tUid && uUid && tUid === uUid) return true;
        if (tEmail && uEmail && tEmail.includes('@') && tEmail === uEmail) return true;
        return false;
    }

    canAutoBackfillOwnerUid(tenant, user) {
        if (!tenant || !user || tenant.ownerUid) return false;
        const uUid = String(user.uid || '').trim();
        const uEmail = this.normalizeEmail(user.email);
        const tEmail = this.normalizeEmail(tenant.ownerEmail);
        if (!uUid || !uEmail || !tEmail || !tEmail.includes('@')) return false;
        return tEmail === uEmail;
    }

    matchTenantOwner(tenant, user) {
        if (!tenant || !user) return false;
        const uUid = String(user.uid || '').trim();
        const uEmail = this.normalizeEmail(user.email);
        if (!uEmail && !uUid) return false;
        if (this.isSuperAdminEmail(uEmail)) return true;
        return this.isDirectTenantOwner(tenant, user);
    }

    resolvePartnerTenants(user, tenantsList, preferredRole) {
        if (!user || !Array.isArray(tenantsList)) return [];
        const roleNorm = preferredRole ? String(preferredRole).trim() : '';
        const uUid = String(user.uid || '').trim();
        const uEmail = this.normalizeEmail(user.email);
        return tenantsList.filter(t => {
            if (roleNorm && (t.role || 'owner') !== roleNorm) return false;
            const tUid = String(t.ownerUid || '').trim();
            const tEmail = this.normalizeEmail(t.ownerEmail);
            return (tUid && uUid && tUid === uUid) ||
                   (tEmail && uEmail && tEmail.includes('@') && tEmail === uEmail);
        });
    }

    resolvePartnerTenant(user, tenantsList, preferredRole, preferredTenantId) {
        if (!user || !Array.isArray(tenantsList)) return null;
        const roleNorm = preferredRole ? String(preferredRole).trim() : '';
        const prefId = preferredTenantId ? String(preferredTenantId).trim() : '';
        const roleMatches = (t) => !roleNorm || (t.role || 'owner') === roleNorm;

        if (prefId) {
            const exact = tenantsList.find(t => String(t.id) === prefId && roleMatches(t) && this.matchTenantOwner(t, user));
            if (exact) return exact;
        }
        const directMatches = this.resolvePartnerTenants(user, tenantsList, roleNorm);
        return directMatches.length ? directMatches[0] : null;
    }

    mapAuthError(err) {
        const code = String((err && err.code) || '');
        const map = {
            'auth/email-already-in-use': 'Этот Email уже зарегистрирован. Нажмите «Войти» или введите пароль от этого аккаунта.',
            'auth/invalid-credential': 'Неверный Email или пароль. Если Gmail был привязан через Super Admin без пароля — нажмите «Войти через Google» или задайте пароль (от 6 символов) в Super Admin.',
            'auth/wrong-password': 'Неверный пароль. Попробуйте ещё раз или сбросьте пароль.',
            'auth/user-not-found': 'Аккаунт с таким Email не найден. Нажмите «Зарегистрироваться и запросить доступ».',
            'auth/invalid-email': 'Введите корректный Email (например, name@gmail.com).',
            'auth/weak-password': 'Пароль слишком короткий — минимум 6 символов.',
            'auth/too-many-requests': 'Слишком много попыток входа. Подождите 1–2 минуты или сбросьте пароль.',
            'auth/popup-closed-by-user': 'Окно входа Google было закрыто до завершения.',
            'auth/cancelled-popup-request': 'Предыдущий запрос входа Google был отменён.',
            'auth/operation-not-allowed': 'Вход по Email и паролю ещё не включён в настройках Firebase.',
            'auth/network-request-failed': 'Ошибка сети. Проверьте подключение к интернету.'
        };
        if (map[code]) return map[code];
        return (err && err.message) ? err.message : 'Ошибка авторизации. Попробуйте ещё раз.';
    }

    async _loadAuthSDK() {
        await this.initPromise;
        if (!this.app) throw new Error('Firebase ещё не подключён');
        if (!this._authInitPromise) {
            this._authInitPromise = (async () => {
                const authTools = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js');
                this.auth = authTools.getAuth(this.app);
                this.authTools = authTools;
                if (typeof authTools.getRedirectResult === 'function') {
                    authTools.getRedirectResult(this.auth).catch(() => null);
                }
                return { auth: this.auth, authTools: this.authTools };
            })();
        }
        return this._authInitPromise;
    }

    async getCurrentAuthUser(timeoutMs = 2500) {
        try {
            const { auth, authTools } = await this._loadAuthSDK();
            if (typeof auth.authStateReady === 'function') {
                await Promise.race([
                    auth.authStateReady(),
                    new Promise(r => setTimeout(r, timeoutMs))
                ]);
                return auth.currentUser || null;
            }
            return await new Promise((resolve) => {
                let settled = false;
                const timer = setTimeout(() => {
                    if (!settled) { settled = true; resolve(auth.currentUser || null); }
                }, timeoutMs);
                const unsub = authTools.onAuthStateChanged(auth, (user) => {
                    if (!settled) {
                        settled = true;
                        clearTimeout(timer);
                        try { unsub(); } catch (_) {}
                        resolve(user || null);
                    }
                }, () => {
                    if (!settled) { settled = true; clearTimeout(timer); resolve(null); }
                });
            });
        } catch (e) {
            console.warn('⚠️ getCurrentAuthUser failed:', e.message);
            return null;
        }
    }

    async getIdToken() {
        try {
            const user = await this.getCurrentAuthUser(2500);
            if (user && typeof user.getIdToken === 'function') {
                return await user.getIdToken();
            }
            return '';
        } catch (e) {
            console.warn('⚠️ getIdToken failed:', e.message);
            return '';
        }
    }

    async signInWithEmail(email, password) {
        const cleanEmail = this.normalizeEmail(email);
        if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Введите корректный Email (например, name@gmail.com).');
        if (!password || String(password).length < 6) throw new Error('Пароль должен быть минимум 6 символов (старый 4-значный PIN отключён). Нажмите «Войти через Google» выше или задайте пароль от 6 символов в Super Admin.');
        const { auth, authTools } = await this._loadAuthSDK();
        try {
            const cred = await authTools.signInWithEmailAndPassword(auth, cleanEmail, String(password));
            return cred.user;
        } catch (err) {
            const friendly = new Error(this.mapAuthError(err));
            friendly.code = err && err.code;
            throw friendly;
        }
    }

    async registerOrSignInWithEmail(email, password) {
        const cleanEmail = this.normalizeEmail(email);
        if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Введите корректный Email (например, name@gmail.com).');
        if (!password || String(password).length < 6) throw new Error('Придумайте пароль длиной минимум 6 символов.');
        const { auth, authTools } = await this._loadAuthSDK();
        try {
            const cred = await authTools.createUserWithEmailAndPassword(auth, cleanEmail, String(password));
            return { user: cred.user, created: true };
        } catch (err) {
            if (err && err.code === 'auth/email-already-in-use') {
                try {
                    const signInCred = await authTools.signInWithEmailAndPassword(auth, cleanEmail, String(password));
                    return { user: signInCred.user, created: false };
                } catch (signInErr) {
                    const wrongPass = signInErr && (signInErr.code === 'auth/wrong-password' || signInErr.code === 'auth/invalid-credential');
                    const friendly = new Error(wrongPass
                        ? 'Этот Email уже зарегистрирован с другим паролем. Введите пароль от этого аккаунта или сбросьте его.'
                        : this.mapAuthError(signInErr));
                    friendly.code = signInErr && signInErr.code;
                    throw friendly;
                }
            }
            const friendly = new Error(this.mapAuthError(err));
            friendly.code = err && err.code;
            throw friendly;
        }
    }

    async provisionPartnerAuthAccount(email, password) {
        const cleanEmail = this.normalizeEmail(email);
        const cleanPass = String(password || '');
        if (!cleanEmail || !cleanEmail.includes('@')) {
            throw new Error('Введите корректный Email (например, barber@gmail.com).');
        }
        if (cleanPass.length < 6) {
            throw new Error('Пароль для входа по Email должен быть минимум 6 символов.');
        }
        await this.initPromise;
        const apiKey = this.firebaseApiKey || 'AIzaSyDQvE3XhMCae6rmpYMhmTA057KG0CuT0t4';
        const resp = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: cleanEmail,
                password: cleanPass,
                returnSecureToken: false
            })
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data && data.localId) {
            return { created: true, uid: String(data.localId), email: cleanEmail };
        }
        const errMsg = String((data && data.error && data.error.message) || '');
        if (errMsg.includes('EMAIL_EXISTS')) {
            return { created: false, alreadyExists: true, uid: '', email: cleanEmail };
        }
        if (errMsg.includes('WEAK_PASSWORD')) {
            throw new Error('Пароль слишком простой — укажите минимум 6 символов.');
        }
        if (errMsg.includes('INVALID_EMAIL')) {
            throw new Error('Некорректный формат Email.');
        }
        throw new Error('Не удалось создать пароль в Firebase Auth: ' + (errMsg || `HTTP ${resp.status}`));
    }

    async sendResetPassword(email) {
        const cleanEmail = this.normalizeEmail(email);
        if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Введите Email, на который нужно отправить письмо для сброса пароля.');
        const { auth, authTools } = await this._loadAuthSDK();
        try {
            await authTools.sendPasswordResetEmail(auth, cleanEmail);
            return true;
        } catch (err) {
            const friendly = new Error(this.mapAuthError(err));
            friendly.code = err && err.code;
            throw friendly;
        }
    }

    async signInPartnerWithGoogle() {
        const { auth, authTools } = await this._loadAuthSDK();
        const provider = new authTools.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        try {
            const cred = await authTools.signInWithPopup(auth, provider);
            return cred.user;
        } catch (err) {
            const code = String((err && err.code) || '');
            const isStandalone = typeof window !== 'undefined' && Boolean(window.navigator.standalone === true);
            if (isStandalone && typeof authTools.signInWithRedirect === 'function' && (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment')) {
                await authTools.signInWithRedirect(auth, provider);
                return null;
            }
            const friendly = new Error(this.mapAuthError(err));
            friendly.code = err && err.code;
            throw friendly;
        }
    }

    async signOutAuth() {
        try {
            const { auth, authTools } = await this._loadAuthSDK();
            if (auth && auth.currentUser) {
                await authTools.signOut(auth);
            }
        } catch (e) {
            console.warn('⚠️ signOutAuth failed:', e.message);
        }
    }

    async bindEmailToTenant(tenantId, user, extraFields = {}) {
        const cleanId = String(tenantId || '').trim();
        const { force = false, onlyIfSameEmail = false, ...restExtra } = extraFields || {};
        const cleanEmail = this.normalizeEmail((user && user.email) || restExtra.ownerEmail);
        const uid = String((user && user.uid) || restExtra.ownerUid || '').trim();
        if (!cleanId || !cleanEmail || !cleanEmail.includes('@')) {
            throw new Error('Недостаточно данных для привязки Email к кабинету.');
        }
        const list = await this.getGlobalTenants();
        const idx = list.findIndex(t => String(t.id) === cleanId);
        if (idx === -1) throw new Error(`Кабинет ID ${cleanId} не найден в базе.`);
        const cur = list[idx];
        const curOwnerEmail = this.normalizeEmail(cur.ownerEmail);
        if (onlyIfSameEmail && curOwnerEmail !== cleanEmail) {
            return cur;
        }
        if (!force && curOwnerEmail && curOwnerEmail.includes('@') && curOwnerEmail !== cleanEmail) {
            throw new Error('Этот кабинет уже привязан к другому Email.');
        }
        const updated = {
            ...cur,
            ownerEmail: cleanEmail,
            ownerUid: uid || cur.ownerUid || '',
            email: (cur.email && cur.email !== '—') ? cur.email : cleanEmail,
            emailBoundAt: new Date().toISOString(),
            ...restExtra
        };
        list[idx] = updated;
        await this.saveGlobalTenants(list);
        return updated;
    }

    async unbindEmailFromTenant(tenantId) {
        const cleanId = String(tenantId || '').trim();
        if (!cleanId) throw new Error('Не указан ID кабинета.');
        const list = await this.getGlobalTenants();
        const idx = list.findIndex(t => String(t.id) === cleanId);
        if (idx === -1) throw new Error(`Кабинет ID ${cleanId} не найден в базе.`);
        const cur = list[idx];
        const prevOwner = this.normalizeEmail(cur.ownerEmail);
        const prevContact = this.normalizeEmail(cur.email);
        const updated = {
            ...cur,
            ownerEmail: '',
            ownerUid: '',
            emailBoundAt: '',
            email: (prevOwner && prevContact === prevOwner) ? (cur.phone || '—') : (cur.email || '—')
        };
        list[idx] = updated;
        await this.saveGlobalTenants(list);
        return updated;
    }

    async subscribeAccessRequests(callback) {
        await this.initPromise;
        if (!this.useFirebase || !this.fsTools || !this.fs) return () => {};
        const docRef = this.fsTools.doc(this.fs, 'global', 'access_requests');
        return this.fsTools.onSnapshot(docRef, (snap) => {
            const data = snap.exists() ? snap.data() : null;
            const list = (data && Array.isArray(data.requests)) ? data.requests : [];
            callback(list);
        }, (error) => {
            console.warn('⚠️ subscribeAccessRequests error:', error.message);
        });
    }

    // ================= VERIFIED VISIT REVIEWS & CLIENT FAVORITES =================

    normalizePhoneTail(rawPhone) {
        const digits = String(rawPhone || '').replace(/\D/g, '');
        if (digits.length < 6) return '';
        return digits.length > 9 ? digits.slice(-9) : digits;
    }

    hashPhoneSig(rawPhone) {
        const tail = this.normalizePhoneTail(rawPhone);
        if (!tail) return '';
        let h1 = 0x811c9dc5;
        let h2 = 5381;
        for (let i = 0; i < tail.length; i++) {
            const ch = tail.charCodeAt(i);
            h1 ^= ch;
            h1 = Math.imul(h1, 0x01000193);
            h2 = ((h2 << 5) + h2 + ch) | 0;
        }
        return 'ps_' + (h1 >>> 0).toString(36) + '_' + (h2 >>> 0).toString(36);
    }

    _phoneTailMatches(phoneA, phoneB) {
        const a = this.normalizePhoneTail(phoneA);
        const b = this.normalizePhoneTail(phoneB);
        if (!a || !b) return false;
        if (a === b) return true;
        const cmpLen = Math.min(a.length, b.length, 7);
        return cmpLen >= 6 && a.slice(-cmpLen) === b.slice(-cmpLen);
    }

    findCompletedBookingForReview(bookings, criteria = {}) {
        const list = Array.isArray(bookings) ? bookings : [];
        if (list.length === 0) return null;

        const targetMaster = criteria.masterId ? String(criteria.masterId) : '';
        const targetBookingId = criteria.bookingId ? String(criteria.bookingId) : '';
        const targetUid = criteria.authUid ? String(criteria.authUid).trim() : '';
        const targetPhoneSig = criteria.phoneSig ? String(criteria.phoneSig).trim() : '';
        const targetPhoneDigits = this.normalizePhoneTail(criteria.phoneDigits || '');
        const isSolo = Boolean(criteria.isSolo);

        const hasIdentity = Boolean(targetBookingId || targetUid || targetPhoneSig || targetPhoneDigits);
        if (!hasIdentity) return null;

        let exactMasterHit = null;
        let fallbackHit = null;

        for (const b of list) {
            if (!b || b.status !== 'completed') continue;

            const bMaster = b.masterId ? String(b.masterId) : '';
            const sameMaster = targetMaster && bMaster && bMaster === targetMaster;
            const compatibleMaster = !targetMaster || isSolo || !bMaster || bMaster === 'any' || sameMaster;
            if (!compatibleMaster) continue;

            const identityMatches =
                (targetBookingId && String(b.id) === targetBookingId) ||
                (targetUid && b.authUid && String(b.authUid).trim() === targetUid) ||
                (targetPhoneSig && this.hashPhoneSig(b.phone) === targetPhoneSig) ||
                (targetPhoneDigits && this._phoneTailMatches(b.phone, targetPhoneDigits));

            if (!identityMatches) continue;
            if (sameMaster) {
                exactMasterHit = b;
                break;
            }
            if (!fallbackHit) fallbackHit = b;
        }

        return exactMasterHit || fallbackHit;
    }

    isReviewVerifiedVisit(review, bookings, isSolo = false) {
        if (!review || typeof review !== 'object') return false;
        const list = Array.isArray(bookings) ? bookings : null;
        if (list && list.length > 0) {
            return Boolean(this.findCompletedBookingForReview(list, {
                bookingId: review.verifiedBookingId || review.bookingId,
                authUid: review.authUid,
                phoneSig: review.phoneSig,
                masterId: review.masterId,
                isSolo
            }));
        }
        return Boolean(review.verifiedVisit);
    }

    _favKeySet(itemOrId) {
        const keys = new Set();
        const addKey = (val) => {
            const s = String(val || '').trim();
            if (!s) return;
            keys.add(s);
            if (s.startsWith('solo_')) keys.add(s.slice(5));
        };
        if (itemOrId && typeof itemOrId === 'object') {
            addKey(itemOrId.id);
            addKey(itemOrId.targetId);
            addKey(itemOrId.tenantId);
        } else {
            addKey(itemOrId);
        }
        return keys;
    }

    normalizeFavoriteItem(item) {
        if (!item || typeof item !== 'object') return null;
        const id = String(item.id || item.targetId || item.tenantId || '').trim();
        const targetId = String(item.targetId || item.tenantId || item.id || '').trim();
        if (!id && !targetId) return null;
        const cleanTarget = targetId.startsWith('solo_') ? targetId.slice(5) : targetId;
        return {
            id: id || cleanTarget,
            targetId: cleanTarget || id,
            tenantId: String(item.tenantId || cleanTarget || '').replace(/^solo_/, ''),
            name: String(item.name || item.title || 'Барбершоп').trim(),
            title: String(item.title || item.name || 'Барбершоп').trim(),
            kind: String(item.kind || (item.isSolo ? 'Соло-мастер' : 'Барбершоп')),
            city: String(item.city || ''),
            address: String(item.address || ''),
            avatar: String(item.avatar || ''),
            isSolo: Boolean(item.isSolo),
            rating: Number(item.rating) || 0,
            reviews: Number(item.reviews) || 0,
            savedAt: Number(item.savedAt) || Date.now()
        };
    }

    getClientFavoritesLocal() {
        try {
            const raw = JSON.parse(localStorage.getItem('barber_client_favorites') || '[]');
            if (!Array.isArray(raw)) return [];
            const dedup = [];
            const seen = new Set();
            for (const row of raw) {
                const norm = this.normalizeFavoriteItem(row);
                if (!norm) continue;
                const keys = this._favKeySet(norm);
                let dup = false;
                for (const k of keys) { if (seen.has(k)) { dup = true; break; } }
                if (dup) continue;
                keys.forEach(k => seen.add(k));
                dedup.push(norm);
            }
            return dedup;
        } catch (e) {
            return [];
        }
    }

    _getClientFavDeletedLocal() {
        try {
            const raw = JSON.parse(localStorage.getItem('barber_client_favorites_deleted') || '{}');
            return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
        } catch (e) {
            return {};
        }
    }

    _saveClientFavStateLocal(items, deletedMap) {
        try {
            localStorage.setItem('barber_client_favorites', JSON.stringify(items || []));
            if (deletedMap && typeof deletedMap === 'object') {
                const entries = Object.entries(deletedMap)
                    .sort((a, b) => Number(b[1]) - Number(a[1]))
                    .slice(0, 60);
                localStorage.setItem('barber_client_favorites_deleted', JSON.stringify(Object.fromEntries(entries)));
            }
            localStorage.setItem('barber_client_favorites_ts', String(Date.now()));
        } catch (e) {}
    }

    isClientFavorite(idOrItem, listOpt) {
        const list = Array.isArray(listOpt) ? listOpt : this.getClientFavoritesLocal();
        const targetKeys = this._favKeySet(idOrItem);
        if (targetKeys.size === 0) return false;
        return list.some(item => {
            const itemKeys = this._favKeySet(item);
            for (const k of targetKeys) {
                if (itemKeys.has(k)) return true;
            }
            return false;
        });
    }

    async _pushClientFavsToRemote(user, items, deletedMap) {
        if (!user || !user.uid || !this.useFirebase || !this.fs || !this.fsTools) return;
        try {
            const docRef = this.fsTools.doc(this.fs, 'global', `client_favs_${user.uid}`);
            await Promise.race([
                this.fsTools.setDoc(docRef, {
                    uid: user.uid,
                    items: Array.isArray(items) ? items : [],
                    deleted: deletedMap || {},
                    updatedAt: Date.now()
                }),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Favorites sync timeout')), 5000))
            ]);
        } catch (e) {
            console.warn('⚠️ _pushClientFavsToRemote failed:', e.message);
        }
    }

    async toggleClientFavorite(itemInput, authUserOpt) {
        const norm = this.normalizeFavoriteItem(itemInput);
        if (!norm) return { added: false, items: this.getClientFavoritesLocal() };

        const current = this.getClientFavoritesLocal();
        const deleted = this._getClientFavDeletedLocal();
        const keys = this._favKeySet(norm);
        const exists = this.isClientFavorite(norm, current);
        const now = Date.now();
        let nextList;

        if (exists) {
            nextList = current.filter(row => {
                const rk = this._favKeySet(row);
                for (const k of keys) { if (rk.has(k)) return false; }
                return true;
            });
            keys.forEach(k => { deleted[k] = now; });
        } else {
            norm.savedAt = now;
            keys.forEach(k => { delete deleted[k]; });
            nextList = [norm, ...current];
        }

        this._saveClientFavStateLocal(nextList, deleted);
        try {
            window.dispatchEvent(new CustomEvent('barber-favorites-changed', {
                detail: { items: nextList, added: !exists, item: norm }
            }));
        } catch (_) {}

        const user = authUserOpt || (this.auth && this.auth.currentUser) || null;
        if (user && user.uid) {
            this._pushClientFavsToRemote(user, nextList, deleted);
        }
        return { added: !exists, items: nextList };
    }

    async syncClientFavorites(authUserOpt) {
        await this.initPromise;
        const localItems = this.getClientFavoritesLocal();
        const localDeleted = this._getClientFavDeletedLocal();
        let user = authUserOpt || (this.auth && this.auth.currentUser) || null;
        if (!user && this.useFirebase) {
            user = await this.getCurrentAuthUser(1200);
        }
        if (!user || !user.uid || !this.useFirebase || !this.fs || !this.fsTools) {
            return localItems;
        }

        try {
            const docRef = this.fsTools.doc(this.fs, 'global', `client_favs_${user.uid}`);
            const snap = await Promise.race([
                this.fsTools.getDoc(docRef),
                new Promise((_, rej) => setTimeout(() => rej(new Error('Favorites fetch timeout')), 5000))
            ]);
            const remoteData = snap.exists() ? (snap.data() || {}) : {};
            const remoteItems = Array.isArray(remoteData.items) ? remoteData.items : [];
            const remoteDeleted = (remoteData.deleted && typeof remoteData.deleted === 'object') ? remoteData.deleted : {};

            const mergedDeleted = { ...remoteDeleted };
            for (const [k, ts] of Object.entries(localDeleted)) {
                mergedDeleted[k] = Math.max(Number(mergedDeleted[k]) || 0, Number(ts) || 0);
            }

            const combined = [...remoteItems, ...localItems];
            const bestByCanon = new Map();
            const aliasToCanon = new Map();

            for (const raw of combined) {
                const item = this.normalizeFavoriteItem(raw);
                if (!item) continue;
                const keys = this._favKeySet(item);

                let maxDelTs = 0;
                let canon = '';
                for (const k of keys) {
                    maxDelTs = Math.max(maxDelTs, Number(mergedDeleted[k]) || 0);
                    if (!canon && aliasToCanon.has(k)) canon = aliasToCanon.get(k);
                }
                if (maxDelTs >= item.savedAt) continue;

                if (!canon) canon = item.targetId || item.id;
                keys.forEach(k => aliasToCanon.set(k, canon));
                const prev = bestByCanon.get(canon);
                if (!prev || item.savedAt > prev.savedAt) {
                    bestByCanon.set(canon, item);
                }
            }

            const mergedList = Array.from(bestByCanon.values()).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
            this._saveClientFavStateLocal(mergedList, mergedDeleted);

            if (mergedList.length !== remoteItems.length || localItems.length > 0) {
                await this._pushClientFavsToRemote(user, mergedList, mergedDeleted);
            }

            try {
                window.dispatchEvent(new CustomEvent('barber-favorites-changed', {
                    detail: { items: mergedList, synced: true }
                }));
            } catch (_) {}
            return mergedList;
        } catch (e) {
            console.warn('⚠️ syncClientFavorites failed:', e.message);
            return localItems;
        }
    }

    // ================= SITE VIEW & ANALYTICS TRACKING (FIRESTORE + GA4) =================

    _getKgDateKey(dateObj) {
        const d = dateObj instanceof Date ? dateObj : new Date();
        return new Date(d.getTime() + 6 * 3600 * 1000).toISOString().slice(0, 10);
    }

    isAnalyticsIgnoredLocal() {
        try {
            return localStorage.getItem('bm_analytics_ignore') === '1';
        } catch (_) {
            return false;
        }
    }

    setAnalyticsIgnoredLocal(ignored) {
        try {
            if (ignored) localStorage.setItem('bm_analytics_ignore', '1');
            else localStorage.removeItem('bm_analytics_ignore');
        } catch (_) {}
        return this.isAnalyticsIgnoredLocal();
    }

    _isAnalyticsBot() {
        try {
            if (this.isAnalyticsIgnoredLocal()) return true;
            if (typeof navigator !== 'undefined') {
                if (navigator.webdriver) return true;
                const ua = navigator.userAgent || '';
                if (/bot|crawl|spider|slurp|facebookexternalhit|facebot|lighthouse|headlesschrome|prerender|phantomjs|pagespeed|mediapartners|adsbot|bingpreview|telegrambot|twitterbot|discordbot|vkshare|applebot|yandex|semrush|ahrefs|bytespider|gptbot/i.test(ua)) {
                    return true;
                }
            }
        } catch (_) {}
        return false;
    }

    _detectPageKey() {
        try {
            const path = (window.location.pathname || '').toLowerCase();
            const rawFile = path.split('/').filter(Boolean).pop() || 'index.html';
            const file = rawFile.replace(/\.html$/, '');
            if (file === 'super_admin' || file === 'book') return null;
            if (file === 'index' || file === '') {
                const sp = new URLSearchParams(window.location.search);
                const hasTarget = sp.get('id') || sp.get('shop') || sp.get('tgWebAppStartParam')
                    || window.location.hash.includes('tgWebAppData')
                    || window.location.hash.includes('tgWebAppStartParam');
                return hasTarget ? 'booking' : null;
            }
            if (file === 'app') return 'app';
            if (file === 'barbermap_kg') return 'map';
            if (file === 'ai_style') return 'ai_style';
            if (file === 'admin') return 'admin';
            if (file === 'barber') return 'barber';
            return file.replace(/[^a-z0-9_-]/g, '_') || 'other';
        } catch (_) {
            return 'other';
        }
    }

    _detectTrafficSource() {
        try {
            const sp = new URLSearchParams(window.location.search);
            const utm = String(sp.get('utm_source') || '').trim().toLowerCase();
            const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
            let ref = '';
            try {
                ref = sessionStorage.getItem('bm_entry_ref') || document.referrer || '';
                sessionStorage.removeItem('bm_entry_ref');
            } catch (_) {
                ref = document.referrer || '';
            }
            const refLower = String(ref).toLowerCase();

            if (utm === 'ig' || utm.includes('instagram') || /instagram/i.test(ua) || refLower.includes('instagram.com')) return 'instagram';
            if (utm === 'tg' || utm.includes('telegram') || (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) || window.location.hash.includes('tgWebAppData') || refLower.includes('t.me') || refLower.includes('telegram.')) return 'telegram';
            if (utm === 'wa' || utm.includes('whatsapp') || refLower.includes('wa.me') || refLower.includes('whatsapp.com')) return 'whatsapp';
            if (utm.includes('tiktok') || refLower.includes('tiktok.com')) return 'tiktok';
            if (utm.includes('google') || refLower.includes('google.')) return 'google';
            if (utm.includes('yandex') || refLower.includes('yandex.') || refLower.includes('ya.ru')) return 'yandex';
            if (utm.includes('fb') || utm.includes('facebook') || refLower.includes('facebook.com') || sp.get('fbclid')) return 'facebook';
            if (utm) return utm.replace(/[^a-z0-9_-]/g, '_').slice(0, 24) || 'utm';
            if (refLower) {
                try {
                    const refHost = new URL(ref).hostname.toLowerCase();
                    if (refHost === window.location.hostname.toLowerCase()) return 'internal';
                    return 'referral';
                } catch (_) {
                    return 'referral';
                }
            }
            return 'direct';
        } catch (_) {
            return 'direct';
        }
    }

    _detectDeviceType() {
        try {
            const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
            if (/iPhone|iPod/i.test(ua)) return 'iPhone';
            if (/iPad/i.test(ua)) return 'iPad';
            if (/Android/i.test(ua)) return 'Android';
            return 'Desktop';
        } catch (_) {
            return 'Desktop';
        }
    }

    _resolveVisitorIdentity(pageKey) {
        try {
            if (this.auth && this.auth.currentUser) {
                const u = this.auth.currentUser;
                return String(u.email || u.displayName || 'Google User').slice(0, 64);
            }
            if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
                const tu = window.Telegram.WebApp.initDataUnsafe.user;
                const tgLabel = tu.username ? ('@' + tu.username) : [tu.first_name, tu.last_name].filter(Boolean).join(' ');
                if (tgLabel) return String(tgLabel).slice(0, 64);
            }
            if (pageKey === 'admin' || pageKey === 'barber') {
                const sess = window.BarberMobileBridge && window.BarberMobileBridge.getSession ? window.BarberMobileBridge.getSession() : null;
                if (sess && (sess.shopName || sess.masterName)) {
                    return String(sess.shopName || sess.masterName).slice(0, 64);
                }
            }
        } catch (_) {}
        return 'Гость';
    }

    async trackSitePageView() {
        if (this._pageViewTracked) return;
        const pageKey = this._detectPageKey();
        if (!pageKey || this._isAnalyticsBot()) return;
        if (!this.useFirebase || !this.fs || !this.fsTools || !this.fsTools.increment) return;

        const sp = new URLSearchParams(window.location.search);
        const rawUrlTenant = (sp.get('id') || sp.get('shop') || this.rawUrlTenant || '').trim();
        const isTenantPage = (pageKey === 'booking' || pageKey === 'admin' || pageKey === 'barber');
        const activeTenant = isTenantPage ? String(rawUrlTenant || this.tenantId || '').trim() : '';
        const safeTenantKey = (activeTenant && activeTenant !== 'markazibarbershop1')
            ? activeTenant.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48)
            : '';

        // Deduplicate quick reloads within 10s on the same page + tenant
        const dedupKey = `bm_pv_ts_${pageKey}_${safeTenantKey || 'root'}`;
        try {
            const prevTs = Number(sessionStorage.getItem(dedupKey) || 0);
            if (prevTs && (Date.now() - prevTs) < 10000) return;
            sessionStorage.setItem(dedupKey, String(Date.now()));
        } catch (_) {}

        this._pageViewTracked = true;

        const dayKey = this._getKgDateKey();
        const source = this._detectTrafficSource();
        const device = this._detectDeviceType();
        let isNewEver = false;
        let isNewToday = false;
        try {
            isNewEver = localStorage.getItem('bm_pv_seen_ever') !== '1';
            isNewToday = localStorage.getItem('bm_pv_seen_day') !== dayKey;
        } catch (_) {}

        const inc = this.fsTools.increment;
        const summaryRef = this.fsTools.doc(this.fs, 'global', 'site_views');
        const payload = {
            totalViews: inc(1),
            updatedAt: new Date().toISOString(),
            days: {
                [dayKey]: {
                    views: inc(1),
                    ...(isNewToday ? { uniques: inc(1) } : {})
                }
            },
            pages: { [pageKey]: inc(1) },
            sources: { [source]: inc(1) },
            devices: { [device]: inc(1) }
        };
        if (isNewEver) payload.totalUniqueVisitors = inc(1);
        if (safeTenantKey) payload.tenants = { [safeTenantKey]: inc(1) };

        try {
            await this.fsTools.setDoc(summaryRef, payload, { merge: true });
            try {
                localStorage.setItem('bm_pv_seen_ever', '1');
                localStorage.setItem('bm_pv_seen_day', dayKey);
            } catch (_) {}
        } catch (e) {
            console.warn('⚠️ trackSitePageView failed:', e.message);
        }

        if (typeof window.gtag === 'function' && safeTenantKey && pageKey === 'booking') {
            try {
                window.gtag('event', 'view_salon', { salon_id: safeTenantKey, traffic_source: source });
            } catch (_) {}
        }

        try {
            if (!this.auth || !this.auth.currentUser) {
                try { await this.getCurrentAuthUser(600); } catch (_) {}
            }
            const recentRef = this.fsTools.doc(this.fs, 'global', 'site_views_recent');
            const userLabel = this._resolveVisitorIdentity(pageKey);
            const entry = {
                ts: new Date().toISOString(),
                day: dayKey,
                page: pageKey,
                source,
                device,
                tenantId: safeTenantKey || '',
                userLabel
            };
            await this.fsTools.runTransaction(this.fs, async (tx) => {
                const snap = await tx.get(recentRef);
                const prev = (snap.exists() && Array.isArray(snap.data().items)) ? snap.data().items : [];
                const next = [entry, ...prev].slice(0, 25);
                tx.set(recentRef, { items: next, updatedAt: entry.ts });
            });
        } catch (_) {}
    }

    async getSiteViewsStats() {
        await this.initPromise;
        if (!this.useFirebase || !this.fs || !this.fsTools) {
            return { summary: null, recent: [] };
        }
        try {
            const sumRef = this.fsTools.doc(this.fs, 'global', 'site_views');
            const recRef = this.fsTools.doc(this.fs, 'global', 'site_views_recent');
            const [sumSnap, recSnap] = await Promise.all([
                this.fsTools.getDoc(sumRef),
                this.fsTools.getDoc(recRef)
            ]);
            return {
                summary: sumSnap.exists() ? sumSnap.data() : null,
                recent: (recSnap.exists() && Array.isArray(recSnap.data().items)) ? recSnap.data().items : []
            };
        } catch (e) {
            console.warn('⚠️ getSiteViewsStats failed:', e.message);
            return { summary: null, recent: [] };
        }
    }

    async subscribeSiteViewsStats(callback) {
        await this.initPromise;
        if (!this.useFirebase || !this.fs || !this.fsTools) return () => {};
        const state = { summary: null, recent: [] };
        const sumRef = this.fsTools.doc(this.fs, 'global', 'site_views');
        const recRef = this.fsTools.doc(this.fs, 'global', 'site_views_recent');
        const unsub1 = this.fsTools.onSnapshot(sumRef, (snap) => {
            state.summary = snap.exists() ? snap.data() : null;
            callback({ ...state });
        }, (e) => console.warn('⚠️ subscribeSiteViews summary error:', e.message));
        const unsub2 = this.fsTools.onSnapshot(recRef, (snap) => {
            state.recent = (snap.exists() && Array.isArray(snap.data().items)) ? snap.data().items : [];
            callback({ ...state });
        }, (e) => console.warn('⚠️ subscribeSiteViews recent error:', e.message));
        return () => {
            try { unsub1(); } catch (_) {}
            try { unsub2(); } catch (_) {}
        };
    }
}

const db = new BarberDB();
window.appDB = db;

// ═══════════════════════════════════════════════════════════
// UNIFIED LANGUAGE + MULTI-CURRENCY ENGINE (12 currencies)
// Auto-detection on entry + 1 unified selector (Lang + Currency)
// ═══════════════════════════════════════════════════════════
window.BarberCurrency = (function() {
    const CURRENCIES = {
        KGS: { code: 'KGS', symbol: 'сом', short: 'с', flag: '🇰🇬', label: '🇰🇬 KGS', fullLabel: '🇰🇬 KGS (сом)', rateFromKGS: 1, step: 10 },
        UZS: { code: 'UZS', symbol: 'сум', short: 'сум', flag: '🇺🇿', label: '🇺🇿 UZS', fullLabel: '🇺🇿 UZS (сум)', rateFromKGS: 145, step: 1000 },
        KZT: { code: 'KZT', symbol: '₸', short: '₸', flag: '🇰🇿', label: '🇰🇿 KZT', fullLabel: '🇰🇿 KZT (₸)', rateFromKGS: 5.8, step: 50 },
        TJS: { code: 'TJS', symbol: 'с.', short: 'с.', flag: '🇹🇯', label: '🇹🇯 TJS', fullLabel: '🇹🇯 TJS (с.)', rateFromKGS: 0.125, step: 5 },
        AZN: { code: 'AZN', symbol: '₼', short: '₼', flag: '🇦🇿', label: '🇦🇿 AZN', fullLabel: '🇦🇿 AZN (₼)', rateFromKGS: 0.0195, step: 1 },
        GEL: { code: 'GEL', symbol: '₾', short: '₾', flag: '🇬🇪', label: '🇬🇪 GEL', fullLabel: '🇬🇪 GEL (₾)', rateFromKGS: 0.031, step: 1 },
        AMD: { code: 'AMD', symbol: '֏', short: '֏', flag: '🇦🇲', label: '🇦🇲 AMD', fullLabel: '🇦🇲 AMD (֏)', rateFromKGS: 4.45, step: 100 },
        RUB: { code: 'RUB', symbol: '₽', short: '₽', flag: '🇷🇺', label: '🇷🇺 RUB', fullLabel: '🇷🇺 RUB (₽)', rateFromKGS: 1.1, step: 10 },
        BYN: { code: 'BYN', symbol: 'BYN', short: 'BYN', flag: '🇧🇾', label: '🇧🇾 BYN', fullLabel: '🇧🇾 BYN', rateFromKGS: 0.037, step: 1 },
        TRY: { code: 'TRY', symbol: '₺', short: '₺', flag: '🇹🇷', label: '🇹🇷 TRY', fullLabel: '🇹🇷 TRY (₺)', rateFromKGS: 0.4, step: 10 },
        AED: { code: 'AED', symbol: 'AED', short: 'AED', flag: '🇦🇪', label: '🇦🇪 AED', fullLabel: '🇦🇪 AED', rateFromKGS: 0.042, step: 5 },
        UAH: { code: 'UAH', symbol: '₴', short: '₴', flag: '🇺🇦', label: '🇺🇦 UAH', fullLabel: '🇺🇦 UAH (₴)', rateFromKGS: 0.47, step: 10 },
        MDL: { code: 'MDL', symbol: 'L', short: 'L', flag: '🇲🇩', label: '🇲🇩 MDL', fullLabel: '🇲🇩 MDL (L)', rateFromKGS: 0.205, step: 10 },
        PLN: { code: 'PLN', symbol: 'zł', short: 'zł', flag: '🇵🇱', label: '🇵🇱 PLN', fullLabel: '🇵🇱 PLN (zł)', rateFromKGS: 0.046, step: 5 },
        EUR: { code: 'EUR', symbol: '€', short: '€', flag: '🇪🇺', label: '🇪🇺 EUR', fullLabel: '🇪🇺 EUR (€)', rateFromKGS: 0.0106, step: 1 },
        SAR: { code: 'SAR', symbol: 'SAR', short: 'SAR', flag: '🇸🇦', label: '🇸🇦 SAR', fullLabel: '🇸🇦 SAR', rateFromKGS: 0.043, step: 5 },
        KRW: { code: 'KRW', symbol: '₩', short: '₩', flag: '🇰🇷', label: '🇰🇷 KRW', fullLabel: '🇰🇷 KRW (₩)', rateFromKGS: 16.0, step: 1000 },
        USD: { code: 'USD', symbol: '$', short: '$', flag: '🇺🇸', label: '🇺🇸 USD', fullLabel: '🇺🇸 USD ($)', rateFromKGS: 1 / 87.5, step: 0.5 }
    };

    const UZ_CITIES = ['Ташкент', 'Самарканд', 'Бухара', 'Фергана', 'Андижан', 'Наманган', 'Коканд', 'Чирчик', 'Алмалык', 'Навои', 'Карши', 'Нукус', 'Ургенч', 'Термез'];
    const KZ_CITIES = ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе', 'Тараз', 'Павлодар', 'Атырау', 'Актау', 'Костанай', 'Семей', 'Уральск', 'Усть-Каменогорск', 'Кызылорда', 'Туркестан'];

    function detectTimezoneCountryCurr() {
        try {
            const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
            if (tz.includes('tashkent') || tz.includes('samarkand')) return 'UZS';
            if (tz.includes('almaty') || tz.includes('qyzylorda') || tz.includes('aqtobe') || tz.includes('aqtau') || tz.includes('atyrau') || tz.includes('oral') || tz.includes('qostanay')) return 'KZT';
            if (tz.includes('dushanbe')) return 'TJS';
            if (tz.includes('baku')) return 'AZN';
            if (tz.includes('tbilisi')) return 'GEL';
            if (tz.includes('yerevan')) return 'AMD';
            if (tz.includes('minsk')) return 'BYN';
            if (tz.includes('istanbul')) return 'TRY';
            if (tz.includes('dubai')) return 'AED';
            if (tz.includes('kyiv') || tz.includes('kiev')) return 'UAH';
            if (tz.includes('chisinau')) return 'MDL';
            if (tz.includes('warsaw')) return 'PLN';
            if (tz.includes('berlin') || tz.includes('vienna') || tz.includes('paris')) return 'EUR';
            if (tz.includes('riyadh')) return 'SAR';
            if (tz.includes('seoul')) return 'KRW';
            if (tz.includes('bishkek')) return 'KGS';
        } catch (e) {}
        return 'KGS';
    }

    function detectCountryCurrency(shopOrId, city, country) {
        const idStr = String((shopOrId && shopOrId.id) || shopOrId || '').toLowerCase();
        const ctry = String((shopOrId && (shopOrId.country || shopOrId.countryCode)) || country || '').toLowerCase();
        const cty = String((shopOrId && shopOrId.city) || city || '');
        if (idStr.startsWith('uz-') || ctry.includes('узбек') || ctry === 'uz' || UZ_CITIES.includes(cty)) return 'UZS';
        if (idStr.startsWith('kz-') || ctry.includes('казах') || ctry === 'kz' || KZ_CITIES.includes(cty)) return 'KZT';
        if (idStr.startsWith('tj-') || ctry.includes('таджик') || ctry === 'tj') return 'TJS';
        if (idStr.startsWith('az-') || ctry.includes('азерб') || ctry === 'az') return 'AZN';
        if (idStr.startsWith('ge-') || ctry.includes('груз') || ctry === 'ge') return 'GEL';
        if (idStr.startsWith('am-') || ctry.includes('армен') || ctry === 'am') return 'AMD';
        if (idStr.startsWith('ru-') || ctry.includes('росс') || ctry === 'ru') return 'RUB';
        if (idStr.startsWith('by-') || ctry.includes('белар') || ctry === 'by') return 'BYN';
        if (idStr.startsWith('tr-') || ctry.includes('турц') || ctry === 'tr') return 'TRY';
        if (idStr.startsWith('ae-') || ctry.includes('оаэ') || ctry.includes('эмират') || ctry === 'ae') return 'AED';
        if (idStr.startsWith('ua-') || ctry.includes('украин') || ctry === 'ua') return 'UAH';
        if (idStr.startsWith('md-') || ctry.includes('молдов') || ctry === 'md') return 'MDL';
        if (idStr.startsWith('pl-') || ctry.includes('польш') || ctry === 'pl') return 'PLN';
        if (idStr.startsWith('de-') || ctry.includes('герман') || ctry === 'de') return 'EUR';
        if (idStr.startsWith('sa-') || ctry.includes('сауд') || ctry === 'sa') return 'SAR';
        if (idStr.startsWith('kr-') || ctry.includes('коре') || ctry === 'kr') return 'KRW';
        if (idStr.startsWith('kg-') || ctry.includes('кыргыз') || ctry === 'kg') return 'KGS';
        return null;
    }

    function currencyForLang(lang) {
        const map = {
            en: 'USD', uz: 'UZS', kz: 'KZT', kg: 'KGS',
            tr: 'TRY', pl: 'PLN', de: 'EUR', uk: 'UAH',
            az: 'AZN', ka: 'GEL', hy: 'AMD', tg: 'TJS',
            ar: 'SAR', ko: 'KRW', ro: 'MDL'
        };
        if (map[lang]) return map[lang];
        // Russian is spoken across KG, UZ, KZ — never force Russian Rubles; use local regional currency
        if (lang === 'ru') return detectTimezoneCountryCurr() || 'KGS';
        return detectTimezoneCountryCurr() || 'KGS';
    }

    // Auto-detect initial language & currency on first visit
    (function initAutoDetect() {
        try {
            if (!localStorage.getItem('barber_lang') && !localStorage.getItem('adminLang')) {
                const navLang = ((navigator.language || (navigator.languages && navigator.languages[0]) || 'ru').toLowerCase());
                let detectedLang = 'ru';
                if (navLang.startsWith('uz')) detectedLang = 'uz';
                else if (navLang.startsWith('kk') || navLang.startsWith('kz')) detectedLang = 'kz';
                else if (navLang.startsWith('ky') || navLang.startsWith('kg')) detectedLang = 'kg';
                else if (navLang.startsWith('en')) detectedLang = 'en';
                else if (navLang.startsWith('tr')) detectedLang = 'tr';
                else if (navLang.startsWith('pl')) detectedLang = 'pl';
                else if (navLang.startsWith('de')) detectedLang = 'de';
                else if (navLang.startsWith('uk')) detectedLang = 'uk';
                else if (navLang.startsWith('az')) detectedLang = 'az';
                else if (navLang.startsWith('ka')) detectedLang = 'ka';
                else if (navLang.startsWith('hy')) detectedLang = 'hy';
                else if (navLang.startsWith('tg')) detectedLang = 'tg';
                else if (navLang.startsWith('ar')) detectedLang = 'ar';
                else if (navLang.startsWith('ko')) detectedLang = 'ko';
                else if (navLang.startsWith('ro')) detectedLang = 'ro';
                localStorage.setItem('barber_lang', detectedLang);
                localStorage.setItem('adminLang', detectedLang);
            }
            const savedCurr = localStorage.getItem('barber_currency');
            if (!savedCurr || !CURRENCIES[savedCurr] || (savedCurr === 'RUB' && localStorage.getItem('barber_currency_manual') !== '1')) {
                const curLang = localStorage.getItem('barber_lang') || localStorage.getItem('adminLang') || 'ru';
                localStorage.setItem('barber_currency', currencyForLang(curLang));
            }
        } catch (e) {}
    })();

    function getActive() {
        const saved = localStorage.getItem('barber_currency');
        if (saved && CURRENCIES[saved]) {
            if (saved === 'RUB' && localStorage.getItem('barber_currency_manual') !== '1' && localStorage.getItem('barber_currency_shop') !== 'RU') {
                return detectTimezoneCountryCurr() || 'KGS';
            }
            return saved;
        }
        const curLang = localStorage.getItem('barber_lang') || localStorage.getItem('adminLang') || 'ru';
        return currencyForLang(curLang);
    }

    function syncCurrencySelects(code) {
        try {
            if (typeof document === 'undefined' || !document.querySelectorAll) return;
            const active = (code && CURRENCIES[code]) ? code : getActive();
            const codes = Object.keys(CURRENCIES);
            document.querySelectorAll('#currency-select, #currencySelect').forEach(sel => {
                if (!sel) return;
                if (!sel.options || sel.options.length !== codes.length) {
                    const useFull = sel.getAttribute('data-curr-full') === '1';
                    sel.innerHTML = '';
                    codes.forEach(cCode => {
                        const opt = document.createElement('option');
                        opt.value = cCode;
                        opt.textContent = useFull ? CURRENCIES[cCode].fullLabel : cCode;
                        sel.appendChild(opt);
                    });
                }
                sel.value = active;
            });
        } catch (e) {}
    }

    function updateUnifiedSelectLabels() {
        const LANG_ORDER = ['ru', 'kg', 'uz', 'kz', 'en', 'tr', 'pl', 'de', 'uk', 'az', 'ka', 'hy', 'tg', 'ar', 'ko', 'ro'];
        const LANG_FULL = {
            ru: 'Русский', kg: 'Кыргызча', uz: "O'zbek", kz: 'Қазақша', en: 'English',
            tr: 'Türkçe', pl: 'Polski', de: 'Deutsch', uk: 'Українська',
            az: 'Azərbaycan', ka: 'ქართული', hy: 'Հայերեն', tg: 'Тоҷикӣ',
            ar: 'العربية', ko: '한국어', ro: 'Română'
        };
        document.querySelectorAll('#lang-select, #langSelect').forEach(sel => {
            if (!sel || !sel.options) return;
            const opts = Array.from(sel.options);
            const isFull = opts.some(o => /Русский|English|Кыргызча|O'zbek|Қазақша/.test(o.textContent || ''));
            const curVal = sel.value || localStorage.getItem('barber_lang') || 'ru';
            if (opts.length !== LANG_ORDER.length && typeof document !== 'undefined' && document.createElement) {
                sel.innerHTML = '';
                LANG_ORDER.forEach(code => {
                    const opt = document.createElement('option');
                    opt.value = code;
                    opt.textContent = isFull ? LANG_FULL[code] : code.toUpperCase();
                    sel.appendChild(opt);
                });
                sel.value = LANG_FULL[curVal] ? curVal : 'ru';
            } else {
                opts.forEach(opt => {
                    if (LANG_FULL[opt.value]) {
                        opt.textContent = isFull ? LANG_FULL[opt.value] : opt.value.toUpperCase();
                    }
                });
            }
        });
        syncCurrencySelects();
    }

    function syncSelects(code) {
        updateUnifiedSelectLabels();
        syncCurrencySelects(code);
    }

    let _currToastTimer = null;
    function showToast(code) {
        try {
            if (typeof document === 'undefined' || !document.body) return;
            const c = CURRENCIES[code || getActive()];
            if (!c) return;
            let el = document.getElementById('bm-lang-toast');
            if (!el) {
                el = document.createElement('div');
                el.id = 'bm-lang-toast';
                el.style.cssText = 'position:fixed;left:50%;bottom:104px;transform:translateX(-50%) translateY(12px);z-index:99999;background:rgba(28,28,30,0.88);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);color:#f5f5f7;border:1px solid rgba(255,255,255,0.16);box-shadow:0 12px 32px rgba(0,0,0,0.38);padding:9px 16px;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:-0.01em;pointer-events:none;opacity:0;transition:opacity 0.22s ease,transform 0.28s cubic-bezier(0.22,1,0.36,1);white-space:nowrap;';
                document.body.appendChild(el);
            }
            el.textContent = `${c.flag} ${c.code} · ${c.symbol}`;
            requestAnimationFrame(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateX(-50%) translateY(0)';
            });
            clearTimeout(_currToastTimer);
            _currToastTimer = setTimeout(() => {
                el.style.opacity = '0';
                el.style.transform = 'translateX(-50%) translateY(10px)';
            }, 1800);
        } catch (_) {}
    }

    function setActive(code, isManual) {
        if (!CURRENCIES[code]) code = detectTimezoneCountryCurr() || 'KGS';
        localStorage.setItem('barber_currency', code);
        if (isManual) localStorage.setItem('barber_currency_manual', '1');
        syncSelects(code);
        window.dispatchEvent(new CustomEvent('barber:currency', { detail: { currency: code } }));
        if (isManual) showToast(code);
        return code;
    }

    function syncByLang(lang) {
        if (localStorage.getItem('barber_currency_manual') === '1') {
            const manual = getActive();
            syncSelects(manual);
            return manual;
        }
        let targetCurr = getActive();
        const langCurrMap = {
            kg: 'KGS', uz: 'UZS', kz: 'KZT', en: 'USD',
            tr: 'TRY', pl: 'PLN', de: 'EUR', uk: 'UAH',
            az: 'AZN', ka: 'GEL', hy: 'AMD', tg: 'TJS',
            ar: 'SAR', ko: 'KRW', ro: 'MDL'
        };
        if (langCurrMap[lang]) {
            targetCurr = langCurrMap[lang];
        } else if (lang === 'ru') {
            // Keep KG/UZ/KZ local currency when switching to Russian UI
            if (targetCurr === 'RUB' || targetCurr === 'USD') {
                targetCurr = detectTimezoneCountryCurr() || 'KGS';
            }
        }
        localStorage.setItem('barber_currency', targetCurr);
        syncSelects(targetCurr);
        window.dispatchEvent(new CustomEvent('barber:currency', { detail: { currency: targetCurr } }));
        return targetCurr;
    }

    function autoSelectByCountry(shopOrCountry, city) {
        if (localStorage.getItem('barber_currency_manual') === '1') {
            const manual = getActive();
            syncSelects(manual);
            return manual;
        }
        const shopCurr = detectCountryCurrency(shopOrCountry, city);
        const curLang = localStorage.getItem('barber_lang') || localStorage.getItem('adminLang') || 'ru';
        const targetCurr = shopCurr || (curLang === 'en' ? 'USD' : detectTimezoneCountryCurr()) || 'KGS';
        localStorage.setItem('barber_currency', targetCurr);
        if (shopCurr === 'RUB') {
            localStorage.setItem('barber_currency_shop', 'RU');
        } else {
            localStorage.removeItem('barber_currency_shop');
        }
        syncSelects(targetCurr);
        return targetCurr;
    }

    function convert(amount, fromCode, toCode) {
        const num = Number(amount) || 0;
        if (num === 0) return 0;
        const from = CURRENCIES[fromCode] || CURRENCIES.KGS;
        const to = CURRENCIES[toCode || getActive()] || CURRENCIES.KGS;
        if (from.code === to.code) return num;
        const inKgs = num / from.rateFromKGS;
        const raw = inKgs * to.rateFromKGS;
        if (to.code === 'USD') {
            return raw >= 10 ? Math.round(raw) : Math.round(raw * 2) / 2;
        }
        if (to.step > 1 && raw >= to.step * 2) {
            return Math.round(raw / to.step) * to.step;
        }
        return Math.round(raw);
    }

    function format(amount, fromCode, useShort, toCode) {
        const targetCode = toCode || getActive();
        const c = CURRENCIES[targetCode] || CURRENCIES.KGS;
        const val = convert(amount, fromCode || 'KGS', targetCode);
        const sym = useShort ? c.short : c.symbol;
        if (c.code === 'USD' || c.code === 'EUR') {
            const strVal = Number.isInteger(val) ? String(val) : val.toFixed(2).replace(/\.00$/, '');
            return c.symbol + strVal;
        }
        return val.toLocaleString('ru-RU') + ' ' + sym;
    }

    function symbol(useShort, code) {
        const c = CURRENCIES[code || getActive()] || CURRENCIES.KGS;
        return useShort ? c.short : c.symbol;
    }

    return {
        CURRENCIES,
        getActive,
        setActive,
        syncByLang,
        autoSelectByCountry,
        detectCountryCurrency,
        convert,
        format,
        symbol,
        syncSelects,
        syncCurrencySelects,
        showToast,
        updateUnifiedSelectLabels
    };
})();

// ═══ UNIFIED LANGUAGE MANAGER (URL ?lang= > localStorage > Cookie > navigator.language) ═══
window.BarberLang = (function () {
    const SUPPORTED = ['ru', 'kg', 'uz', 'kz', 'en', 'tr', 'pl', 'de', 'uk', 'az', 'ka', 'hy', 'tg', 'ar', 'ko', 'ro'];
    const HTML_LANG = {
        ru: 'ru', kg: 'ky', uz: 'uz', kz: 'kk', en: 'en',
        tr: 'tr', pl: 'pl', de: 'de', uk: 'uk',
        az: 'az', ka: 'ka', hy: 'hy', tg: 'tg',
        ar: 'ar', ko: 'ko', ro: 'ro'
    };
    const LABELS = {
        ru: '🇷🇺 Русский',
        kg: '🇰🇬 Кыргызча',
        uz: "🇺🇿 O'zbekcha",
        kz: '🇰🇿 Қазақша',
        en: '🇬🇧 English',
        tr: '🇹🇷 Türkçe',
        pl: '🇵🇱 Polski',
        de: '🇩🇪 Deutsch',
        uk: '🇺🇦 Українська',
        az: '🇦🇿 Azərbaycan',
        ka: '🇬🇪 ქართული',
        hy: '🇦🇲 Հայերեն',
        tg: '🇹🇯 Тоҷикӣ',
        ar: '🇸🇦 العربية',
        ko: '🇰🇷 한국어',
        ro: '🇷🇴 Română'
    };
    const COOKIE_NAME = 'bm_lang_v1';
    const COOKIE_MAX_AGE = 180 * 86400; // 180 days

    function normalize(raw) {
        const s = String(raw || '').trim().toLowerCase();
        if (s === 'ky' || s === 'kg' || s.startsWith('ky-') || s.startsWith('kg-')) return 'kg';
        if (s === 'kk' || s === 'kz' || s.startsWith('kk-') || s.startsWith('kz-')) return 'kz';
        if (s === 'uz' || s.startsWith('uz-')) return 'uz';
        if (s === 'en' || s.startsWith('en-')) return 'en';
        if (s === 'ru' || s.startsWith('ru-')) return 'ru';
        if (s === 'tr' || s.startsWith('tr-')) return 'tr';
        if (s === 'pl' || s.startsWith('pl-')) return 'pl';
        if (s === 'de' || s.startsWith('de-')) return 'de';
        if (s === 'uk' || s === 'ua' || s.startsWith('uk-') || s.startsWith('ua-')) return 'uk';
        if (s === 'az' || s.startsWith('az-')) return 'az';
        if (s === 'ka' || s === 'ge' || s.startsWith('ka-') || s.startsWith('ge-')) return 'ka';
        if (s === 'hy' || s === 'am' || s.startsWith('hy-') || s.startsWith('am-')) return 'hy';
        if (s === 'tg' || s === 'tj' || s.startsWith('tg-') || s.startsWith('tj-')) return 'tg';
        if (s === 'ar' || s.startsWith('ar-')) return 'ar';
        if (s === 'ko' || s === 'kr' || s.startsWith('ko-') || s.startsWith('kr-')) return 'ko';
        if (s === 'ro' || s === 'md' || s.startsWith('ro-') || s.startsWith('md-')) return 'ro';
        return '';
    }

    function readCookie() {
        try {
            const parts = String(document.cookie || '').split(';');
            const prefix = COOKIE_NAME + '=';
            for (let i = 0; i < parts.length; i++) {
                const c = parts[i].trim();
                if (c.startsWith(prefix)) {
                    return normalize(decodeURIComponent(c.slice(prefix.length)));
                }
            }
        } catch (_) {}
        return '';
    }

    function writeCookie(lang) {
        try {
            const norm = normalize(lang) || 'ru';
            const secure = (typeof location !== 'undefined' && location.protocol === 'https:') ? '; Secure' : '';
            document.cookie = `${COOKIE_NAME}=${encodeURIComponent(norm)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
        } catch (_) {}
    }

    function applyHtmlLang(lang) {
        try {
            if (typeof document !== 'undefined' && document.documentElement) {
                const norm = normalize(lang) || 'ru';
                document.documentElement.lang = HTML_LANG[norm] || 'ru';
                document.documentElement.dir = norm === 'ar' ? 'rtl' : 'ltr';
            }
        } catch (_) {}
    }

    function save(lang) {
        const norm = normalize(lang) || 'ru';
        try {
            localStorage.setItem('barber_lang', norm);
            localStorage.setItem('adminLang', norm);
        } catch (_) {}
        writeCookie(norm);
        applyHtmlLang(norm);
        return norm;
    }

    function resolveInitial() {
        try {
            // 1. Explicit URL parameter ?lang=
            if (typeof window !== 'undefined' && window.location && window.location.search) {
                const p = new URLSearchParams(window.location.search);
                const fromUrl = normalize(p.get('lang'));
                if (fromUrl) {
                    save(fromUrl);
                    return fromUrl;
                }
            }
        } catch (_) {}

        try {
            // 2. Saved localStorage preference
            const stored = normalize(localStorage.getItem('barber_lang') || localStorage.getItem('adminLang'));
            if (stored) {
                writeCookie(stored);
                applyHtmlLang(stored);
                return stored;
            }
        } catch (_) {}

        // 3. First-party cookie backup (survives iOS PWA / storage cleanup)
        const fromCookie = readCookie();
        if (fromCookie) {
            save(fromCookie);
            return fromCookie;
        }

        // 4. Browser language detection
        let detected = 'ru';
        try {
            const nav = (typeof navigator !== 'undefined' && (navigator.language || (navigator.languages && navigator.languages[0]))) || 'ru';
            detected = normalize(nav) || 'ru';
        } catch (_) {}
        applyHtmlLang(detected);
        return detected;
    }

    let _toastTimer = null;
    function showToast(lang) {
        try {
            if (typeof document === 'undefined' || !document.body) return;
            const norm = normalize(lang) || 'ru';
            let el = document.getElementById('bm-lang-toast');
            if (!el) {
                el = document.createElement('div');
                el.id = 'bm-lang-toast';
                el.setAttribute('role', 'status');
                el.setAttribute('aria-live', 'polite');
                el.style.cssText = 'position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom, 0px));transform:translate(-50%, 14px);opacity:0;z-index:99999;pointer-events:none;background:rgba(28,28,30,0.92);color:#f5f5f7;border:1px solid rgba(255,255,255,0.16);backdrop-filter:saturate(180%) blur(18px);-webkit-backdrop-filter:saturate(180%) blur(18px);padding:9px 16px;border-radius:999px;font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;font-size:13px;font-weight:700;letter-spacing:-0.01em;box-shadow:0 12px 32px rgba(0,0,0,0.34);transition:opacity 0.22s ease, transform 0.26s cubic-bezier(0.22,1,0.36,1);white-space:nowrap;display:inline-flex;align-items:center;gap:6px;';
                document.body.appendChild(el);
            }
            const currSym = (window.BarberCurrency && window.BarberCurrency.symbol) ? window.BarberCurrency.symbol(false) : '';
            const label = LABELS[norm] || LABELS.ru;
            el.textContent = currSym ? `${label} · ${currSym}` : label;
            void el.offsetWidth;
            el.style.opacity = '1';
            el.style.transform = 'translate(-50%, 0)';
            clearTimeout(_toastTimer);
            _toastTimer = setTimeout(() => {
                el.style.opacity = '0';
                el.style.transform = 'translate(-50%, 10px)';
            }, 1600);
        } catch (_) {}
    }

    function listenCrossTab(onChange) {
        if (typeof window === 'undefined' || typeof onChange !== 'function') return;
        window.addEventListener('storage', (e) => {
            if (!e || (e.key !== 'barber_lang' && e.key !== 'adminLang')) return;
            const next = normalize(e.newValue);
            if (!next) return;
            applyHtmlLang(next);
            try { onChange(next); } catch (_) {}
        });
    }

    try {
        applyHtmlLang(resolveInitial());
    } catch (_) {}

    return {
        SUPPORTED,
        HTML_LANG,
        LABELS,
        normalize,
        readCookie,
        writeCookie,
        applyHtmlLang,
        save,
        resolveInitial,
        showToast,
        listenCrossTab
    };
})();



