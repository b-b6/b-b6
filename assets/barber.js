/**
 * Персональный кабинет Соло-Мастера (barber.html?id={tenant_id})
 * - Одноколоночная сетка записей на сегодня (только личные слоты)
 * - Личная статистика и автоподсчет заработка по % (без доступа к чужим кассам)
 * - Личный статус («Активен / Пауза») и выбор рабочих дней (ПН-ВС)
 * - Собственные услуги, цены и личный QR-код (без шага выбора мастера при записи)
 */

let soloProfile = {
    id: 1,
    name: 'Топ-Мастер',
    spec: 'Fade • Борода • Классика',
    active: true,
    workDays: ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'],
    workStart: '10:00',
    workEnd: '21:00',
    commissionPct: 60,
    pin: '1111'
};

let soloBookingsCache = [];
let soloReviewsCache = [];
let soloServicesCache = [];
let soloSettingsCache = {};
let lastSeenPushTs = Date.now();
let soloBookingsInitialized = false;
let soloKnownBookingIds = new Set();
let soloKnownCancelledIds = new Set();
let soloSuppressedAlertIds = new Set();
let soloAlertedKeys = new Set();
let soloToastTimer = null;
let soloLatestToastDate = '';
let soloPendingTgBindCode = '';

async function soloApiPost(path, payload) {
    const token = (window.appDB && window.appDB.getIdToken) ? await window.appDB.getIdToken() : '';
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(path, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload || {})
    });
    const data = await res.json().catch(() => ({ ok: false, error: 'Bad server response' }));
    if (!res.ok && !data.error) data.error = `HTTP ${res.status}`;
    return { status: res.status, data };
}

function getTodayIso() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

window.addEventListener('DOMContentLoaded', async () => {
    const dateInput = document.getElementById('solo-schedule-date');
    if (dateInput) dateInput.value = getTodayIso();

    const tenantId = String(window.appDB ? window.appDB.tenantId : '');
    let savedSession = window.BarberMobileBridge ? window.BarberMobileBridge.getSession() : null;
    const urlParams = new URLSearchParams(window.location.search);
    const hasExplicitUrlId = Boolean(urlParams.get('id') || urlParams.get('shop'));
    if (!hasExplicitUrlId && savedSession && savedSession.role === 'master' && /^\d+$/.test(String(savedSession.tenantId || '')) && String(savedSession.tenantId) !== tenantId) {
        window.location.replace(`barber.html?id=${encodeURIComponent(savedSession.tenantId)}`);
        return;
    }

    // FAST-PATH INSTANT REVEAL FOR RETURNING AUTHORIZED MASTER:
    // If local session/sessionStorage + cached tenant list already authorize this exact numeric ID,
    // unlock UI and paint cached state in < 20ms while cloud sync runs in parallel!
    let cachedTenants = [];
    try { cachedTenants = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]'); } catch (_) {}
    const cachedMasterRec = Array.isArray(cachedTenants)
        ? cachedTenants.find(t => String(t.id) === tenantId && t.role === 'master')
        : null;
    const hasLocalSessionAuth = Boolean(
        cachedMasterRec &&
        /^\d+$/.test(tenantId) &&
        (
            (sessionStorage.getItem('barberSoloAuth') === 'true' && sessionStorage.getItem('barberSoloAuthTenantId') === tenantId) ||
            (savedSession && savedSession.role === 'master' && String(savedSession.tenantId) === tenantId)
        )
    );

    let masterRecord = cachedMasterRec;
    let isSuperAdminInspectingOther = false;
    if (hasLocalSessionAuth) {
        sessionStorage.setItem('barberSoloAuth', 'true');
        sessionStorage.setItem('barberSoloAuthTenantId', tenantId);
        document.body.classList.remove('auth-pending');
        // Paint immediately from cache (0 ms delay)
        hydrateSoloFromCacheSync(masterRecord);
        const badgeFast = document.getElementById('master-tenant-badge');
        if (badgeFast) badgeFast.textContent = `ID: ${tenantId}`;
        renderSoloHeader();
        renderWorkDaysUI();
        renderSoloSchedule();
        renderSoloReviews();
        try { renderSoloQRCode(); } catch (_) {}
        if (typeof window.renderSoloWeekStrip === 'function') window.renderSoloWeekStrip();
    } else {
        // STRICT TENANT ISOLATION FOR SOLO MASTER (first-time / uncached auth verification)
        let tenants = [];
        try {
            tenants = window.appDB && window.appDB.getGlobalTenants
                ? await window.appDB.getGlobalTenants()
                : cachedTenants;
        } catch (e) {}
        if (!Array.isArray(tenants) || tenants.length === 0) {
            tenants = [
                { id: '1001', email: '1001', pin: '1001', role: 'owner', shopName: 'Shine Barbershop', catalogId: 'shine_barbershop' },
                { id: '2001', email: '2001', pin: '2001', role: 'master', shopName: 'Азамат (Top Barber)' }
            ];
        }

        if (!savedSession && window.BarberMobileBridge && window.BarberMobileBridge.hydrateSessionFromBackup) {
            try { savedSession = await window.BarberMobileBridge.hydrateSessionFromBackup(); } catch (_) {}
            if (!hasExplicitUrlId && savedSession && savedSession.role === 'master' && /^\d+$/.test(String(savedSession.tenantId || '')) && String(savedSession.tenantId) !== tenantId) {
                window.location.replace(`barber.html?id=${encodeURIComponent(savedSession.tenantId)}`);
                return;
            }
        }

        const authUser = (window.appDB && window.appDB.getCurrentAuthUser)
            ? await window.appDB.getCurrentAuthUser(1800)
            : null;

        masterRecord = tenants.find(t => String(t.id) === tenantId && t.role === 'master');
        if (!masterRecord && authUser && window.appDB && window.appDB.resolvePartnerTenant) {
            const resolvedMaster = window.appDB.resolvePartnerTenant(authUser, tenants, 'master', tenantId);
            if (resolvedMaster && String(resolvedMaster.id) !== tenantId) {
                window.location.replace(`barber.html?id=${encodeURIComponent(resolvedMaster.id)}`);
                return;
            }
            masterRecord = resolvedMaster;
        }

        const matchedMasterAuth = Boolean(
            authUser && masterRecord && window.appDB && window.appDB.matchTenantOwner &&
            window.appDB.matchTenantOwner(masterRecord, authUser)
        );

        const isAuthedForThisMaster = Boolean(
            masterRecord &&
            /^\d+$/.test(tenantId) &&
            (
                matchedMasterAuth ||
                (sessionStorage.getItem('barberSoloAuth') === 'true' && sessionStorage.getItem('barberSoloAuthTenantId') === tenantId) ||
                (savedSession && savedSession.role === 'master' && String(savedSession.tenantId) === tenantId)
            )
        );

        if (!isAuthedForThisMaster) {
            sessionStorage.removeItem('barberSoloAuth');
            sessionStorage.removeItem('barberSoloAuthTenantId');
            window.location.replace('app.html?switch_role=1');
            return;
        }

        sessionStorage.setItem('barberSoloAuth', 'true');
        sessionStorage.setItem('barberSoloAuthTenantId', tenantId);
        document.body.classList.remove('auth-pending');
        isSuperAdminInspectingOther = Boolean(
            authUser &&
            window.appDB &&
            window.appDB.isSuperAdminEmail && window.appDB.isSuperAdminEmail(authUser.email) &&
            window.appDB.isDirectTenantOwner && !window.appDB.isDirectTenantOwner(masterRecord, authUser)
        );
        if (matchedMasterAuth && window.appDB.canAutoBackfillOwnerUid && window.appDB.canAutoBackfillOwnerUid(masterRecord, authUser) && window.appDB.bindEmailToTenant) {
            try { masterRecord = await window.appDB.bindEmailToTenant(masterRecord.id, authUser, { onlyIfSameEmail: true }); } catch (_) {}
        }
    }

    if (!isSuperAdminInspectingOther && window.BarberMobileBridge && window.BarberMobileBridge.mountPartnerEmailBindBanner) {
        window.BarberMobileBridge.mountPartnerEmailBindBanner({
            tenantRecord: masterRecord,
            role: 'master',
            mountTargetSelector: 'main.container'
        });
    }

    const badge = document.getElementById('master-tenant-badge');
    if (badge) badge.textContent = `ID: ${tenantId}`;
    if (window.BarberMobileBridge && window.BarberMobileBridge.setDynamicManifest) {
        window.BarberMobileBridge.setDynamicManifest({
            role: 'master',
            id: tenantId,
            name: (masterRecord && masterRecord.shopName) || soloProfile.name || ''
        });
    }

    // Register push notifications for master role
    if (window.BarberMobileBridge && window.BarberMobileBridge.registerPushNotifications) {
        window.BarberMobileBridge.registerPushNotifications(tenantId, 'master');
    }

    // Parallel cloud boot (cuts 5 sequential round-trips down to 1!)
    await Promise.all([
        loadSoloStateFromDB(masterRecord),
        renderSoloServices(),
        refreshBookingsAndRender()
    ]);
    try { renderSoloHeader(); } catch (e) { console.error('renderSoloHeader error:', e); }
    try { renderWorkDaysUI(); } catch (e) { console.error('renderWorkDaysUI error:', e); }
    try { renderSoloSchedule(); } catch (e) { console.error('renderSoloSchedule error:', e); }
    try { syncSoloPushUI(); } catch (e) { console.error('syncSoloPushUI error:', e); }
    try { renderSoloNotifFeed(); } catch (e) { console.error('renderSoloNotifFeed error:', e); }
    try { renderSoloQRCode(); } catch (e) { console.error('renderSoloQRCode error:', e); }
    try { initSubscriptions(); } catch (e) { console.error('initSubscriptions error:', e); }
    try { startSoloReminderTicker(); } catch (e) { console.error('startSoloReminderTicker error:', e); }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            refreshBookingsAndRender();
            syncSoloPushUI();
            checkUpcomingSoloReminders();
        }
    });
});

const DAY_CODE_TO_NUM = { 'ВС': 0, 'ПН': 1, 'ВТ': 2, 'СР': 3, 'ЧТ': 4, 'ПТ': 5, 'СБ': 6 };

function mapWorkDaysToNumbers(daysArr) {
    if (!Array.isArray(daysArr)) return [1, 2, 3, 4, 5, 6];
    return daysArr.map(d => DAY_CODE_TO_NUM[d]).filter(n => typeof n === 'number');
}

function hydrateSoloFromCacheSync(masterRecord) {
    if (!window.appDB || !window.appDB.getCachedSync) return;
    try {
        const settings = window.appDB.getCachedSync('barber_settings', {}) || {};
        const masters = window.appDB.getCachedSync('barber_masters', []) || [];
        const bks = window.appDB.getCachedSync('barber_bookings', []) || [];
        const revs = window.appDB.getCachedSync('barber_reviews', []) || [];
        const srvs = window.appDB.getCachedSync('barber_services', []) || [];
        const primaryMaster = (Array.isArray(masters) && masters[0]) || { id: 1, name: 'Мастер', spec: 'Барбер' };
        const defaultName = (masterRecord && masterRecord.shopName) || ('Топ-Мастер #' + (window.appDB.tenantId || '1'));
        soloProfile = {
            ...soloProfile,
            id: primaryMaster.id || 1,
            name: settings.soloMasterName || (primaryMaster.name && primaryMaster.name !== 'Мастер' ? primaryMaster.name : defaultName),
            spec: settings.soloMasterSpec || (primaryMaster.spec && primaryMaster.spec !== 'Барбер' ? primaryMaster.spec : soloProfile.spec),
            photo: settings.soloMasterPhoto || primaryMaster.photo || '',
            mapAvatar: settings.soloMapAvatar || '',
            active: settings.soloMasterActive !== undefined ? Boolean(settings.soloMasterActive) : true,
            workDays: Array.isArray(settings.soloWorkDays) ? settings.soloWorkDays : soloProfile.workDays,
            workStart: settings.soloWorkStart || settings.workStart || settings.openTime || '10:00',
            workEnd: settings.soloWorkEnd || settings.workEnd || settings.closeTime || '21:00',
            commissionPct: Number(settings.soloCommissionPct || primaryMaster.commission || primaryMaster.share || 60),
            pin: settings.soloPin || settings.adminPin || (masterRecord && masterRecord.pin) || '1111'
        };
        if (Object.keys(settings).length) soloSettingsCache = settings;
        if (Array.isArray(bks)) soloBookingsCache = bks;
        if (Array.isArray(revs)) soloReviewsCache = revs;
        if (Array.isArray(srvs)) soloServicesCache = srvs;
    } catch (_) {}
}

async function loadSoloStateFromDB(masterRecord) {
    if (!window.appDB) return;
    try {
        const [rawSettings, rawMasters] = await Promise.all([
            window.appDB.getSettings().catch(() => ({})),
            window.appDB.getMasters().catch(() => ([]))
        ]);
        const settings = rawSettings || {};
        const masters = rawMasters || [];
        const primaryMaster = masters[0] || { id: 1, name: 'Мастер', spec: 'Барбер' };

        const defaultName = (masterRecord && masterRecord.shopName) || ('Топ-Мастер #' + (window.appDB.tenantId || '1'));
        const defaultPin = (masterRecord && masterRecord.pin) || '1111';
        soloProfile = {
            id: primaryMaster.id || 1,
            name: settings.soloMasterName || (primaryMaster.name && primaryMaster.name !== 'Мастер' ? primaryMaster.name : defaultName),
            spec: settings.soloMasterSpec || (primaryMaster.spec && primaryMaster.spec !== 'Барбер' ? primaryMaster.spec : 'Fade • Борода • Классика'),
            photo: settings.soloMasterPhoto || primaryMaster.photo || '',
            mapAvatar: settings.soloMapAvatar || '',
            active: settings.soloMasterActive !== undefined ? Boolean(settings.soloMasterActive) : true,
            workDays: Array.isArray(settings.soloWorkDays) ? settings.soloWorkDays : ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'],
            workStart: settings.soloWorkStart || settings.workStart || settings.openTime || '10:00',
            workEnd: settings.soloWorkEnd || settings.workEnd || settings.closeTime || '21:00',
            commissionPct: Number(settings.soloCommissionPct || primaryMaster.commission || primaryMaster.share || 60),
            pin: settings.soloPin || settings.adminPin || defaultPin
        };

        let settingsDirty = false;
        const tidStr = String((window.appDB && window.appDB.tenantId) || 'master').replace(/[^a-zA-Z0-9_-]/g, '');
        if (!settings.solo_push_topic) {
            settings.solo_push_topic = `bmap_solo_${tidStr}_${Math.random().toString(36).slice(2, 8)}`;
            settingsDirty = true;
        }
        if (settings.solo_push_enabled === undefined) {
            settings.solo_push_enabled = true;
            settingsDirty = true;
        }
        if (settings.solo_reminder_minutes === undefined) {
            settings.solo_reminder_minutes = 15;
            settingsDirty = true;
        }
        soloSettingsCache = settings;
        renderSoloPortfolioEditor();

        if (!settings.soloMode || !settings.soloMasterName || settingsDirty) {
            const updatedInit = {
                ...settings,
                soloMode: true,
                soloMasterName: soloProfile.name,
                soloMasterSpec: soloProfile.spec,
                soloMasterPhoto: soloProfile.photo || settings.soloMasterPhoto || '',
                soloMapAvatar: soloProfile.mapAvatar || settings.soloMapAvatar || '',
                soloMasterActive: soloProfile.active,
                soloWorkDays: soloProfile.workDays,
                workingDays: mapWorkDaysToNumbers(soloProfile.workDays),
                openTime: soloProfile.workStart,
                closeTime: soloProfile.workEnd,
                soloPin: soloProfile.pin
            };
            soloSettingsCache = updatedInit;
            await window.appDB.saveSettings(updatedInit);
        }

        const nameInput = document.getElementById('solo-name-input');
        const specInput = document.getElementById('solo-spec-input');
        const pinInput = document.getElementById('solo-pin-input');
        const commInput = document.getElementById('solo-commission-input');
        const startInput = document.getElementById('solo-work-start');
        const endInput = document.getElementById('solo-work-end');
        const tgInput = document.getElementById('solo-tg-token');
        const colorInput = document.getElementById('solo-theme-color');

        if (nameInput) nameInput.value = soloProfile.name;
        if (specInput) specInput.value = soloProfile.spec;
        if (pinInput) pinInput.value = soloProfile.pin;
        if (commInput) commInput.value = soloProfile.commissionPct;
        if (startInput) startInput.value = soloProfile.workStart;
        if (endInput) endInput.value = soloProfile.workEnd;
        if (tgInput) tgInput.value = '';
        if (colorInput && settings.design && settings.design.accentColor) {
            colorInput.value = settings.design.accentColor;
        }

        if (window.BarberMobileBridge && window.BarberMobileBridge.syncRemoteLocationsToMap) {
            window.BarberMobileBridge.syncRemoteLocationsToMap().then(() => {
                populateSoloMapInputs(soloSettingsCache || settings);
            }).catch(() => {});
        }
        populateSoloMapInputs(settings);
    } catch (e) {
        console.warn('loadSoloStateFromDB error:', e);
    }
}

function renderSoloHeader() {
    const titleEl = document.getElementById('master-display-name');
    const avatarEl = document.getElementById('master-avatar-letter');
    const avatarImg = document.getElementById('master-avatar-img');
    const prevLetter = document.getElementById('solo-photo-preview-letter');
    const prevImg = document.getElementById('solo-photo-preview-img');
    const rmBtn = document.getElementById('solo-photo-remove-btn');
    const statusBtn = document.getElementById('status-toggle-btn');
    const statusText = document.getElementById('status-toggle-text');

    const letter = (soloProfile.name || 'М').trim().charAt(0).toUpperCase() || 'М';
    const photo = soloProfile.photo || '';

    if (titleEl) titleEl.textContent = soloProfile.name;
    if (avatarEl) {
        avatarEl.textContent = letter;
        avatarEl.style.display = photo ? 'none' : '';
    }
    if (avatarImg) {
        if (photo) {
            avatarImg.src = photo;
            avatarImg.style.display = 'block';
        } else {
            avatarImg.style.display = 'none';
            avatarImg.removeAttribute('src');
        }
    }
    if (prevLetter) {
        prevLetter.textContent = letter;
        prevLetter.style.display = photo ? 'none' : '';
    }
    if (prevImg) {
        if (photo) {
            prevImg.src = photo;
            prevImg.style.display = 'block';
        } else {
            prevImg.style.display = 'none';
            prevImg.removeAttribute('src');
        }
    }
    if (rmBtn) rmBtn.style.display = photo ? 'inline-flex' : 'none';

    if (statusBtn && statusText) {
        if (soloProfile.active) {
            statusBtn.className = 'status-toggle-btn active';
            statusText.textContent = (window.barberTr ? window.barberTr('status_active', 'Активен') : 'Активен');
        } else {
            statusBtn.className = 'status-toggle-btn paused';
            statusText.textContent = (window.barberTr ? window.barberTr('status_paused', 'На паузе') : 'На паузе');
        }
    }
}

window.toggleMasterActiveStatus = function () {
    soloProfile.active = !soloProfile.active;
    renderSoloHeader();
    saveSoloProfile(false);
};

function renderWorkDaysUI() {
    document.querySelectorAll('#workdays-selector .day-btn').forEach(btn => {
        const day = btn.getAttribute('data-day');
        btn.classList.toggle('on', soloProfile.workDays.includes(day));
    });
}

window.toggleWorkDay = function (dayCode) {
    const idx = soloProfile.workDays.indexOf(dayCode);
    if (idx >= 0) {
        if (soloProfile.workDays.length > 1) {
            soloProfile.workDays.splice(idx, 1);
        }
    } else {
        soloProfile.workDays.push(dayCode);
    }
    renderWorkDaysUI();
    saveSoloProfile(false);
};

window.saveSoloProfile = async function (showToast) {
    const nameInput = document.getElementById('solo-name-input');
    const specInput = document.getElementById('solo-spec-input');
    const pinInput = document.getElementById('solo-pin-input');
    const commInput = document.getElementById('solo-commission-input');
    const startInput = document.getElementById('solo-work-start');
    const endInput = document.getElementById('solo-work-end');

    if (showToast && pinInput) {
        const cleanPin = pinInput.value.replace(/\D/g, '').trim();
        if (!/^\d{4}$/.test(cleanPin)) {
            alert('PIN-код для входа должен состоять ровно из 4 цифр!');
            return;
        }
        soloProfile.pin = cleanPin;
    } else if (pinInput && /^\d{4}$/.test(pinInput.value.replace(/\D/g, '').trim())) {
        soloProfile.pin = pinInput.value.replace(/\D/g, '').trim();
    }

    if (nameInput && nameInput.value.trim()) soloProfile.name = nameInput.value.trim();
    if (specInput && specInput.value.trim()) soloProfile.spec = specInput.value.trim();
    if (commInput) soloProfile.commissionPct = Math.min(100, Math.max(1, Number(commInput.value) || 60));
    if (startInput && startInput.value) soloProfile.workStart = startInput.value;
    if (endInput && endInput.value) soloProfile.workEnd = endInput.value;

    const numericWorkingDays = mapWorkDaysToNumbers(soloProfile.workDays);

    if (window.appDB) {
        try {
            const settings = (await window.appDB.getSettings()) || {};
            const updatedSettings = {
                ...settings,
                soloMode: true,
                soloMasterName: soloProfile.name,
                soloMasterSpec: soloProfile.spec,
                soloMasterPhoto: soloProfile.photo || settings.soloMasterPhoto || '',
                soloMapAvatar: soloProfile.mapAvatar || settings.soloMapAvatar || '',
                soloMasterActive: soloProfile.active,
                active: soloProfile.active,
                soloWorkDays: soloProfile.workDays,
                workingDays: numericWorkingDays,
                soloWorkStart: soloProfile.workStart,
                soloWorkEnd: soloProfile.workEnd,
                workStart: soloProfile.workStart,
                workEnd: soloProfile.workEnd,
                openTime: soloProfile.workStart,
                closeTime: soloProfile.workEnd,
                soloCommissionPct: soloProfile.commissionPct,
                soloPin: soloProfile.pin
            };
            soloSettingsCache = updatedSettings;
            await window.appDB.saveSettings(updatedSettings);
            if (updatedSettings.soloMapVisible && isFinite(parseFloat(updatedSettings.lat)) && isFinite(parseFloat(updatedSettings.lon))) {
                publishSoloMapPin(updatedSettings).catch(() => {});
            }

            const masters = (await window.appDB.getMasters()) || [];
            const updatedMaster = {
                id: soloProfile.id || 1,
                name: soloProfile.name,
                spec: soloProfile.spec,
                photo: soloProfile.photo || '',
                rating: '5.0',
                reviews: 45,
                commission: soloProfile.commissionPct,
                share: soloProfile.commissionPct,
                active: soloProfile.active,
                workDays: soloProfile.workDays,
                workingDays: numericWorkingDays
            };
            if (masters.length === 0) {
                await window.appDB.saveMasters([updatedMaster]);
            } else {
                masters[0] = { ...masters[0], ...updatedMaster };
                await window.appDB.saveMasters(masters);
            }

            // Sync updated name & 4-digit PIN atomically to global_saas_tenants so app.html login & Super Admin stay in sync
            if (window.appDB.upsertGlobalTenant) {
                const tenants = window.appDB.getGlobalTenants ? await window.appDB.getGlobalTenants() : [];
                const myT = Array.isArray(tenants) ? tenants.find(t => String(t.id) === String(window.appDB.tenantId)) : null;
                if (myT) {
                    const patch = { id: myT.id, shopName: soloProfile.name };
                    if (/^\d{4}$/.test(String(soloProfile.pin))) patch.pin = String(soloProfile.pin);
                    await window.appDB.upsertGlobalTenant(patch);
                }
            } else if (window.appDB.getGlobalTenants && window.appDB.saveGlobalTenants) {
                const tenants = await window.appDB.getGlobalTenants();
                const myT = Array.isArray(tenants) ? tenants.find(t => String(t.id) === String(window.appDB.tenantId)) : null;
                if (myT) {
                    myT.shopName = soloProfile.name;
                    if (/^\d{4}$/.test(String(soloProfile.pin))) {
                        myT.pin = String(soloProfile.pin);
                    }
                    await window.appDB.saveGlobalTenants(tenants);
                }
            }
        } catch (e) {
            console.error('saveSoloProfile error:', e);
        }
    }

    renderSoloHeader();
    renderSoloSchedule();
    if (showToast) {
        alert('✅ Настройки соло-мастера сохранены!');
    }
};

// ================= SINGLE-COLUMN SCHEDULE & PERSONAL EARNINGS =================
window.shiftScheduleDate = function (daysDelta) {
    const dateInput = document.getElementById('solo-schedule-date');
    if (!dateInput) return;
    const cur = dateInput.value ? new Date(dateInput.value + 'T12:00:00') : new Date();
    cur.setDate(cur.getDate() + daysDelta);
    const yyyy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, '0');
    const dd = String(cur.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
    renderSoloSchedule();
    if (typeof window.renderSoloWeekStrip === 'function') window.renderSoloWeekStrip();
};

async function refreshBookingsAndRender() {
    if (window.appDB) {
        try {
            const [bks, revs] = await Promise.all([
                window.appDB.getBookings().catch(() => soloBookingsCache),
                window.appDB.getReviews ? window.appDB.getReviews().catch(() => soloReviewsCache) : Promise.resolve(soloReviewsCache)
            ]);
            soloBookingsCache = Array.isArray(bks) ? bks : [];
            soloReviewsCache = Array.isArray(revs) ? revs : [];
            processBookingsDiff(soloBookingsCache);
        } catch (e) {
            console.warn('refreshBookingsAndRender error:', e);
        }
    }
    renderSoloSchedule();
    renderSoloReviews();
    checkUpcomingSoloReminders();
}

function getSoloBookingsForDate(dateStr) {
    return soloBookingsCache.filter(b => {
        if (b.date !== dateStr) return false;
        if (b.status === 'cancelled') return false;
        if (!b.masterId || String(b.masterId) === String(soloProfile.id) || b.masterName === soloProfile.name) {
            return true;
        }
        return true;
    });
}

function renderSoloUpcomingBanner(dateStr, bookingsOnDate) {
    const bannerEl = document.getElementById('solo-upcoming-banner');
    if (!bannerEl) return;
    const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
    const clientBookingsOnDate = (bookingsOnDate || [])
        .filter(b => b && !b.isBreak && b.status !== 'cancelled')
        .sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));

    if (clientBookingsOnDate.length > 0) {
        const badges = clientBookingsOnDate.map(b => {
            const cName = esc(b.name || b.clientName || 'Клиент');
            const cTime = esc(b.time || '');
            const cSrv = esc(b.service || b.serviceName || 'Стрижка');
            const doneTag = b.status === 'completed' ? '✓ ' : '';
            return `<span style="display:inline-flex; align-items:center; gap:4px; background:#fff; border:1px solid var(--burgundy-line); color:var(--navy); padding:4px 9px; border-radius:8px; font-size:11.5px; font-weight:700;">${doneTag}<b>${cTime}</b> · ${cName} (${cSrv})</span>`;
        }).join('');
        const trB = (k, fb) => (window.barberTr ? window.barberTr(k, fb) : fb);
        bannerEl.style.display = 'block';
        bannerEl.innerHTML = `<div style="background:var(--burgundy-soft); border:1px solid var(--burgundy-line); border-radius:14px; padding:11px 13px;">
            <div style="font-size:12px; font-weight:800; color:var(--burgundy); margin-bottom:7px; display:flex; align-items:center; gap:6px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${esc(trB('bookings_on_date', 'Записи на'))} ${esc(dateStr)} (${clientBookingsOnDate.length}):</div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">${badges}</div>
        </div>`;
        return;
    }

    const futureBookings = (soloBookingsCache || [])
        .filter(b => b && !b.isBreak && b.status !== 'cancelled' && b.date && b.date > dateStr)
        .sort((a, b) => (String(a.date) + ' ' + String(a.time || '')).localeCompare(String(b.date) + ' ' + String(b.time || '')));

    if (futureBookings.length > 0) {
        const nextB = futureBookings[0];
        const trB = (k, fb) => (window.barberTr ? window.barberTr(k, fb) : fb);
        bannerEl.style.display = 'block';
        bannerEl.innerHTML = `<div style="background:var(--navy-soft); border:1px solid var(--navy-line); border-radius:14px; padding:10px 12px; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div style="font-size:12px; color:var(--navy); font-weight:700; display:flex; align-items:center; gap:6px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg><span>${trB('empty_day_on', 'На') ? esc(trB('empty_day_on', 'На')) + ' ' : ''}${esc(dateStr)} ${esc(trB('empty_day_none', 'записей нет. Ближайшая:'))} <b>${esc(nextB.date)} ${esc(trB('word_at', 'в'))} ${esc(nextB.time || '')}</b> (${esc(nextB.name || trB('word_client', 'Клиент'))})</span></div>
            <button type="button" class="btn-outline" style="padding:5px 10px; font-size:11.5px;" onclick="jumpToNotifBooking('${esc(nextB.date)}')">${esc(trB('btn_open_day', 'Открыть →'))}</button>
        </div>`;
        return;
    }

    bannerEl.style.display = 'none';
    bannerEl.innerHTML = '';
}

function renderSoloReviews() {
    const listEl = document.getElementById('solo-reviews-list');
    const summaryEl = document.getElementById('solo-reviews-summary');
    if (!listEl) return;
    const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
    const reviews = Array.isArray(soloReviewsCache) ? soloReviewsCache : [];

    if (summaryEl) {
        if (reviews.length > 0) {
            const sum = reviews.reduce((acc, r) => acc + (parseInt(r.rating, 10) || 5), 0);
            const avg = (sum / reviews.length).toFixed(1);
            summaryEl.className = 'push-status-pill on';
            summaryEl.textContent = `★ ${avg} · ${reviews.length}`;
        } else {
            summaryEl.className = 'push-status-pill off';
            summaryEl.textContent = (window.barberTr ? window.barberTr('reviews_empty_pill', 'Пока нет отзывов') : 'Пока нет отзывов');
        }
    }

    if (reviews.length === 0) {
        const emptyDesc = window.barberTr ? window.barberTr('reviews_empty_desc', 'Отзывов пока нет — после записи клиент сможет оценить вашу работу.') : 'Отзывов пока нет — после записи клиент сможет оценить вашу работу.';
        listEl.innerHTML = `<div style="text-align:center; padding:14px; font-size:12.5px; color:var(--text-muted); background:var(--bg-card); border-radius:12px;">${esc(emptyDesc)}</div>`;
        return;
    }

    listEl.innerHTML = reviews.slice(-10).reverse().map(r => {
        const rat = Math.min(5, Math.max(1, parseInt(r.rating, 10) || 5));
        const isVerified = (window.appDB && window.appDB.isReviewVerifiedVisit)
            ? window.appDB.isReviewVerifiedVisit(r, soloBookingsCache, true)
            : Boolean(r && r.verifiedVisit);
        const verifiedLbl = window.barberTr ? window.barberTr('verified_visit_badge', '✓ Подтверждённый визит') : '✓ Подтверждённый визит';
        const defComment = window.barberTr ? window.barberTr('review_default_comment', 'Отличная работа!') : 'Отличная работа!';
        const verifiedBadge = isVerified
            ? `<span style="display:inline-flex;align-items:center;gap:3px;background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:2px 7px;border-radius:999px;font-size:11px;font-weight:800;">${esc(verifiedLbl)}</span>`
            : '';
        return `<div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:12px 14px; margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; min-width:0;">
                    <strong style="font-size:13.5px; color:var(--navy);">${esc(r.clientName || 'Клиент')}</strong>
                    ${verifiedBadge}
                </div>
                <span style="color:#f59e0b; font-size:13px; font-weight:800; flex-shrink:0;">${'★'.repeat(rat)}${'☆'.repeat(5 - rat)}</span>
            </div>
            <div style="font-size:13px; color:var(--text-main); line-height:1.4;">${esc(r.comment || defComment)}</div>
            <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">${esc(r.date || '')}</div>
        </div>`;
    }).join('');
}

window.renderSoloSchedule = function () {
    const dateInput = document.getElementById('solo-schedule-date');
    const dateStr = (dateInput && dateInput.value) ? dateInput.value : getTodayIso();
    const bookings = getSoloBookingsForDate(dateStr);
    renderSoloUpcomingBanner(dateStr, bookings);

    // Period stats (day / week / month)
    const isoShift = (iso, delta) => {
        const d = new Date(iso + 'T12:00:00');
        d.setDate(d.getDate() + delta);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };
    const periodMode = (typeof soloStatsPeriod !== 'undefined') ? soloStatsPeriod : 'day';
    let periodBookings = bookings;
    if (periodMode === 'week') {
        const fromIso = isoShift(dateStr, -6);
        periodBookings = (soloBookingsCache || []).filter(b => b && !b.isBreak && b.date >= fromIso && b.date <= dateStr);
    } else if (periodMode === 'month') {
        const ym = dateStr.slice(0, 7);
        periodBookings = (soloBookingsCache || []).filter(b => b && !b.isBreak && String(b.date || '').startsWith(ym));
    }
    if (typeof document.querySelectorAll === 'function') {
        document.querySelectorAll('#solo-stats-period-bar .period-pill').forEach(p => p.classList.toggle('active', p.dataset.period === periodMode));
    }

    // Update personal stats & commission auto-calculation
    const activeCurr = window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS';
    const completedOrActive = periodBookings.filter(b => b.status !== 'cancelled' && !b.isBreak);
    const completedCount = periodBookings.filter(b => b.status === 'completed').length;
    const convertSoloPrice = (val, fromCurr, toCurr) => {
        const num = Number(val) || 0;
        if (!num || !window.BarberCurrency) return num;
        return window.BarberCurrency.convert(num, fromCurr || 'KGS', toCurr || activeCurr);
    };
    const grossSum = completedOrActive.reduce((acc, b) => acc + convertSoloPrice(b.price, b.currency, activeCurr), 0);
    const pct = Number(soloProfile.commissionPct) || 60;
    const rawNet = grossSum * (pct / 100);
    const netEarnings = activeCurr === 'USD' ? Math.round(rawNet * 100) / 100 : Math.round(rawNet);

    const statCountEl = document.getElementById('stat-today-count');
    const statCompEl = document.getElementById('stat-completed-count');
    const statGrossEl = document.getElementById('stat-gross-sum');
    const statPctEl = document.getElementById('stat-commission-pct');
    const statNetEl = document.getElementById('stat-net-earnings');

    const fmtSolo = (val, base, short) => window.BarberCurrency ? window.BarberCurrency.format(val, base || 'KGS', short) : (val.toLocaleString('ru-RU') + (short ? ' с' : ' сом'));

    if (statCountEl) statCountEl.textContent = String(completedOrActive.length);
    if (statCompEl) {
        const payTotals = { cash: 0, transfer: 0, card: 0 };
        periodBookings.forEach(b => { if (b.status === 'completed' && payTotals[b.paymentMethod] !== undefined) payTotals[b.paymentMethod]++; });
        const trB = (k, fb) => (window.barberTr ? window.barberTr(k, fb) : fb);
        const payStr = (payTotals.cash || payTotals.transfer || payTotals.card)
            ? ` · ${trB('pay_cash', 'нал')} ${payTotals.cash} / ${trB('pay_transfer', 'перевод')} ${payTotals.transfer} / ${trB('pay_card', 'карта')} ${payTotals.card}` : '';
        statCompEl.textContent = `${completedCount} ${trB('stat_completed_word', 'выполнено')}${payStr}`;
    }
    const statLblEl = (typeof document.querySelector === 'function') ? document.querySelector('[data-i18n="stat_t_lbl"]') : null;
    if (statLblEl) {
        const trB = (k, fb) => (window.barberTr ? window.barberTr(k, fb) : fb);
        statLblEl.textContent = periodMode === 'week'
            ? trB('stat_week_lbl', 'Записей за 7 дней')
            : (periodMode === 'month' ? trB('stat_month_lbl', 'Записей за месяц') : trB('stat_t_lbl', 'Записей сегодня'));
    }
    if (typeof renderSoloDormantClients === 'function') renderSoloDormantClients();
    if (statGrossEl) statGrossEl.textContent = fmtSolo(grossSum, activeCurr, true);
    if (statPctEl) statPctEl.textContent = String(pct);
    if (statNetEl) statNetEl.textContent = fmtSolo(netEarnings, activeCurr, true);

    // Build 1-column slots from workStart to workEnd using BookingLogic (with 30-min granularity and night shift support)
    const rawSlots = (window.BookingLogic && window.BookingLogic.buildRawAvailableTimes)
        ? window.BookingLogic.buildRawAvailableTimes(soloProfile.workStart || '10:00', soloProfile.workEnd || '21:00')
        : [];

    const slotsSet = new Set(rawSlots);
    if (slotsSet.size === 0) {
        const startH = parseInt((soloProfile.workStart || '10:00').split(':')[0], 10) || 10;
        const endH = parseInt((soloProfile.workEnd || '21:00').split(':')[0], 10) || 21;
        for (let h = startH; h <= endH; h++) {
            slotsSet.add(`${String(h).padStart(2, '0')}:00`);
            slotsSet.add(`${String(h).padStart(2, '0')}:30`);
        }
    }
    bookings.forEach(b => {
        if (b.time) slotsSet.add(b.time);
    });

    const parseMinutes = (t) => {
        const parts = String(t).split(':').map(Number);
        let m = (parts[0] || 0) * 60 + (parts[1] || 0);
        if (parts[0] < 6) m += 24 * 60; // night shift e.g. 00:00, 01:00
        return m;
    };
    const sortedTimes = Array.from(slotsSet).sort((a, b) => parseMinutes(a) - parseMinutes(b));

    const container = document.getElementById('solo-slots-container');
    if (!container) return;

    const BL = window.BookingLogic;
    const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
    const slotOffsets = (BL && BL.resolveScheduleMinuteOffsets) ? BL.resolveScheduleMinuteOffsets(sortedTimes) : [];
    const fmtMinsToHHMM = (m) => {
        const w = ((m % 1440) + 1440) % 1440;
        return String(Math.floor(w / 60)).padStart(2, '0') + ':' + String(w % 60).padStart(2, '0');
    };
    const activeDayBookings = bookings.filter(b => b.status !== 'cancelled').map(b => {
        const startM = (BL && BL.alignTimeToScheduleMinutes) ? BL.alignTimeToScheduleMinutes(b.time, slotOffsets) : parseMinutes(b.time);
        const durM = (BL && BL.getBookingDuration) ? BL.getBookingDuration(b, soloServicesCache) : (Number(b.duration) || (b.isBreak ? 30 : 45));
        return { b, startM, endM: startM + durM, durM };
    });

    const trB = (k, fb) => (window.barberTr ? window.barberTr(k, fb) : fb);
    container.innerHTML = sortedTimes.map((timeStr, idx) => {
        const booking = bookings.find(b => b.time === timeStr);
        if (booking) {
            if (booking.isBreak) {
                return `
                    <div class="slot-row" style="background:rgba(255,251,235,0.88); border:1px dashed #f59e0b; padding:10px 14px; border-radius:14px; margin-bottom:8px; display:flex; align-items:center; justify-content:space-between;">
                        <div class="slot-time" style="color:#b45309; font-weight:800; font-size:15px;">${esc(timeStr)}</div>
                        <div class="slot-info" style="display:flex; align-items:center; gap:8px;">
                            <span style="font-size:13px; font-weight:700; color:#b45309; display:inline-flex; align-items:center; gap:5px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg> ${esc(trB('break_lbl', 'Перерыв / Обед'))}</span>
                            <span style="font-size:11px; color:#d97706; background:#fef3c7; border:1px solid #fde68a; padding:2px 7px; border-radius:6px; font-weight:600;">${esc(trB('break_closed', 'Онлайн закрыто'))}</span>
                        </div>
                        <div class="slot-actions">
                            <button class="btn-outline" style="padding:6px 11px; font-size:11.5px; border-color:#f59e0b; color:#b45309; background:#fff;" onclick="toggleSoloBreak('${esc(timeStr)}')">${esc(trB('btn_remove_break', 'Снять'))}</button>
                        </div>
                    </div>
                `;
            }
            const isDone = booking.status === 'completed';
            const clientName = esc(booking.name || booking.clientName || trB('word_client', 'Клиент'));
            const clientPhone = esc(booking.phone || booking.clientPhone || '—');
            const serviceName = esc(booking.service || booking.serviceName || 'Стрижка');
            const cleanPhone = (window.BarberMobileBridge && window.BarberMobileBridge.normalizeWhatsAppPhone)
                ? window.BarberMobileBridge.normalizeWhatsAppPhone(booking.phone || booking.clientPhone || '')
                : String(booking.phone || booking.clientPhone || '').replace(/[^0-9]/g, '');
            const masterCutRaw = (Number(booking.price) || 0) * (pct / 100);
            const masterCut = (booking.currency === 'USD') ? Math.round(masterCutRaw * 100) / 100 : Math.round(masterCutRaw);
            const bDur = (BL && BL.getBookingDuration) ? BL.getBookingDuration(booking, soloServicesCache) : (Number(booking.duration) || 45);
            const durTag = bDur > 30 ? `<span style="font-size:11px; color:var(--text-muted); margin-left:6px;">(${bDur} ${esc(trB('word_min', 'мин'))})</span>` : '';
            const payLblMap = { cash: trB('pay_cash', 'нал'), transfer: trB('pay_transfer', 'перевод'), card: trB('pay_card', 'карта') };
            return `
                <div class="slot-row ${isDone ? 'completed' : 'booked'}">
                    <div class="slot-time">${esc(timeStr)}</div>
                    <div class="slot-info">
                        <div class="slot-client">
                            ${clientName}
                            <span style="font-size: 11.5px; color: var(--gold); font-weight: 800; margin-left: 6px;">
                                +${fmtSolo(masterCut, booking.currency, true)} (${fmtSolo(booking.price || 0, booking.currency, true)})
                            </span>
                        </div>
                        <div class="slot-service">
                            ${serviceName}${durTag} · ${clientPhone}
                        </div>
                    </div>
                    <div class="slot-actions">
                        ${!isDone ? `<button class="btn-gold" style="padding: 6px 10px; font-size: 11.5px;" onclick="openSoloPayModal('${esc(booking.id)}')" title="${esc(trB('btn_done', 'Готово'))}">${esc(trB('btn_done', 'Готово'))}</button>` : `<span style="color: var(--green); font-size: 12px; font-weight: 800;">${esc(trB('lbl_paid', 'Оплачено'))}${booking.paymentMethod && payLblMap[booking.paymentMethod] ? ' · ' + esc(payLblMap[booking.paymentMethod]) : ''}</span>`}
                        ${cleanPhone ? `<button type="button" class="btn-outline" style="padding: 6px 9px; border-color:rgba(22,163,74,0.4); color:#15803d; font-weight:800; display:inline-flex; align-items:center; gap:4px;" onclick="openSoloBookingWhatsApp('${esc(booking.id)}')" title="WhatsApp"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg> WA</button>` : ''}
                        <button type="button" class="btn-outline" style="padding: 6px 8px; display:inline-flex; align-items:center;" onclick="copySoloBookingTicket('${esc(booking.id)}')" title="${esc(trB('btn_copy_link', 'Копировать'))}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button>
                        <button type="button" class="btn-outline" style="padding: 6px 8px; color: #ef4444; display:inline-flex; align-items:center;" onclick="cancelSoloBooking('${esc(booking.id)}')" title="${esc(trB('btn_cancel', 'Отменить'))}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
                    </div>
                </div>
            `;
        }

        const slotM = slotOffsets[idx] !== undefined ? slotOffsets[idx] : parseMinutes(timeStr);
        const ongoing = activeDayBookings.find(item => item.b.time !== timeStr && item.startM < slotM + 30 && item.endM > slotM);
        if (ongoing) {
            const oClient = esc(ongoing.b.name || ongoing.b.clientName || (ongoing.b.isBreak ? trB('break_short', 'Перерыв') : trB('word_client', 'Клиент')));
            const oUntil = fmtMinsToHHMM(ongoing.endM);
            return `
                <div class="slot-row booked" style="opacity:0.75; background:rgba(248,250,252,0.85);">
                    <div class="slot-time" style="color:var(--text-muted);">${esc(timeStr)}</div>
                    <div class="slot-info" style="display:flex; align-items:center; gap:7px;">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        <span style="font-size:12.5px; color:var(--text-muted); font-weight:700;">${esc(trB('busy_until', 'Занято до'))} ${esc(oUntil)} (${oClient})</span>
                    </div>
                    <div class="slot-actions">
                        <span style="font-size:11px; color:var(--text-muted); font-weight:600;">${esc(trB('lbl_busy', 'Занято'))}</span>
                    </div>
                </div>
            `;
        }

        return `
            <div class="slot-row free">
                <div class="slot-time" style="color: var(--text-muted);">${esc(timeStr)}</div>
                <div class="slot-info" style="display: flex; align-items: center;">
                    <span style="font-size: 13px; color: var(--text-muted); font-weight: 600;">${esc(trB('free_slot', 'Свободное окно'))}</span>
                </div>
                <div class="slot-actions" style="display:flex; gap:6px;">
                    <button class="btn-outline" onclick="openAddBookingModal('${esc(timeStr)}')">${esc(trB('btn_book_slot', '+ Записать'))}</button>
                    <button class="btn-outline" style="color:#b45309; border-color:rgba(217,119,6,0.32); padding:6px 8px; display:inline-flex; align-items:center;" onclick="toggleSoloBreak('${esc(timeStr)}')" title="${esc(trB('break_lbl', 'Перерыв / Обед'))}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg></button>
                </div>
            </div>
        `;
    }).join('');
};

let soloStatsPeriod = 'day';
let soloPayPendingId = null;

window.setSoloStatsPeriod = function (p) {
    soloStatsPeriod = (p === 'week' || p === 'month') ? p : 'day';
    renderSoloSchedule();
};

window.openSoloPayModal = function (bookingId) {
    soloPayPendingId = bookingId;
    const m = document.getElementById('solo-pay-modal');
    if (m) m.classList.add('show');
};
window.closeSoloPayModal = function () {
    soloPayPendingId = null;
    const m = document.getElementById('solo-pay-modal');
    if (m) m.classList.remove('show');
};
window.confirmSoloPay = async function (method) {
    const id = soloPayPendingId;
    window.closeSoloPayModal();
    if (id) await window.markSoloBookingDone(id, method);
};

// ================= DORMANT CLIENTS (25+ days) =================
function renderSoloDormantClients() {
    const panel = document.getElementById('solo-dormant-panel');
    const listEl = document.getElementById('solo-dormant-list');
    const cntEl = document.getElementById('solo-dormant-count');
    if (!panel || !listEl) return;
    const BMB = window.BarberMobileBridge;
    if (!BMB || !BMB.findDormantClients) { panel.style.display = 'none'; return; }
    const list = BMB.findDormantClients(soloBookingsCache || [], 25);
    if (!list.length) { panel.style.display = 'none'; return; }
    const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
    const lang = (typeof currentBarberLang !== 'undefined' && currentBarberLang) || 'ru';
    const ctx = { lang, shopName: soloProfile.name || 'BarberMap', bookingUrl: getSoloBookingUrl() };
    panel.style.display = '';
    if (cntEl) cntEl.textContent = String(list.length);
    listEl.innerHTML = list.slice(0, 8).map(c => `
        <div class="dormant-row">
            <div class="dormant-info">
                <div class="dormant-name">${esc(c.name)}</div>
                <div class="dormant-sub">${esc(c.phone)} · ${c.daysSince} дн. назад</div>
            </div>
            <a class="dormant-wa" href="${esc(BMB.buildDormantReminderWhatsAppUrl(c, ctx))}" target="_blank" rel="noopener">Напомнить</a>
        </div>`).join('');
}
window.renderSoloDormantClients = renderSoloDormantClients;

// ================= PORTFOLIO GALLERY =================
const PORTFOLIO_MAX = 8;

function compressPortfolioFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('read'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('img'));
            img.onload = () => {
                const max = 560;
                const ratio = Math.min(1, max / Math.max(img.width, img.height));
                const w = Math.max(1, Math.round(img.width * ratio));
                const h = Math.max(1, Math.round(img.height * ratio));
                const canvas = document.createElement('canvas');
                canvas.width = w; canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', 0.72));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function safeMediaUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(raw)) return raw;
    if (/^assets\/[a-zA-Z0-9_.\-/]+$/.test(raw) && !raw.includes('..')) return raw;
    return '';
}

function renderSoloPortfolioEditor() {
    const grid = document.getElementById('solo-portfolio-grid');
    const cnt = document.getElementById('solo-portfolio-count');
    if (!grid) return;
    const list = (soloSettingsCache && Array.isArray(soloSettingsCache.portfolio)) ? soloSettingsCache.portfolio : [];
    if (cnt) cnt.textContent = `${list.length} / ${PORTFOLIO_MAX}`;
    if (!list.length) {
        const empTxt = window.barberTr ? window.barberTr('portfolio_empty', 'Добавьте фото своих работ — клиенты выбирают глазами') : 'Добавьте фото своих работ — клиенты выбирают глазами';
        const escEmp = window.escapeHTML ? window.escapeHTML(empTxt) : empTxt;
        grid.innerHTML = `<div class="portfolio-empty">${escEmp}</div>`;
        return;
    }
    const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
    grid.innerHTML = list.map(p => `<div class="pf-item"><img src="${esc(safeMediaUrl(p.url))}" alt=""><button type="button" class="pf-del" onclick="deleteSoloPortfolioPhoto('${esc(p.id)}')" aria-label="Удалить"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>`).join('');
}
window.renderSoloPortfolioEditor = renderSoloPortfolioEditor;

window.handleSoloPortfolioUpload = async function (input) {
    if (!window.appDB || !input || !input.files) return;
    const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
    const current = Array.isArray(st.portfolio) ? st.portfolio.slice() : [];
    const files = Array.from(input.files).slice(0, PORTFOLIO_MAX - current.length);
    if (!files.length) { alert(`Максимум ${PORTFOLIO_MAX} фото.`); input.value = ''; return; }
    for (let i = 0; i < files.length; i++) {
        try {
            const url = await compressPortfolioFile(files[i]);
            current.push({ id: 'p_' + Date.now() + '_' + i, url });
        } catch (e) {}
    }
    st.portfolio = current.slice(0, PORTFOLIO_MAX);
    soloSettingsCache = st;
    await window.appDB.saveSettings(st);
    input.value = '';
    renderSoloPortfolioEditor();
};

window.deleteSoloPortfolioPhoto = async function (photoId) {
    if (!window.appDB) return;
    const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
    st.portfolio = (Array.isArray(st.portfolio) ? st.portfolio : []).filter(p => String(p.id) !== String(photoId));
    soloSettingsCache = st;
    await window.appDB.saveSettings(st);
    renderSoloPortfolioEditor();
};

window.markSoloBookingDone = async function (bookingId, paymentMethod) {
    const payMethod = ['cash', 'transfer', 'card'].includes(paymentMethod) ? paymentMethod : 'cash';
    if (!window.appDB) return;
    let updatedBooking = null;
    let bookings = [];
    if (window.appDB.mutateBooking) {
        bookings = await window.appDB.mutateBooking(bookingId, (b) => {
            updatedBooking = { ...b, status: 'completed', paymentMethod: payMethod };
            return updatedBooking;
        });
    } else {
        bookings = (await window.appDB.getBookings()) || [];
        const b = bookings.find(x => String(x.id) === String(bookingId));
        if (b) {
            b.status = 'completed';
            b.paymentMethod = payMethod;
            updatedBooking = b;
            await window.appDB.saveBookings(bookings);
        }
    }
    if (updatedBooking) {
        soloBookingsCache = bookings;
        renderSoloSchedule();
        renderSoloReviews();
        if (window.BarberMobileBridge && window.BarberMobileBridge.cancelSoloMasterReminder) {
            window.BarberMobileBridge.cancelSoloMasterReminder(window.appDB.tenantId, updatedBooking, soloSettingsCache).catch(() => {});
        }
    }
};

window.cancelSoloBooking = async function (bookingId) {
    if (!window.appDB) return;
    const ok = window.GlisseDialog
        ? await window.GlisseDialog.confirm({
            title: 'Отменить запись?',
            description: 'Слот освободится для других клиентов. Это действие нельзя отменить.',
            cancelText: 'Назад',
            confirmText: 'Отменить запись',
            destructive: true
        })
        : confirm('Отменить эту запись?');
    if (!ok) return;
    let cancelledBooking = null;
    soloSuppressedAlertIds.add('cancel_' + bookingId);
    soloKnownCancelledIds.add(String(bookingId));
    let bookings = [];
    if (window.appDB.mutateBooking) {
        bookings = await window.appDB.mutateBooking(bookingId, (b) => {
            cancelledBooking = { ...b, status: 'cancelled' };
            return cancelledBooking;
        });
    } else {
        bookings = (await window.appDB.getBookings()) || [];
        const b = bookings.find(x => String(x.id) === String(bookingId));
        if (b) {
            b.status = 'cancelled';
            cancelledBooking = b;
            await window.appDB.saveBookings(bookings);
        }
    }
    if (cancelledBooking) {
        soloBookingsCache = bookings;
        renderSoloSchedule();
        if (window.BarberMobileBridge && window.BarberMobileBridge.cancelSoloMasterReminder) {
            window.BarberMobileBridge.cancelSoloMasterReminder(window.appDB.tenantId, cancelledBooking, soloSettingsCache).catch(() => {});
        }
    }
};

window.openAddBookingModal = async function (prefillTime) {
    const modal = document.getElementById('manual-booking-modal');
    const srvSelect = document.getElementById('mb-service-select');
    const timeInput = document.getElementById('mb-time-input');
    const waLangEl = document.getElementById('mb-wa-lang');
    if (prefillTime && timeInput) timeInput.value = prefillTime;
    if (waLangEl) {
        try {
            const savedWaLang = localStorage.getItem('barber_manual_wa_lang');
            if (savedWaLang && ['ru', 'kg', 'uz', 'kz'].includes(savedWaLang)) {
                waLangEl.value = savedWaLang;
            } else {
                const activeCurr = window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS';
                waLangEl.value = activeCurr === 'UZS' ? 'uz' : (activeCurr === 'KZT' ? 'kz' : 'kg');
            }
        } catch (e) { waLangEl.value = 'kg'; }
    }

    if (srvSelect && window.appDB) {
        if (!soloServicesCache.length) {
            soloServicesCache = (await window.appDB.getServices()) || [];
        }
        srvSelect.innerHTML = soloServicesCache.map(s => {
            const title = s.name || (s.strings && s.strings.ru ? s.strings.ru.title : 'Услуга');
            const prc = window.BarberCurrency ? window.BarberCurrency.format(s.price, s.currency || 'KGS') : `${s.price} сом`;
            return `<option value="${s.id}">${title} — ${prc}</option>`;
        }).join('');
    }
    if (modal) modal.classList.add('show');
};

window.closeAddBookingModal = function () {
    const modal = document.getElementById('manual-booking-modal');
    if (modal) modal.classList.remove('show');
};

function getSoloWhatsAppContext(langOverride) {
    const st = soloSettingsCache || {};
    const boundShop = (typeof getBoundCatalogPointForSolo === 'function') ? getBoundCatalogPointForSolo() : null;
    const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : '';
    const langSel = document.getElementById('mb-wa-lang');
    let lang = langOverride || (langSel && langSel.value);
    if (!lang) {
        try { lang = localStorage.getItem('barber_manual_wa_lang') || 'kg'; } catch (e) { lang = 'kg'; }
    }
    const bookingUrl = (window.BarberMobileBridge && window.BarberMobileBridge.getUniversalBookLink && tid)
        ? window.BarberMobileBridge.getUniversalBookLink(tid, true)
        : '';
    return {
        lang: lang || 'kg',
        isSolo: true,
        shopName: soloProfile.name || st.soloMasterName || 'Мастер',
        masterName: soloProfile.name || st.soloMasterName || '',
        city: st.city || (boundShop && boundShop.city) || '',
        address: st.address || (boundShop && boundShop.address) || '',
        bookingUrl
    };
}

window.openSoloBookingWhatsApp = function (bookingId) {
    const b = soloBookingsCache.find(x => String(x.id) === String(bookingId));
    if (!b || !window.BarberMobileBridge || !window.BarberMobileBridge.openBookingWhatsAppChat) return;
    const res = window.BarberMobileBridge.openBookingWhatsAppChat(b, getSoloWhatsAppContext());
    if (!res.opened) {
        alert('У клиента не указан корректный номер телефона для WhatsApp.');
    }
};

window.copySoloBookingTicket = function (bookingId) {
    const b = soloBookingsCache.find(x => String(x.id) === String(bookingId));
    if (!b || !window.BarberMobileBridge || !window.BarberMobileBridge.buildWhatsAppBookingMessage) return;
    const text = window.BarberMobileBridge.buildWhatsAppBookingMessage(b, getSoloWhatsAppContext());
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showSoloToastBanner('📋 Талон скопирован!', 'Можете вставить и отправить клиенту в WhatsApp / Instagram / Telegram', b.date, 4000);
        }).catch(() => alert(text));
    } else {
        alert(text);
    }
};

window.saveManualSoloBooking = async function () {
    if (!window.appDB) return;
    const nameEl = document.getElementById('mb-client-name');
    const phoneEl = document.getElementById('mb-client-phone');
    const clientName = (nameEl ? nameEl.value.trim() : '') || 'Клиент';
    const rawPhone = phoneEl ? phoneEl.value.trim() : '';
    const clientPhone = rawPhone || '—';
    const srvId = document.getElementById('mb-service-select').value;
    const timeVal = document.getElementById('mb-time-input').value || '14:00';
    const dateVal = document.getElementById('solo-schedule-date').value || getTodayIso();
    const sendWaCheck = document.getElementById('mb-send-wa');
    const shouldOpenWa = !sendWaCheck || sendWaCheck.checked;
    const waLangEl = document.getElementById('mb-wa-lang');
    const waLang = (waLangEl && waLangEl.value) || 'kg';

    const services = soloServicesCache.length ? soloServicesCache : ((await window.appDB.getServices()) || []);
    const srv = services.find(s => String(s.id) === String(srvId)) || services[0] || { id: 1, name: 'Мужская стрижка', price: 600, duration: 45 };
    const srvName = srv.name || (srv.strings && srv.strings.ru ? srv.strings.ru.title : 'Мужская стрижка');

    const newBooking = {
        id: Date.now().toString(),
        name: clientName,
        phone: clientPhone,
        clientName: clientName,
        clientPhone: clientPhone,
        service: srvName,
        serviceName: srvName,
        serviceKey: srv.id,
        masterId: soloProfile.id,
        masterName: soloProfile.name,
        date: dateVal,
        time: timeVal,
        price: Number(srv.price) || 600,
        currency: srv.currency || (window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS'),
        duration: Number(srv.duration) || 45,
        status: 'confirmed'
    };

    soloSuppressedAlertIds.add('new_' + newBooking.id);
    soloKnownBookingIds.add(String(newBooking.id));
    let savedEntry = newBooking;
    try {
        if (window.appDB.commitNewBooking) {
            const soloMasterCtx = {
                id: soloProfile.id,
                name: soloProfile.name,
                active: soloProfile.active !== false,
                workingDays: mapWorkDaysToNumbers(soloProfile.workDays)
            };
            const settingsCtx = {
                ...(soloSettingsCache || {}),
                openTime: soloProfile.workStart || '10:00',
                closeTime: soloProfile.workEnd || '21:00'
            };
            const res = await window.appDB.commitNewBooking(newBooking, {
                masters: [soloMasterCtx],
                services: services,
                settings: settingsCtx,
                allowPast: true,
                allowAdminBypass: true
            });
            soloBookingsCache = res.items || [];
            savedEntry = res.entry || newBooking;
        } else {
            await window.appDB.addBooking(newBooking);
            soloBookingsCache = (await window.appDB.getBookings()) || [];
        }
    } catch (e) {
        soloSuppressedAlertIds.delete('new_' + newBooking.id);
        soloKnownBookingIds.delete(String(newBooking.id));
        alert(e && e.message ? e.message : 'Это время уже занято клиентом или перерывом! Выберите другое время.');
        return;
    }
    persistSeenBookingIds();
    if (nameEl) nameEl.value = '';
    if (phoneEl) phoneEl.value = '';
    closeAddBookingModal();
    renderSoloSchedule();
    if (window.BarberMobileBridge && window.BarberMobileBridge.scheduleSoloMasterReminder) {
        window.BarberMobileBridge.scheduleSoloMasterReminder(window.appDB.tenantId, savedEntry, soloSettingsCache).catch(() => {});
    }
    checkUpcomingSoloReminders();

    if (shouldOpenWa && rawPhone && window.BarberMobileBridge && window.BarberMobileBridge.openBookingWhatsAppChat) {
        window.BarberMobileBridge.openBookingWhatsAppChat(savedEntry, getSoloWhatsAppContext(waLang));
    }
};

// ================= PERSONAL SERVICES & PRICES =================
const DEFAULT_SOLO_SERVICES = [
    { id: 'solo_srv_1', name: 'Мужская стрижка', price: 600, duration: 45, strings: { ru: { title: 'Мужская стрижка', desc: 'Индивидуальная стрижка с мытьем головы и укладкой' } } },
    { id: 'solo_srv_2', name: 'Стрижка + Борода', price: 900, duration: 60, strings: { ru: { title: 'Стрижка + Борода', desc: 'Полный комплекс: стрижка волос и оформление бороды' } } },
    { id: 'solo_srv_3', name: 'Моделирование бороды', price: 400, duration: 30, strings: { ru: { title: 'Моделирование бороды', desc: 'Придание формы и контуринг опасной бритвой' } } },
    { id: 'solo_srv_4', name: 'Детская стрижка', price: 500, duration: 30, strings: { ru: { title: 'Детская стрижка', desc: 'Стильная стрижка для мальчиков до 12 лет' } } }
];

window.renderSoloServices = async function () {
    const listEl = document.getElementById('solo-services-list');
    if (!listEl || !window.appDB) return;
    if (!soloServicesCache.length) {
        soloServicesCache = (await window.appDB.getServices()) || [];
    }
    if (!soloServicesCache.length) {
        soloServicesCache = DEFAULT_SOLO_SERVICES;
        await window.appDB.saveServices(soloServicesCache);
    }
    const services = soloServicesCache;

    const activeCurr = window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS';
    const currSelectEl = document.getElementById('new-srv-curr');
    if (currSelectEl && !currSelectEl.dataset.userChanged) {
        currSelectEl.value = activeCurr;
    }

    const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
    listEl.innerHTML = services.map(s => {
        const title = s.name || (s.strings && s.strings.ru ? s.strings.ru.title : 'Услуга');
        const sCurr = s.currency || activeCurr || 'KGS';
        const priceVal = Number(s.price) || 0;
        const safeId = esc(s.id);
        return `
        <div class="service-item" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 12px; margin-bottom: 10px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 140px;">
                <div style="font-size: 14.5px; font-weight: 800; color: var(--text-main);">${esc(title)}</div>
                <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-top: 2px;">⏱ ${Number(s.duration) || 45} мин</div>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
                <input type="number" class="form-input" style="width: 85px; padding: 7px 8px; text-align: right; color: var(--gold); font-weight: 800;" value="${priceVal}" onchange="updateSoloServicePrice('${safeId}', this.value)">
                <select class="form-input" style="width: 90px; padding: 7px 4px; font-size: 12px; font-weight: 700; cursor: pointer; color: var(--gold); border-color: rgba(212,175,55,0.35);" onchange="updateSoloServiceCurrency('${safeId}', this.value)">
                    <option value="KGS" ${sCurr === 'KGS' ? 'selected' : ''}>сом</option>
                    <option value="UZS" ${sCurr === 'UZS' ? 'selected' : ''}>сум</option>
                    <option value="KZT" ${sCurr === 'KZT' ? 'selected' : ''}>₸</option>
                    <option value="RUB" ${sCurr === 'RUB' ? 'selected' : ''}>руб</option>
                    <option value="USD" ${sCurr === 'USD' ? 'selected' : ''}>$</option>
                </select>
                <button class="btn-outline" style="padding: 7px 10px; color: #f87171;" onclick="deleteSoloService('${safeId}')" title="Удалить услугу">🗑</button>
            </div>
        </div>
    `;}).join('');
};

window.addSoloService = async function () {
    const nameEl = document.getElementById('new-srv-name');
    const priceEl = document.getElementById('new-srv-price');
    const currEl = document.getElementById('new-srv-curr');
    const durEl = document.getElementById('new-srv-dur');

    const name = nameEl.value.trim();
    const price = Number(priceEl.value);
    const currency = (currEl && currEl.value) || (window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS');
    const duration = Number(durEl.value) || 45;

    if (!name || isNaN(price) || price < 0) {
        alert('Укажите название услуги и цену');
        return;
    }

    const services = (await window.appDB.getServices()) || [];
    services.push({
        id: 'srv_' + Date.now(),
        name,
        price,
        currency,
        duration,
        icon: '✂️',
        strings: {
            ru: { title: name, desc: 'Индивидуальная работа мастера' },
            en: { title: name, desc: 'Personal barber service' },
            uz: { title: name, desc: 'Ustaning shaxsiy xizmati' },
            kg: { title: name, desc: 'Чебердин жеке кызматы' },
            kz: { title: name, desc: 'Шебердің жеке қызметі' }
        }
    });
    await window.appDB.saveServices(services);
    soloServicesCache = services;
    nameEl.value = '';
    priceEl.value = '';
    await renderSoloServices();
};

window.updateSoloServicePrice = async function (id, newPrice) {
    const services = (await window.appDB.getServices()) || [];
    const item = services.find(s => String(s.id) === String(id));
    if (item) {
        item.price = Number(newPrice) || 0;
        await window.appDB.saveServices(services);
        soloServicesCache = services;
        renderSoloSchedule();
    }
};

window.updateSoloServiceCurrency = async function (id, newCurr) {
    const services = (await window.appDB.getServices()) || [];
    const item = services.find(s => String(s.id) === String(id));
    if (item) {
        item.currency = newCurr;
        await window.appDB.saveServices(services);
        soloServicesCache = services;
        renderSoloSchedule();
    }
};

window.deleteSoloService = async function (id) {
    let services = (await window.appDB.getServices()) || [];
    if (services.length <= 1) {
        alert('Должна остаться хотя бы одна услуга');
        return;
    }
    services = services.filter(s => String(s.id) !== String(id));
    await window.appDB.saveServices(services);
    soloServicesCache = services;
    await renderSoloServices();
};

// ================= PERSONAL QR CODE (SKIPS MASTER SELECTION STEP) =================
function getSoloBookingUrl() {
    const tenantId = window.appDB ? window.appDB.tenantId : 'default';
    if (window.BarberMobileBridge && window.BarberMobileBridge.getUniversalBookLink) {
        return window.BarberMobileBridge.getUniversalBookLink(tenantId, true);
    }
    const base = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '');
    return `${base}/book.html?id=${encodeURIComponent(tenantId)}&solo=1`;
}

let _soloQrRetryCount = 0;
let _soloQrFallbackLoading = false;

function drawQrCanvasFallback(container, url, displaySize) {
    if (typeof window.qrcode !== 'function') return false;
    try {
        const qr = window.qrcode(0, 'M');
        qr.addData(url);
        qr.make();
        const moduleCount = qr.getModuleCount();
        const quiet = 2;
        const totalModules = moduleCount + quiet * 2;
        const scale = Math.max(4, Math.floor(400 / totalModules));
        const pxSize = totalModules * scale;
        const canvas = document.createElement('canvas');
        canvas.width = pxSize;
        canvas.height = pxSize;
        canvas.style.width = `${displaySize}px`;
        canvas.style.height = `${displaySize}px`;
        canvas.style.display = 'block';
        canvas.style.imageRendering = 'pixelated';
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pxSize, pxSize);
        ctx.fillStyle = '#06141B';
        for (let r = 0; r < moduleCount; r++) {
            for (let c = 0; c < moduleCount; c++) {
                if (qr.isDark(r, c)) {
                    ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
                }
            }
        }
        container.innerHTML = '';
        container.appendChild(canvas);
        return true;
    } catch (e) {
        console.warn('Solo QR canvas fallback failed:', e);
        return false;
    }
}

function renderSoloQRCode() {
    const url = getSoloBookingUrl();
    const input = document.getElementById('solo-direct-link');
    if (input) input.value = url;

    const qrBox = document.getElementById('solo-qr-container');
    if (!qrBox) return false;

    if (typeof window.qrcode === 'function') {
        if (drawQrCanvasFallback(qrBox, url, 180)) {
            _soloQrRetryCount = 0;
            return true;
        }
    }

    if (typeof window.QRCode === 'function') {
        try {
            qrBox.innerHTML = '';
            new window.QRCode(qrBox, {
                text: url,
                width: 220,
                height: 220,
                colorDark: '#06141B',
                colorLight: '#ffffff',
                correctLevel: (window.QRCode.CorrectLevel && window.QRCode.CorrectLevel.M) || 0
            });
            const elCanvas = qrBox.querySelector('canvas');
            const elImg = qrBox.querySelector('img');
            if (elImg) {
                elImg.style.width = '180px';
                elImg.style.height = '180px';
                elImg.style.display = 'block';
                elImg.style.imageRendering = 'pixelated';
            }
            if (elCanvas) {
                elCanvas.style.width = '180px';
                elCanvas.style.height = '180px';
                elCanvas.style.imageRendering = 'pixelated';
            }
            _soloQrRetryCount = 0;
            return true;
        } catch (e) {
            console.warn('Solo QRCode render failed:', e);
        }
    }

    // Retry while deferred QR CDN loads; inject backup CDN after 2 attempts
    if (_soloQrRetryCount < 16) {
        _soloQrRetryCount++;
        if (_soloQrRetryCount === 2 && !_soloQrFallbackLoading) {
            _soloQrFallbackLoading = true;
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
            s.async = true;
            s.onload = () => renderSoloQRCode();
            document.head.appendChild(s);
        }
        setTimeout(() => renderSoloQRCode(), 250);
    }
    return false;
}
window.renderSoloQRCode = renderSoloQRCode;

window.copySoloLink = function () {
    const url = getSoloBookingUrl();
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => alert('📋 Личная ссылка скопирована!'));
    } else {
        alert(url);
    }
};

window.openSoloClientPreview = function () {
    const tenantId = window.appDB ? window.appDB.tenantId : 'default';
    window.open(`index.html?id=${encodeURIComponent(tenantId)}&solo=1`, '_blank');
};

// ================= TABS & LOGOUT =================
window.switchSoloTab = function (tabId, btnEl) {
    document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.bottom-nav .nav-item').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    if (tabId === 'settings') {
        const qrBox = document.getElementById('solo-qr-container');
        const linkIn = document.getElementById('solo-direct-link');
        if ((qrBox && !qrBox.querySelector('canvas, img')) || (linkIn && !linkIn.value)) {
            renderSoloQRCode();
        }
        setTimeout(() => initSoloLocationMap(), 120);
    }
    const fab = document.getElementById('solo-fab-add');
    if (fab) fab.style.display = tabId === 'schedule' ? 'inline-flex' : 'none';
};

window.logoutMasterSession = async function () {
    sessionStorage.removeItem('barberSoloAuth');
    sessionStorage.removeItem('barberSoloAuthTenantId');
    if (window.appDB && window.appDB.signOutAuth) {
        try { await window.appDB.signOutAuth(); } catch (_) {}
    }
    if (window.BarberMobileBridge) {
        await window.BarberMobileBridge.logout();
    } else {
        window.location.href = 'app.html?switch_role=1';
    }
};

// ================= REAL-TIME PUSH NOTIFICATION & DB SUBSCRIPTIONS =================
function getSeenBookingsStorageKey() {
    const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : 'default';
    return 'solo_seen_booking_ids_' + tid;
}

function getNotifFeedStorageKey() {
    const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : 'default';
    return 'solo_notif_feed_' + tid;
}

function loadSeenBookingIds() {
    try {
        const raw = localStorage.getItem(getSeenBookingsStorageKey());
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? new Set(parsed.map(String)) : null;
    } catch (e) {
        return null;
    }
}

function persistSeenBookingIds() {
    try {
        const arr = Array.from(soloKnownBookingIds).slice(-300);
        localStorage.setItem(getSeenBookingsStorageKey(), JSON.stringify(arr));
    } catch (e) {}
}

function loadSoloNotifFeed() {
    try {
        const raw = localStorage.getItem(getNotifFeedStorageKey());
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
    } catch (e) {
        return [];
    }
}

function saveSoloNotifFeed(arr) {
    try {
        localStorage.setItem(getNotifFeedStorageKey(), JSON.stringify((arr || []).slice(0, 40)));
    } catch (e) {}
}

function pushToSoloNotifFeed(item) {
    const list = loadSoloNotifFeed();
    if (item.dedupKey && list.some(x => x.dedupKey === item.dedupKey)) return false;
    list.unshift({
        id: item.id || ('n_' + Date.now()),
        dedupKey: item.dedupKey || '',
        title: item.title || '🔔 Новая запись!',
        body: item.body || '',
        date: item.date || '',
        time: item.time || '',
        kind: item.kind || 'new',
        unread: true,
        ts: Date.now()
    });
    saveSoloNotifFeed(list);
    renderSoloNotifFeed();
    return true;
}

function renderSoloNotifFeed() {
    const list = loadSoloNotifFeed();
    const unreadCount = list.filter(x => x.unread).length;
    const badge = document.getElementById('solo-bell-badge');
    if (badge) {
        badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
        badge.style.display = unreadCount > 0 ? 'inline-flex' : 'none';
    }

    const feedEl = document.getElementById('solo-notif-feed');
    if (!feedEl) return;
    if (list.length === 0) {
        feedEl.innerHTML = '<div style="font-size:12.5px; color:var(--text-muted); text-align:center; padding:14px; background:var(--bg-card); border-radius:12px;">Новых уведомлений пока нет</div>';
        return;
    }

    const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
    feedEl.innerHTML = list.map(n => {
        const dtStr = new Date(n.ts || Date.now()).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const jumpAttr = n.date ? `onclick="jumpToNotifBooking('${esc(n.date)}')" style="cursor:pointer;"` : '';
        return `
            <div class="notif-feed-item ${n.unread ? 'unread' : ''}" ${jumpAttr}>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <div style="font-size:13px; font-weight:800; color:var(--navy);">${esc(n.title)}</div>
                    <span style="font-size:11px; color:var(--text-muted); font-weight:700;">${dtStr}</span>
                </div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:3px; line-height:1.35;">${esc(n.body)}</div>
            </div>
        `;
    }).join('');
}

window.jumpToNotifBooking = function (dateStr) {
    const dateInput = document.getElementById('solo-schedule-date');
    if (dateInput && dateStr) {
        dateInput.value = dateStr;
        renderSoloSchedule();
    }
    closeSoloNotifModal();
    const schedBtn = document.querySelector('.bottom-nav .nav-item[data-tab="schedule"]');
    if (schedBtn) switchSoloTab('schedule', schedBtn);
};

window.markSoloNotifsRead = function () {
    const list = loadSoloNotifFeed().map(x => ({ ...x, unread: false }));
    saveSoloNotifFeed(list);
    renderSoloNotifFeed();
};

window.clearSoloNotifs = function () {
    saveSoloNotifFeed([]);
    renderSoloNotifFeed();
};

function showSoloToastBanner(title, body, dateStr, durationMs) {
    const el = document.getElementById('solo-toast-banner');
    const tEl = document.getElementById('solo-toast-title');
    const bEl = document.getElementById('solo-toast-body');
    if (!el || !tEl || !bEl) return;
    tEl.textContent = title || '🔔 Новая запись!';
    bEl.textContent = body || '';
    soloLatestToastDate = dateStr || '';
    el.classList.add('show');
    if (soloToastTimer) clearTimeout(soloToastTimer);
    soloToastTimer = setTimeout(() => el.classList.remove('show'), durationMs || 7000);
}

window.onSoloToastClick = function () {
    const el = document.getElementById('solo-toast-banner');
    if (el) el.classList.remove('show');
    if (soloLatestToastDate) {
        jumpToNotifBooking(soloLatestToastDate);
    } else {
        openSoloNotifModal();
    }
};

function fireSoloIncomingAlert({ dedupKey, title, body, date, time, kind, silent }) {
    if (dedupKey && soloAlertedKeys.has(dedupKey)) return;
    if (dedupKey) soloAlertedKeys.add(dedupKey);

    const added = pushToSoloNotifFeed({
        id: dedupKey || ('a_' + Date.now()),
        dedupKey,
        title,
        body,
        date,
        time,
        kind
    });
    if (!added || silent) return;

    const isReminder = kind === 'reminder';
    showSoloToastBanner(title, body, date, isReminder ? 14000 : 7000);
    if (window.BarberMobileBridge) {
        if (isReminder && window.BarberMobileBridge.playReminderSound) {
            window.BarberMobileBridge.playReminderSound();
        } else {
            window.BarberMobileBridge.playNotificationSound();
        }
        if (window.BarberMobileBridge.vibrate) {
            window.BarberMobileBridge.vibrate(isReminder ? [300, 120, 300, 120, 450] : [200, 100, 200, 100, 300]);
        }
        const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : 'default';
        window.BarberMobileBridge.showLocalNotification(title, body, {
            tag: dedupKey || ('solo_' + Date.now()),
            url: `barber.html?id=${encodeURIComponent(tid)}`
        });
    }
}

function processBookingsDiff(bookings) {
    const list = Array.isArray(bookings) ? bookings : [];

    if (!soloBookingsInitialized) {
        soloBookingsInitialized = true;
        const storedSeen = loadSeenBookingIds();
        if (storedSeen === null) {
            list.forEach(b => {
                if (!b || !b.id) return;
                soloKnownBookingIds.add(String(b.id));
                if (b.status === 'cancelled') soloKnownCancelledIds.add(String(b.id));
            });
            persistSeenBookingIds();
            return;
        }
        soloKnownBookingIds = storedSeen;
        let missedAdded = false;
        list.forEach(b => {
            if (!b || !b.id || b.isBreak) return;
            const idStr = String(b.id);
            if (!soloKnownBookingIds.has(idStr)) {
                soloKnownBookingIds.add(idStr);
                missedAdded = true;
                if (b.status !== 'cancelled') {
                    fireSoloIncomingAlert({
                        dedupKey: 'new_' + idStr,
                        title: `✂️ Новая запись на ${b.time || ''}!`,
                        body: `${b.name || 'Клиент'} (${b.phone || '—'}) • ${b.service || 'Стрижка'} • ${b.date || ''}`,
                        date: b.date,
                        time: b.time,
                        kind: 'new',
                        silent: true
                    });
                }
            } else if (b.status === 'cancelled') {
                soloKnownCancelledIds.add(idStr);
            }
        });
        if (missedAdded) persistSeenBookingIds();
        return;
    }

    let changedSeen = false;
    list.forEach(b => {
        if (!b || !b.id || b.isBreak) return;
        const idStr = String(b.id);
        if (!soloKnownBookingIds.has(idStr)) {
            soloKnownBookingIds.add(idStr);
            changedSeen = true;
            if (!soloSuppressedAlertIds.has('new_' + idStr) && b.status !== 'cancelled') {
                fireSoloIncomingAlert({
                    dedupKey: 'new_' + idStr,
                    title: `✂️ Новая запись на ${b.time || ''}!`,
                    body: `${b.name || 'Клиент'} (${b.phone || '—'}) • ${b.service || 'Стрижка'} • ${b.date || ''}`,
                    date: b.date,
                    time: b.time,
                    kind: 'new',
                    silent: false
                });
            }
        }
        if (b.status === 'cancelled' && !soloKnownCancelledIds.has(idStr)) {
            soloKnownCancelledIds.add(idStr);
            if (!soloSuppressedAlertIds.has('cancel_' + idStr)) {
                fireSoloIncomingAlert({
                    dedupKey: 'cancel_' + idStr,
                    title: `❌ Отмена записи (${b.time || ''})`,
                    body: `${b.name || 'Клиент'} отменил запись на ${b.date || ''}`,
                    date: b.date,
                    time: b.time,
                    kind: 'cancel',
                    silent: false
                });
            }
        }
    });
    if (changedSeen) persistSeenBookingIds();
}

function initSubscriptions() {
    if (window.appDB) {
        if (window.appDB.subscribe) {
            window.appDB.subscribe(window.appDB.collections.bookings, (data) => {
                soloBookingsCache = data || [];
                processBookingsDiff(soloBookingsCache);
                renderSoloSchedule();
                renderSoloReviews();
                checkUpcomingSoloReminders();
            });
            window.appDB.subscribe(window.appDB.collections.services, (data) => {
                soloServicesCache = data || [];
                renderSoloServices();
            });
            window.appDB.subscribe(window.appDB.collections.reviews, (data) => {
                soloReviewsCache = Array.isArray(data) ? data : [];
                renderSoloReviews();
            });
        }
        if (window.appDB.subscribeRawDoc) {
            window.appDB.subscribeRawDoc('last_push', (data) => {
                if (!data || !data.timestamp || data.timestamp <= lastSeenPushTs) return;
                lastSeenPushTs = data.timestamp;
                const b = data.booking || {};
                const idStr = b.id ? String(b.id) : String(data.timestamp);
                const isCancel = b.status === 'cancelled';
                const dedupKey = (isCancel ? 'cancel_' : 'new_') + idStr;
                if (soloSuppressedAlertIds.has(dedupKey)) return;
                fireSoloIncomingAlert({
                    dedupKey,
                    title: data.title || '✂️ Новая запись!',
                    body: data.body || '',
                    date: b.date || '',
                    time: b.time || '',
                    kind: isCancel ? 'cancel' : 'new',
                    silent: false
                });
                refreshBookingsAndRender();
            });
        }
    }
}

// ================= ADMIN-GRADE EXTENSIONS FOR SOLO MASTER =================

// 1. Shift presets (e.g. 09:00-20:00, 10:00-21:00, etc.)
window.applySoloHoursPreset = function (start, end) {
    const startSelect = document.getElementById('solo-work-start');
    const endSelect = document.getElementById('solo-work-end');
    if (startSelect) startSelect.value = start;
    if (endSelect) endSelect.value = end;
    soloProfile.workStart = start;
    soloProfile.workEnd = end;
    window.saveSoloProfile(false);
    renderSoloSchedule();
    if (window.BarberMobileBridge && window.BarberMobileBridge.vibrate) {
        window.BarberMobileBridge.vibrate(25);
    }
};

// 2. Break / Lunch slot toggle (blocks online booking interval for clients)
window.toggleSoloBreak = async function (timeStr) {
    if (!window.appDB) return;
    const dateInput = document.getElementById('solo-schedule-date');
    const dateStr = (dateInput && dateInput.value) ? dateInput.value : getTodayIso();
    const BL = window.BookingLogic;
    const rawSlots = (BL && BL.buildRawAvailableTimes)
        ? BL.buildRawAvailableTimes(soloProfile.workStart || '10:00', soloProfile.workEnd || '21:00')
        : [];
    const slotOffsets = (BL && BL.resolveScheduleMinuteOffsets) ? BL.resolveScheduleMinuteOffsets(rawSlots) : [];

    const breakItem = {
        id: 'break_' + Date.now(),
        date: dateStr,
        time: timeStr,
        masterId: soloProfile.id || 1,
        masterName: soloProfile.name,
        name: '☕️ Перерыв / Обед',
        clientName: '☕️ Перерыв / Обед',
        phone: '',
        service: 'Перерыв',
        price: 0,
        duration: 30,
        status: 'confirmed',
        isBreak: true,
        createdAt: new Date().toISOString()
    };

    try {
        soloSuppressedAlertIds.add('new_' + breakItem.id);
        soloKnownBookingIds.add(String(breakItem.id));
        const mutator = (bookings) => {
            const list = Array.isArray(bookings) ? bookings : [];
            const existingBreakIndex = list.findIndex(b => b.date === dateStr && b.time === timeStr && b.isBreak);
            if (existingBreakIndex >= 0) {
                list.splice(existingBreakIndex, 1);
                return list;
            }
            const candM = (BL && BL.alignTimeToScheduleMinutes) ? BL.alignTimeToScheduleMinutes(timeStr, slotOffsets) : -1;
            const existingClient = list.find(b => {
                if (!b || b.date !== dateStr || b.status === 'cancelled' || b.isBreak) return false;
                if (b.time === timeStr) return true;
                if (candM >= 0 && BL && BL.intervalsOverlap && BL.alignTimeToScheduleMinutes && BL.getBookingDuration) {
                    const bM = BL.alignTimeToScheduleMinutes(b.time, slotOffsets);
                    const bD = BL.getBookingDuration(b, soloServicesCache);
                    return bM >= 0 && BL.intervalsOverlap(candM, 30, bM, bD);
                }
                return false;
            });
            if (existingClient) {
                throw new Error('В это время уже записан клиент (' + (existingClient.name || 'Клиент') + '). Сначала перенесите или отмените запись!');
            }
            list.push(breakItem);
            return list;
        };

        if (window.appDB.mutateBookingsList) {
            soloBookingsCache = await window.appDB.mutateBookingsList(mutator);
        } else {
            const cur = (await window.appDB.getBookings()) || [];
            const next = mutator(cur);
            await window.appDB.saveBookings(next);
            soloBookingsCache = next;
        }
        persistSeenBookingIds();
        renderSoloSchedule();
        if (window.BarberMobileBridge && window.BarberMobileBridge.vibrate) {
            window.BarberMobileBridge.vibrate(25);
        }
    } catch (e) {
        soloSuppressedAlertIds.delete('new_' + breakItem.id);
        soloKnownBookingIds.delete(String(breakItem.id));
        alert('⚠️ ' + (e && e.message ? e.message : 'Не удалось поставить перерыв'));
    }
};

// 3. Push Center (ntfy + Telegram + Browser PWA notifications)
function getNtfyConfirmKey() {
    const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : 'default';
    return 'solo_ntfy_confirmed_' + tid;
}

function syncSoloPushUI() {
    const st = soloSettingsCache || {};
    const topic = st.solo_push_topic || '';
    const ntfyEnabled = st.solo_push_enabled !== false;
    const ntfyConfirmed = Boolean(st.solo_ntfy_confirmed || localStorage.getItem(getNtfyConfirmKey()) === '1');
    const tgChatId = String(st.telegram_chat_id || (String(st.telegram_bot_token || '').includes('@@') ? String(st.telegram_bot_token).split('@@')[1] : '') || '').trim();
    const tgConnected = Boolean(st.telegram_connected || tgChatId);

    const topicInput = document.getElementById('solo-ntfy-topic');
    const ntfyCheck = document.getElementById('solo-ntfy-enabled');
    const appLink = document.getElementById('ntfy-app-link');
    const webLink = document.getElementById('ntfy-web-link');
    const ntfyPill = document.getElementById('ntfy-status-pill');

    if (topicInput) topicInput.value = topic;
    if (ntfyCheck) ntfyCheck.checked = ntfyEnabled;
    if (appLink && topic) {
        appLink.href = `ntfy://ntfy.sh/${encodeURIComponent(topic)}`;
        appLink.onclick = () => markNtfyLinked();
    }
    if (webLink && topic) {
        webLink.href = `https://ntfy.sh/${encodeURIComponent(topic)}`;
        webLink.onclick = () => markNtfyLinked();
    }
    if (ntfyPill) {
        if (!ntfyEnabled) {
            ntfyPill.className = 'push-status-pill off';
            ntfyPill.textContent = 'Отключен';
        } else if (ntfyConfirmed) {
            ntfyPill.className = 'push-status-pill on';
            ntfyPill.textContent = '✅ Подключен';
        } else {
            ntfyPill.className = 'push-status-pill off';
            ntfyPill.textContent = 'Канал готов — подпишитесь';
        }
    }

    const tgPill = document.getElementById('tg-status-pill');
    const tgInput = document.getElementById('solo-tg-token');
    if (tgInput) {
        tgInput.placeholder = tgConnected ? 'Подключено (сохранено на сервере)' : 'Токен бота (сохраняется на сервере)';
    }
    if (tgPill) {
        if (tgConnected) {
            tgPill.className = 'push-status-pill on';
            tgPill.textContent = `✅ Chat ID: ${tgChatId || 'OK'}`;
        } else {
            tgPill.className = 'push-status-pill off';
            tgPill.textContent = 'Не подключен';
        }
    }

    const brPill = document.getElementById('browser-notif-pill');
    if (brPill) {
        if (!('Notification' in window)) {
            brPill.className = 'push-status-pill off';
            brPill.textContent = 'Не поддерживается';
        } else if (Notification.permission === 'granted') {
            brPill.className = 'push-status-pill on';
            brPill.textContent = '✅ Разрешено';
        } else if (Notification.permission === 'denied') {
            brPill.className = 'push-status-pill off';
            brPill.textContent = '⚠️ Заблокировано в браузере';
        } else {
            brPill.className = 'push-status-pill off';
            brPill.textContent = 'Нужно разрешить';
        }
    }

    const remMin = (window.BarberMobileBridge && window.BarberMobileBridge.resolveReminderMinutes)
        ? window.BarberMobileBridge.resolveReminderMinutes(st)
        : (st.solo_reminder_minutes === undefined ? 15 : Number(st.solo_reminder_minutes));
    const remSelect = document.getElementById('solo-reminder-minutes');
    if (remSelect) {
        const valStr = String(remMin);
        if (Array.from(remSelect.options).some(o => o.value === valStr)) {
            remSelect.value = valStr;
        }
    }
    const remPill = document.getElementById('reminder-status-pill');
    if (remPill) {
        if (remMin > 0) {
            remPill.className = 'push-status-pill on';
            remPill.textContent = `За ${remMin} мин`;
        } else {
            remPill.className = 'push-status-pill off';
            remPill.textContent = 'Выключено';
        }
    }

    const anyBgReady = soloWebPushActive || (ntfyEnabled && ntfyConfirmed && Boolean(topic)) || Boolean(tgConnected);
    const pushDot = document.getElementById('solo-push-dot');
    if (pushDot) pushDot.classList.toggle('on', anyBgReady);

    const summaryPill = document.getElementById('settings-push-summary-pill');
    if (summaryPill) {
        summaryPill.className = anyBgReady ? 'push-status-pill on' : 'push-status-pill off';
        summaryPill.textContent = anyBgReady ? '✅ Активно в фоне' : 'Нажмите, чтобы включить';
    }
    const summaryBox = document.getElementById('settings-push-channels-summary');
    if (summaryBox) {
        summaryBox.innerHTML = `
            <div>🔔 Web Push на телефон: ${soloWebPushActive ? `<span style="color:var(--green);">Подключен (${soloWebPushCount || 1})</span>` : '<span style="color:#b45309;">Не включен</span>'}</div>
            <div>📲 Системный ПУШ (ntfy): ${ntfyEnabled && ntfyConfirmed ? '<span style="color:var(--green);">Подключен</span>' : '<span style="color:#b45309;">Не привязан</span>'}</div>
            <div>⏰ Напоминание до стрижки: ${remMin > 0 ? `<span style="color:var(--green);">За ${remMin} мин</span>` : '<span style="color:#b45309;">Выключено</span>'}</div>
            <div>🤖 Telegram ПУШ: ${tgConnected ? '<span style="color:var(--green);">Подключен</span>' : '<span style="color:#b45309;">Не подключен</span>'}</div>
            <div>🌐 Браузер / Звук: ${('Notification' in window && Notification.permission === 'granted') ? '<span style="color:var(--green);">Разрешён</span>' : '<span style="color:#b45309;">Не разрешён</span>'}</div>
        `;
    }
    refreshSoloWebPushStatus().catch(() => {});
}

let soloWebPushActive = false;
let soloWebPushCount = 0;

window.refreshSoloWebPushStatus = async function () {
    const pill = document.getElementById('solo-webpush-pill');
    const statusEl = document.getElementById('solo-webpush-status');
    const iosHintEl = document.getElementById('solo-webpush-ios-hint');
    const enableBtn = document.getElementById('solo-webpush-enable-btn');
    const testBtn = document.getElementById('solo-webpush-test-btn');
    const disableBtn = document.getElementById('solo-webpush-disable-btn');
    if (!window.BarberMobileBridge || !window.BarberMobileBridge.getWebPushStatus) return;

    const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
    const st = await window.BarberMobileBridge.getWebPushStatus(tid);
    const nextActive = Boolean(st.subscribed && st.serverCount > 0);
    const nextCount = Number(st.serverCount || 0);
    const stateChanged = (nextActive !== soloWebPushActive) || (nextCount !== soloWebPushCount);
    soloWebPushActive = nextActive;
    soloWebPushCount = nextCount;

    if (iosHintEl) iosHintEl.style.display = st.needsHomeScreen ? 'block' : 'none';

    if (pill && statusEl) {
        if (st.needsHomeScreen) {
            pill.className = 'push-status-pill off';
            pill.textContent = 'Нужен PWA';
            statusEl.textContent = '📱 На iPhone добавьте кабинет «На экран Домой» и откройте его с главного экрана.';
            if (enableBtn) enableBtn.style.display = 'none';
            if (testBtn) testBtn.style.display = 'none';
            if (disableBtn) disableBtn.style.display = 'none';
        } else if (!st.supported) {
            pill.className = 'push-status-pill off';
            pill.textContent = 'Недоступно';
            statusEl.textContent = '⚠️ Этот браузер не поддерживает фоновые Web Push уведомления.';
            if (enableBtn) enableBtn.style.display = 'none';
            if (testBtn) testBtn.style.display = 'none';
            if (disableBtn) disableBtn.style.display = 'none';
        } else if (st.permission === 'denied') {
            pill.className = 'push-status-pill off';
            pill.textContent = 'Запрещено';
            statusEl.textContent = '🔕 Уведомления запрещены в настройках браузера. Разрешите их для этого сайта.';
            if (enableBtn) enableBtn.style.display = 'inline-block';
            if (testBtn) testBtn.style.display = 'none';
            if (disableBtn) disableBtn.style.display = 'none';
        } else if (nextActive) {
            pill.className = 'push-status-pill on';
            pill.textContent = '✅ Подключен';
            statusEl.textContent = `Уведомления активны на этом телефоне (подключено устройств: ${nextCount}).`;
            if (enableBtn) enableBtn.style.display = 'none';
            if (testBtn) testBtn.style.display = 'inline-block';
            if (disableBtn) disableBtn.style.display = 'inline-block';
        } else {
            pill.className = 'push-status-pill off';
            pill.textContent = 'Не включен';
            statusEl.textContent = 'Мгновенные уведомления на экран блокировки, даже когда сайт и браузер закрыты.';
            if (enableBtn) enableBtn.style.display = 'inline-block';
            if (testBtn) testBtn.style.display = nextCount > 0 ? 'inline-block' : 'none';
            if (disableBtn) disableBtn.style.display = 'none';
        }
    }

    if (stateChanged) {
        const summaryBox = document.getElementById('settings-push-channels-summary');
        if (summaryBox) {
            const firstRow = summaryBox.firstElementChild;
            if (firstRow) {
                firstRow.innerHTML = `🔔 Web Push на телефон: ${soloWebPushActive ? `<span style="color:var(--green);">Подключен (${soloWebPushCount || 1})</span>` : '<span style="color:#b45309;">Не включен</span>'}`;
            }
        }
    }
};

window.enableSoloWebPush = async function (btn) {
    const statusEl = document.getElementById('solo-webpush-status');
    if (!window.BarberMobileBridge || !window.BarberMobileBridge.subscribeWebPush) return;
    const orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Подключаем...'; }
    try {
        const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
        const res = await window.BarberMobileBridge.subscribeWebPush(tid, 'master');
        if (res && res.ok) {
            await window.refreshSoloWebPushStatus();
            syncSoloPushUI();
        } else if (statusEl) {
            const map = {
                ios_home_screen_required: '📱 На iPhone сначала добавьте кабинет «На экран Домой».',
                permission_denied: '🔕 Доступ к уведомлениям отклонён в браузере.',
                permission_default: 'ℹ️ Вы не подтвердили разрешение на уведомления.',
                auth_required: '🔐 Войдите через Google/Email или обновите страницу кабинета.'
            };
            statusEl.textContent = map[res && res.reason] || ('❌ Ошибка: ' + ((res && res.reason) || 'unknown'));
        }
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = orig; }
    }
};

window.sendTestSoloWebPush = async function (btn) {
    const statusEl = document.getElementById('solo-webpush-status');
    const orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Отправка...'; }
    try {
        const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
        const { status, data } = await soloApiPost('/api/push/test', { tenantId: tid });
        if (status >= 200 && status < 300 && data && data.ok) {
            if (statusEl) {
                statusEl.textContent = data.sent > 0
                    ? `🔔 Тестовый ПУШ отправлен на ${data.sent} из ${data.total} устройств!`
                    : '⚠️ Подписки найдены, но доставка не подтвердилась. Переподключите устройство.';
            }
        } else if (statusEl) {
            statusEl.textContent = '❌ Ошибка отправки теста: ' + ((data && data.error) || 'error');
        }
    } catch (_) {
        if (statusEl) statusEl.textContent = '❌ Ошибка сети при отправке теста.';
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = orig; }
    }
};

window.disableSoloWebPush = async function (btn) {
    if (!window.BarberMobileBridge || !window.BarberMobileBridge.unsubscribeWebPush) return;
    const orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Отключаем...'; }
    try {
        const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
        await window.BarberMobileBridge.unsubscribeWebPush(tid);
        soloWebPushActive = false;
        await window.refreshSoloWebPushStatus();
        syncSoloPushUI();
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = orig; }
    }
};

async function markNtfyLinked() {
    try { localStorage.setItem(getNtfyConfirmKey(), '1'); } catch (e) {}
    if (window.appDB) {
        try {
            const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
            st.solo_ntfy_confirmed = true;
            soloSettingsCache = st;
            await window.appDB.saveSettings(st);
        } catch (e) {}
    }
    syncSoloPushUI();
}

window.openSoloNotifModal = function (scrollToSetup) {
    const modal = document.getElementById('solo-notif-modal');
    if (!modal) return;
    renderSoloNotifFeed();
    syncSoloPushUI();
    modal.classList.add('show');
    if (scrollToSetup) {
        setTimeout(() => {
            const anchor = document.getElementById('solo-push-setup-anchor');
            if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
    }
};

window.closeSoloNotifModal = function () {
    const modal = document.getElementById('solo-notif-modal');
    if (modal) modal.classList.remove('show');
};

window.toggleSoloNtfyEnabled = async function (enabled) {
    if (!window.appDB) return;
    try {
        const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
        st.solo_push_enabled = Boolean(enabled);
        soloSettingsCache = st;
        await window.appDB.saveSettings(st);
        syncSoloPushUI();
        await checkUpcomingSoloReminders(true);
    } catch (e) {}
};

window.copyNtfyTopic = function () {
    const val = (soloSettingsCache && soloSettingsCache.solo_push_topic) || document.getElementById('solo-ntfy-topic')?.value || '';
    if (!val) return;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(val).then(() => {
            markNtfyLinked();
            alert(`📋 Канал скопирован: ${val}\n\nОткройте приложение ntfy → нажмите "+" → вставьте этот код.`);
        });
    } else {
        alert(val);
    }
};

window.regenerateNtfyTopic = async function () {
    if (!window.appDB) return;
    const ok = window.GlisseDialog
        ? await window.GlisseDialog.confirm({
            title: 'Сменить секретный канал?',
            description: 'Придётся заново подписаться в приложении ntfy.',
            cancelText: 'Отмена',
            confirmText: 'Сменить',
            destructive: true
        })
        : confirm('Создать новый секретный канал? Придётся заново подписаться в приложении ntfy.');
    if (!ok) return;
    const tidStr = String(window.appDB.tenantId || 'master').replace(/[^a-zA-Z0-9_-]/g, '');
    const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
    st.solo_push_topic = `bmap_solo_${tidStr}_${Math.random().toString(36).slice(2, 8)}`;
    st.solo_push_enabled = true;
    st.solo_ntfy_confirmed = false;
    try { localStorage.removeItem(getNtfyConfirmKey()); } catch (e) {}
    soloSettingsCache = st;
    await window.appDB.saveSettings(st);
    syncSoloPushUI();
    await checkUpcomingSoloReminders(true);
};

window.enableBrowserNotifications = async function () {
    if (window.BarberMobileBridge && window.BarberMobileBridge.playNotificationSound) {
        window.BarberMobileBridge.playNotificationSound();
    }
    if (!('Notification' in window)) {
        alert('Этот браузер не поддерживает веб-уведомления. Используйте ntfy или Telegram выше — они работают всегда!');
        return;
    }
    try {
        const perm = await Notification.requestPermission();
        syncSoloPushUI();
        if (perm === 'granted' && window.BarberMobileBridge) {
            await window.BarberMobileBridge.showLocalNotification(
                '✅ Уведомления включены!',
                'Теперь при открытой или свёрнутой вкладке вы сразу услышите новую запись.'
            );
        } else if (perm === 'denied') {
            alert('Уведомления заблокированы в настройках браузера. Разрешите их в замке рядом с адресом сайта (или подключите ntfy / Telegram выше).');
        }
    } catch (e) {}
};

window.connectSoloTelegramStep1 = async function () {
    const msgEl = document.getElementById('solo-tg-status-msg');
    if (msgEl) msgEl.textContent = '⏳ Открываем бота в Telegram...';
    const tidStr = String((window.appDB && window.appDB.tenantId) || '1');
    soloPendingTgBindCode = `solo_${tidStr}_${Math.random().toString(36).slice(2, 6)}`;
    try {
        const { data } = await soloApiPost('/api/telegram/wizard', {
            tenantId: tidStr,
            action: 'getMe',
            usePlatformBot: true
        });
        if (!data.ok || !data.username) {
            if (msgEl) msgEl.textContent = '⚠️ Не удалось получить имя бота. Войдите через Google/Email или укажите токен своего бота ниже.';
            return;
        }
        const botUsername = String(data.username || '').trim();
        if (!/^[a-zA-Z0-9_]{3,64}$/.test(botUsername)) {
            if (msgEl) msgEl.textContent = '⚠️ Получено некорректное имя Telegram-бота.';
            return;
        }
        const deepLink = `https://t.me/${botUsername}?start=${encodeURIComponent(soloPendingTgBindCode)}`;
        window.open(deepLink, '_blank', 'noopener,noreferrer');
        if (msgEl) {
            msgEl.textContent = '';
            msgEl.appendChild(document.createTextNode('1️⃣ Откройте '));
            const a = document.createElement('a');
            a.href = deepLink;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.style.cssText = 'color:var(--burgundy); font-weight:800;';
            a.textContent = '@' + botUsername;
            msgEl.appendChild(a);
            msgEl.appendChild(document.createTextNode(', нажмите '));
            const b = document.createElement('b');
            b.textContent = 'START';
            msgEl.appendChild(b);
            msgEl.appendChild(document.createTextNode(', затем нажмите кнопку «2. Привязать мой чат».'));
        }
    } catch (e) {
        if (msgEl) msgEl.textContent = '⚠️ Ошибка сети при обращении к серверу Telegram.';
    }
};

window.connectSoloTelegramStep2 = async function () {
    const msgEl = document.getElementById('solo-tg-status-msg');
    const btn = document.getElementById('btn-tg-bind-check');
    if (btn) btn.disabled = true;
    if (msgEl) msgEl.textContent = '⏳ Ищем ваш /start в Telegram...';
    try {
        const tidStr = String((window.appDB && window.appDB.tenantId) || '1');
        const { data } = await soloApiPost('/api/telegram/wizard', {
            tenantId: tidStr,
            action: 'detectChatId',
            usePlatformBot: true,
            bindCode: soloPendingTgBindCode,
            welcomeText: `✅ Telegram привязан к кабинету Соло-Мастера «${soloProfile.name}»!\nТеперь все новые онлайн-записи и отмены будут приходить сюда мгновенно.`
        });
        if (!data.ok || !data.found) {
            if (msgEl) msgEl.textContent = '⚠️ Не видим ваш /start. Нажмите «1. Открыть бота», отправьте ему Start в Telegram и повторите шаг 2.';
            if (btn) btn.disabled = false;
            return;
        }

        const chatId = String(data.chatId);
        const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
        delete st.telegram_bot_token;
        st.telegram_connected = true;
        st.telegram_chat_id = chatId;
        soloSettingsCache = st;
        await window.appDB.saveSettings(st);
        const tgInput = document.getElementById('solo-tg-token');
        if (tgInput) tgInput.value = '';
        syncSoloPushUI();

        if (msgEl) {
            msgEl.textContent = '';
            const sp = document.createElement('span');
            sp.style.cssText = 'color:var(--green); font-weight:800;';
            sp.textContent = `✅ Готово! Telegram подключен (${data.chatName || chatId}).`;
            msgEl.appendChild(sp);
        }
    } catch (e) {
        if (msgEl) msgEl.textContent = '⚠️ Ошибка при подключении Telegram.';
    }
    if (btn) btn.disabled = false;
};

window.saveSoloTelegram = async function () {
    const tgInput = document.getElementById('solo-tg-token');
    const val = tgInput ? tgInput.value.trim() : '';
    if (!window.appDB) return;
    try {
        const tidStr = String(window.appDB.tenantId || '');
        const { data } = await soloApiPost('/api/telegram/wizard', {
            tenantId: tidStr,
            action: 'saveDirect',
            botToken: val
        });
        if (!data.ok) {
            alert(data.needChatId
                ? 'Откройте своего бота в Telegram, отправьте ему /start и нажмите Сохранить ещё раз (либо укажите формат bot_token@@chat_id).'
                : ('⚠️ ' + (data.error || 'Не удалось сохранить Telegram.')));
            return;
        }
        const settings = (await window.appDB.getSettings()) || soloSettingsCache || {};
        delete settings.telegram_bot_token;
        settings.telegram_connected = Boolean(val);
        settings.telegram_chat_id = val ? String(data.chatId || '') : '';
        soloSettingsCache = settings;
        await window.appDB.saveSettings(settings);
        if (tgInput) tgInput.value = '';
        syncSoloPushUI();
        alert(val ? '✅ Telegram подключен! Токен сохранён безопасно на сервере.' : 'ℹ️ Telegram отключен.');
    } catch (e) {
        console.error('saveSoloTelegram error:', e);
        alert('Ошибка при сохранении Telegram токена');
    }
};

window.disconnectSoloTelegram = async function () {
    if (!window.appDB) return;
    const tidStr = String(window.appDB.tenantId || '');
    try { await soloApiPost('/api/telegram/wizard', { tenantId: tidStr, action: 'disconnect' }); } catch (_) {}
    const settings = (await window.appDB.getSettings()) || soloSettingsCache || {};
    delete settings.telegram_bot_token;
    settings.telegram_connected = false;
    settings.telegram_chat_id = '';
    soloSettingsCache = settings;
    await window.appDB.saveSettings(settings);
    const tgInput = document.getElementById('solo-tg-token');
    if (tgInput) tgInput.value = '';
    const msgEl = document.getElementById('solo-tg-status-msg');
    if (msgEl) msgEl.textContent = '';
    syncSoloPushUI();
};

window.testSoloPushDelayed = function (channel) {
    const btnId = channel === 'tg' ? 'btn-test-tg-delay' : 'btn-test-ntfy-delay';
    const btn = document.getElementById(btnId);
    const origText = btn ? btn.textContent : '';
    let sec = 5;

    if (channel === 'ntfy') {
        const topic = (soloSettingsCache && soloSettingsCache.solo_push_topic) || document.getElementById('solo-ntfy-topic')?.value || '';
        if (!topic) return alert('Канал ntfy не найден.');
        markNtfyLinked();
    } else {
        const tgConnected = Boolean(soloSettingsCache && (soloSettingsCache.telegram_connected || soloSettingsCache.telegram_chat_id || String(soloSettingsCache.telegram_bot_token || '').includes('@@')));
        if (!tgConnected) return alert('Сначала подключите Telegram (шаг 1 и 2 выше).');
    }

    if (btn) btn.disabled = true;
    const tick = async () => {
        if (sec > 0) {
            if (btn) btn.textContent = `⏳ Отправка через ${sec} сек — выйди в TikTok или выключи экран!`;
            sec--;
            setTimeout(tick, 1000);
            return;
        }
        if (btn) btn.textContent = '🚀 Отправляю ПУШ...';
        let ok = false;
        if (channel === 'ntfy' && window.BarberMobileBridge) {
            const topic = (soloSettingsCache && soloSettingsCache.solo_push_topic) || '';
            const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : '';
            const base = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
            ok = await window.BarberMobileBridge.sendNtfyPush({
                topic,
                title: '✂️ ТЕСТ: Новая запись на 16:00!',
                message: `Клиент: Алишер (+996 555 12-34-56)\nУслуга: Стрижка + Борода • 900 сом`,
                priority: 5,
                tags: ['scissors', 'bell'],
                clickUrl: `${base}barber.html?id=${encodeURIComponent(tid)}`
            });
        } else if (channel === 'tg') {
            try {
                const tidStr = String((window.appDB && window.appDB.tenantId) || '');
                const { data } = await soloApiPost('/api/telegram/wizard', {
                    tenantId: tidStr,
                    action: 'sendTest',
                    text: `🔔 ТЕСТ ПУШ-УВЕДОМЛЕНИЯ!\n\n✂️ Мастер: ${soloProfile.name}\n👤 Клиент: Алишер (+996 555 12-34-56)\n💈 Услуга: Стрижка + Борода • 900 сом`
                });
                ok = Boolean(data && data.ok);
            } catch (e) {}
        }
        if (btn) {
            btn.disabled = false;
            btn.textContent = ok ? '✅ Тест-ПУШ отправлен! Проверьте телефон' : '⚠️ Ошибка отправки, попробуйте снова';
            setTimeout(() => { if (btn) btn.textContent = origText; }, 3500);
        }
    };
    tick();
};

function getSoloRemindedStorageKey() {
    const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId).replace(/[^a-zA-Z0-9_-]/g, '') : 'default';
    return 'solo_reminded_v1_' + tid;
}

function loadSoloRemindedMap() {
    try {
        const raw = localStorage.getItem(getSoloRemindedStorageKey());
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
        return {};
    }
}

function saveSoloRemindedMap(map) {
    try {
        const cutoff = Date.now() - 2 * 86400000;
        const pruned = {};
        Object.keys(map || {}).slice(-250).forEach(k => {
            if (Number(map[k]) > cutoff) pruned[k] = map[k];
        });
        localStorage.setItem(getSoloRemindedStorageKey(), JSON.stringify(pruned));
    } catch (e) {}
}

let soloReminderTickerId = null;
let soloReminderCheckRunning = false;

window.changeSoloReminderMinutes = async function (minutesVal) {
    if (!window.appDB) return;
    const mins = Math.max(0, parseInt(minutesVal, 10) || 0);
    try {
        const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
        st.solo_reminder_minutes = mins;
        soloSettingsCache = st;
        await window.appDB.saveSettings(st);
        syncSoloPushUI();
        await checkUpcomingSoloReminders(true);
    } catch (e) {
        console.warn('changeSoloReminderMinutes error:', e);
    }
};

window.testSoloReminderScheduled = async function () {
    const btn = document.getElementById('btn-test-ntfy-reminder');
    const topic = (soloSettingsCache && soloSettingsCache.solo_push_topic) || document.getElementById('solo-ntfy-topic')?.value || '';
    if (!topic) {
        alert('Канал ntfy не найден.');
        return;
    }
    markNtfyLinked();
    const origText = btn ? btn.textContent : '';
    if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ Ставлю в очередь на ntfy.sh...';
    }
    const tid = (window.appDB && window.appDB.tenantId) ? window.appDB.tenantId : '';
    const base = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/');
    const ok = window.BarberMobileBridge && window.BarberMobileBridge.sendNtfyPush
        ? await window.BarberMobileBridge.sendNtfyPush({
            topic,
            title: '⏰ ТЕСТ: Через 15 мин клиент (16:00)!',
            message: 'Клиент: Алишер (+996 555 12-34-56)\nУслуга: Мужская стрижка\nЭто тест отложенного ПУШа на выключенный экран.',
            priority: 5,
            tags: ['alarm_clock', 'scissors'],
            clickUrl: `${base}barber.html?id=${encodeURIComponent(tid)}`,
            delay: '12s',
            sequenceId: 'brem_test_' + Date.now()
        })
        : false;

    if (btn) {
        btn.disabled = false;
        btn.textContent = ok
            ? '✅ В очереди! Закрой сайт и выключи экран — придёт через ~12 сек'
            : '⚠️ Не удалось связаться с ntfy.sh';
        setTimeout(() => {
            if (btn) btn.textContent = origText;
        }, 7000);
    }
};

async function checkUpcomingSoloReminders(forceResync) {
    if (soloReminderCheckRunning) return;
    if (!window.appDB || !window.BarberMobileBridge || !window.BarberMobileBridge.computeBookingStartMs) return;
    soloReminderCheckRunning = true;
    try {
        const list = Array.isArray(soloBookingsCache) ? soloBookingsCache : [];
        const tid = window.appDB.tenantId || 'default';
        const st = soloSettingsCache || {};
        const leadMin = window.BarberMobileBridge.resolveReminderMinutes
            ? window.BarberMobileBridge.resolveReminderMinutes(st)
            : 15;
        const nowMs = Date.now();
        const remindedMap = loadSoloRemindedMap();
        const schedMap = window.BarberMobileBridge._readReminderSchedMap
            ? window.BarberMobileBridge._readReminderSchedMap(tid)
            : {};
        let remindedDirty = false;

        for (const b of list) {
            if (!b || !b.id || b.isBreak) continue;
            const bid = String(b.id);
            const isInactive = (b.status === 'cancelled' || b.status === 'completed');

            if (isInactive) {
                if (schedMap[bid] && window.BarberMobileBridge.cancelSoloMasterReminder) {
                    await window.BarberMobileBridge.cancelSoloMasterReminder(tid, b, st).catch(() => {});
                }
                continue;
            }

            if (leadMin <= 0) {
                if (forceResync && schedMap[bid] && window.BarberMobileBridge.cancelSoloMasterReminder) {
                    await window.BarberMobileBridge.cancelSoloMasterReminder(tid, b, st).catch(() => {});
                }
                continue;
            }

            const apptMs = window.BarberMobileBridge.computeBookingStartMs(b, st);
            if (!Number.isFinite(apptMs)) continue;
            const msLeft = apptMs - nowMs;

            // 1. Live in-app alert if appointment is within reminder lead window (and still ahead)
            if (msLeft > 0 && msLeft <= leadMin * 60 * 1000) {
                const remKey = `${bid}_${leadMin}`;
                if (!remindedMap[remKey]) {
                    remindedMap[remKey] = nowMs;
                    remindedDirty = true;
                    const minsLeft = Math.max(1, Math.ceil(msLeft / 60000));
                    fireSoloIncomingAlert({
                        dedupKey: 'rem_' + remKey,
                        title: `⏰ Через ${minsLeft} мин клиент (${b.time || ''})!`,
                        body: `${b.name || 'Клиент'} (${b.phone || '—'}) • ${b.service || 'Стрижка'}`,
                        date: b.date,
                        time: b.time,
                        kind: 'reminder',
                        silent: false
                    });
                }
            }

            // 2. Sync into ntfy scheduled queue (also picks up bookings > 3 days out once they enter the window)
            if (msLeft > leadMin * 60 * 1000 && window.BarberMobileBridge.scheduleSoloMasterReminder) {
                await window.BarberMobileBridge.scheduleSoloMasterReminder(tid, b, st, { skipIfSame: !forceResync }).catch(() => {});
            }
        }

        if (remindedDirty) {
            saveSoloRemindedMap(remindedMap);
        }
    } finally {
        soloReminderCheckRunning = false;
    }
}

function startSoloReminderTicker() {
    if (soloReminderTickerId) clearInterval(soloReminderTickerId);
    checkUpcomingSoloReminders();
    soloReminderTickerId = setInterval(() => {
        checkUpcomingSoloReminders();
    }, 25000);
}

// 4. Booking database export to CSV/Excel
window.exportSoloBookingsToCSV = async function () {
    if (!window.appDB) return;
    const bookings = (await window.appDB.getBookings()) || [];
    if (!bookings.length) {
        alert('Список записей пока пуст!');
        return;
    }

    const csvCell = (val) => {
        let s = String(val == null ? '' : val).replace(/[\r\n]+/g, ' ').replace(/;/g, ',');
        if (/^[=+\-@]/.test(s)) s = "'" + s;
        return s;
    };
    const defaultCurr = (soloProfile && soloProfile.currency) || (window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS');
    let csv = '\uFEFF'; // BOM for UTF-8 in Excel
    csv += 'Дата;Время;Клиент;Телефон;Услуга;Сумма;Валюта;Статус\n';
    bookings.forEach(b => {
        if (!b || b.isBreak) return; // Do not export break records to client accounting
        const date = csvCell(b.date || '');
        const time = csvCell(b.time || '');
        const name = csvCell(b.name || b.clientName || 'Клиент');
        const phone = csvCell(b.phone || b.clientPhone || '');
        const service = csvCell(b.service || b.serviceName || 'Услуга');
        const price = Number(b.price) || 0;
        const curr = csvCell(b.currency || defaultCurr);
        const status = b.status === 'completed' ? 'Выполнено' : (b.status === 'cancelled' ? 'Отменено' : 'Запланировано');
        csv += `${date};${time};${name};${phone};${service};${price};${curr};${status}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const safeName = (soloProfile.name || 'master').replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]/g, '_');
    link.download = `solo_bookings_${safeName}_${getTodayIso()}.csv`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// 5. Theme accent color save
window.saveSoloDesign = async function () {
    const colorSelect = document.getElementById('solo-theme-color');
    const color = colorSelect ? colorSelect.value : '#2563eb';
    if (!window.appDB) return;
    try {
        const settings = (await window.appDB.getSettings()) || {};
        settings.design = settings.design || {};
        settings.design.accentColor = color;
        await window.appDB.saveSettings(settings);
        if (window.BarberMobileBridge && window.BarberMobileBridge.vibrate) {
            window.BarberMobileBridge.vibrate(25);
        }
    } catch (e) {
        console.error('saveSoloDesign error:', e);
    }
};

// 6. Interactive Geolocation Pin for BarberMap (Solo Master)
let soloLocMap = null;
let soloLocMarker = null;

function getBoundCatalogPointForSolo() {
    const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
    const catalog = [
        ...(Array.isArray(window.BARBERSHOPS_DATA) ? window.BARBERSHOPS_DATA : []),
        ...(Array.isArray(window.BARBERSHOPS_UZ_DATA) ? window.BARBERSHOPS_UZ_DATA : []),
        ...(Array.isArray(window.BARBERSHOPS_KZ_DATA) ? window.BARBERSHOPS_KZ_DATA : [])
    ];
    try {
        const tenants = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]');
        const myT = Array.isArray(tenants) ? tenants.find(t => String(t.id) === tid) : null;
        if (myT && myT.catalogId) {
            const byCat = catalog.find(b => String(b.id) === String(myT.catalogId));
            if (byCat) return byCat;
        }
    } catch (e) {}
    return catalog.find(b => b.tenantId && String(b.tenantId) === tid) || null;
}

function getSoloLocationId() {
    const bound = getBoundCatalogPointForSolo();
    if (bound && bound.id) return String(bound.id);
    const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '1';
    return 'solo_' + tid.replace(/^solo_/, '');
}

function syncSoloMapStatusPill(isVisible) {
    const pill = document.getElementById('solo-map-status-pill');
    if (!pill) return;
    if (isVisible) {
        pill.className = 'push-status-pill on';
        pill.textContent = '✅ На карте BarberMap';
    } else {
        pill.className = 'push-status-pill off';
        pill.textContent = 'Скрыт с карты';
    }
}

function populateSoloMapInputs(settings) {
    const st = settings || soloSettingsCache || {};
    const customLocs = (window.BarberMobileBridge && window.BarberMobileBridge.getCustomLocationsLocal)
        ? (window.BarberMobileBridge.getCustomLocationsLocal() || {})
        : {};
    const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '1';
    const boundShop = getBoundCatalogPointForSolo();
    const savedLoc = customLocs[getSoloLocationId()] || customLocs['solo_' + tid] || {};

    const latVal = parseFloat(st.lat || savedLoc.lat || (boundShop && boundShop.lat));
    const lonVal = parseFloat(st.lon || savedLoc.lon || (boundShop && boundShop.lon));
    const initLat = isFinite(latVal) ? latVal : 42.8746;
    const initLon = isFinite(lonVal) ? lonVal : 74.5698;
    const isVisible = st.soloMapVisible !== undefined
        ? Boolean(st.soloMapVisible && isFinite(latVal) && isFinite(lonVal))
        : Boolean((savedLoc.lat || boundShop) && isFinite(latVal) && isFinite(lonVal));

    const latInp = document.getElementById('solo-pin-lat');
    const lonInp = document.getElementById('solo-pin-lon');
    const cityInp = document.getElementById('solo-pin-city');
    const addrInp = document.getElementById('solo-pin-address');
    const visCheck = document.getElementById('solo-map-visible');

    if (latInp) latInp.value = initLat.toFixed(6);
    if (lonInp) lonInp.value = initLon.toFixed(6);
    if (cityInp) cityInp.value = st.city || savedLoc.city || (boundShop && boundShop.city) || 'Бишкек';
    if (addrInp) addrInp.value = st.address || savedLoc.address || (boundShop && boundShop.address) || '';
    if (visCheck) visCheck.checked = isVisible;
    syncSoloMapStatusPill(isVisible);
}

function setSoloMarkerCoords(lat, lon, flyZoom) {
    const latInp = document.getElementById('solo-pin-lat');
    const lonInp = document.getElementById('solo-pin-lon');
    if (latInp) latInp.value = Number(lat).toFixed(6);
    if (lonInp) lonInp.value = Number(lon).toFixed(6);
    if (soloLocMarker) soloLocMarker.setLatLng([lat, lon]);
    if (soloLocMap) {
        if (flyZoom) soloLocMap.flyTo([lat, lon], flyZoom);
        else soloLocMap.panTo([lat, lon]);
    }
}

window.initSoloLocationMap = function () {
    const container = document.getElementById('solo-location-map');
    if (!container || typeof L === 'undefined') return;

    const latVal = parseFloat(document.getElementById('solo-pin-lat')?.value);
    const lonVal = parseFloat(document.getElementById('solo-pin-lon')?.value);
    const initLat = isFinite(latVal) ? latVal : 42.8746;
    const initLon = isFinite(lonVal) ? lonVal : 74.5698;

    if (!soloLocMap) {
        soloLocMap = L.map('solo-location-map').setView([initLat, initLon], 15);
        L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=ru', {
            subdomains: ['0', '1', '2', '3'],
            maxZoom: 20,
            attribution: '&copy; Google Maps'
        }).addTo(soloLocMap);

        soloLocMarker = L.marker([initLat, initLon], { draggable: true }).addTo(soloLocMap);
        soloLocMarker.bindPopup('<b>✂️ Перетащите метку</b><br>или нажмите на карту, где вы принимаете').openPopup();

        soloLocMarker.on('dragend', function (e) {
            const pos = e.target.getLatLng();
            const latInp = document.getElementById('solo-pin-lat');
            const lonInp = document.getElementById('solo-pin-lon');
            if (latInp) latInp.value = pos.lat.toFixed(6);
            if (lonInp) lonInp.value = pos.lng.toFixed(6);
        });

        soloLocMap.on('click', function (e) {
            setSoloMarkerCoords(e.latlng.lat, e.latlng.lng);
        });
    } else {
        soloLocMap.invalidateSize();
        soloLocMap.setView([initLat, initLon], 15);
        if (soloLocMarker) soloLocMarker.setLatLng([initLat, initLon]);
    }
};

window.panSoloMapCity = function (city, lat, lon, addrPrefix) {
    const cityInp = document.getElementById('solo-pin-city');
    if (cityInp) cityInp.value = city;
    if (addrPrefix) {
        const addrInp = document.getElementById('solo-pin-address');
        if (addrInp && !addrInp.value.trim()) addrInp.value = addrPrefix;
    }
    setSoloMarkerCoords(lat, lon, 14);
};

window.updateSoloPinFromInputs = function () {
    const lat = parseFloat(document.getElementById('solo-pin-lat')?.value);
    const lon = parseFloat(document.getElementById('solo-pin-lon')?.value);
    if (isFinite(lat) && isFinite(lon)) {
        setSoloMarkerCoords(lat, lon);
    }
};

window.detectSoloLocationGPS = function () {
    if (!navigator.geolocation) {
        alert('Геолокация не поддерживается вашим браузером');
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            setSoloMarkerCoords(pos.coords.latitude, pos.coords.longitude, 17);
            if (soloLocMarker) soloLocMarker.openPopup();
        },
        () => {
            alert('Не удалось определить GPS. Разрешите доступ к геолокации или просто перетащите метку по карте пальцем.');
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
};

window.geocodeSoloAddress = async function () {
    const city = (document.getElementById('solo-pin-city')?.value || '').trim();
    const addr = (document.getElementById('solo-pin-address')?.value || '').trim();
    if (!addr && !city) return alert('Введите город или адрес');
    const q = [city, addr].filter(Boolean).join(', ');
    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
        const arr = await res.json();
        if (Array.isArray(arr) && arr[0]) {
            const lat = parseFloat(arr[0].lat);
            const lon = parseFloat(arr[0].lon);
            if (isFinite(lat) && isFinite(lon)) {
                setSoloMarkerCoords(lat, lon, 17);
                return;
            }
        }
        alert('Адрес не найден точно — просто переместите метку на карте вручную.');
    } catch (e) {
        alert('Не удалось выполнить поиск адреса. Перетащите метку на карте вручную.');
    }
};

async function publishSoloMapPin(st) {
    if (!window.BarberMobileBridge || !window.BarberMobileBridge.saveBarbershopLocation) return;
    const tid = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '1';
    const lat = parseFloat(st.lat);
    const lon = parseFloat(st.lon);
    if (!isFinite(lat) || !isFinite(lon)) return;

    await window.BarberMobileBridge.saveBarbershopLocation(getSoloLocationId(), {
        id: getSoloLocationId(),
        tenantId: tid,
        isSolo: true,
        active: soloProfile.active !== false,
        name: soloProfile.name || st.soloMasterName || ('Мастер #' + tid),
        spec: soloProfile.spec || st.soloMasterSpec || 'Частный барбер',
        avatar: soloProfile.mapAvatar || st.soloMapAvatar || soloProfile.photo || '',
        phone: st.phone || '',
        city: st.city || 'Бишкек',
        address: st.address || 'Адрес указан на карте',
        lat,
        lon,
        hours: `${soloProfile.workStart || '10:00'} - ${soloProfile.workEnd || '21:00'}`,
        rating: 5.0,
        reviews: 15
    });
}

window.toggleSoloMapVisibility = async function (visible) {
    if (!window.appDB) return;
    const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
    st.soloMapVisible = Boolean(visible);

    if (!visible) {
        soloSettingsCache = st;
        await window.appDB.saveSettings(st);
        if (window.BarberMobileBridge && window.BarberMobileBridge.deleteBarbershopLocation) {
            await window.BarberMobileBridge.deleteBarbershopLocation(getSoloLocationId());
        }
        syncSoloMapStatusPill(false);
        const statusEl = document.getElementById('solo-pin-save-status');
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.style.color = 'var(--text-muted)';
            statusEl.textContent = 'Точка скрыта с общей карты BarberMap.';
        }
    } else {
        const lat = parseFloat(document.getElementById('solo-pin-lat')?.value);
        const lon = parseFloat(document.getElementById('solo-pin-lon')?.value);
        if (isFinite(lat) && isFinite(lon)) {
            await window.saveSoloLocationCoordinates();
        } else {
            soloSettingsCache = st;
            await window.appDB.saveSettings(st);
        }
    }
};

window.saveSoloLocationCoordinates = async function (btnEl) {
    const lat = parseFloat(document.getElementById('solo-pin-lat')?.value);
    const lon = parseFloat(document.getElementById('solo-pin-lon')?.value);
    const city = (document.getElementById('solo-pin-city')?.value || 'Бишкек').trim();
    const address = (document.getElementById('solo-pin-address')?.value || 'Адрес указан на карте').trim();

    if (!isFinite(lat) || !isFinite(lon)) {
        alert('Пожалуйста, поставьте метку на карте или укажите корректные координаты.');
        return;
    }

    if (btnEl) btnEl.disabled = true;
    const visCheck = document.getElementById('solo-map-visible');
    if (visCheck) visCheck.checked = true;

    try {
        const st = (window.appDB ? await window.appDB.getSettings() : null) || soloSettingsCache || {};
        st.lat = lat;
        st.lon = lon;
        st.city = city;
        st.address = address;
        st.soloMapVisible = true;
        soloSettingsCache = st;

        if (window.appDB) {
            await window.appDB.saveSettings(st);
        }
        await publishSoloMapPin(st);
        // Clean up any stale legacy solo_<id> pin if this master is bound to a catalog point ID
        const locId = getSoloLocationId();
        const tidStr = String((window.appDB && window.appDB.tenantId) || '').replace(/^solo_/, '');
        if (tidStr && locId !== ('solo_' + tidStr) && window.BarberMobileBridge && window.BarberMobileBridge.deleteBarbershopLocation) {
            await window.BarberMobileBridge.deleteBarbershopLocation('solo_' + tidStr);
        }
        syncSoloMapStatusPill(true);

        if (window.BarberMobileBridge && window.BarberMobileBridge.vibrate) {
            window.BarberMobileBridge.vibrate(30);
        }
        const statusEl = document.getElementById('solo-pin-save-status');
        if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.style.color = 'var(--green)';
            statusEl.textContent = `✅ Готово! Метка (${lat.toFixed(5)}, ${lon.toFixed(5)}) сохранена — теперь клиенты находят вас в BarberMap!`;
        }
    } catch (e) {
        alert('Ошибка при сохранении координат');
    }
    if (btnEl) btnEl.disabled = false;
};

window.openSoloPinOnBarberMap = function () {
    const st = soloSettingsCache || {};
    if (st.soloMapVisible && isFinite(parseFloat(st.lat))) {
        window.open(`barbermap_kg.html#${encodeURIComponent(getSoloLocationId())}`, '_blank');
    } else {
        window.open('barbermap_kg.html?filter=solo', '_blank');
    }
};

// 7. Solo Master Profile Photo Upload & Compression
function cropSquareImage(img, targetSize, quality) {
    const minSide = Math.min(img.width, img.height);
    const sx = Math.floor((img.width - minSide) / 2);
    const sy = Math.floor((img.height - minSide) / 2);
    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    canvas.getContext('2d').drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
    return canvas.toDataURL('image/jpeg', quality);
}

async function persistSoloPhoto(photoUrl, mapAvatarUrl) {
    soloProfile.photo = photoUrl || '';
    soloProfile.mapAvatar = mapAvatarUrl || '';
    renderSoloHeader();

    if (!window.appDB) return;
    try {
        const st = (await window.appDB.getSettings()) || soloSettingsCache || {};
        st.soloMasterPhoto = soloProfile.photo;
        st.soloMapAvatar = soloProfile.mapAvatar;
        soloSettingsCache = st;
        await window.appDB.saveSettings(st);

        const masters = (await window.appDB.getMasters()) || [];
        if (masters.length > 0) {
            masters[0] = { ...masters[0], photo: soloProfile.photo };
            await window.appDB.saveMasters(masters);
        }

        if (st.soloMapVisible && isFinite(parseFloat(st.lat)) && isFinite(parseFloat(st.lon))) {
            await publishSoloMapPin(st);
        }
        if (window.BarberMobileBridge && window.BarberMobileBridge.vibrate) {
            window.BarberMobileBridge.vibrate(25);
        }
    } catch (e) {
        console.error('persistSoloPhoto error:', e);
    }
}

window.handleSoloPhotoUpload = function (inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
        const img = new Image();
        img.onload = async function () {
            const fullPhoto = cropSquareImage(img, 260, 0.80);
            const mapThumb = cropSquareImage(img, 112, 0.65);
            await persistSoloPhoto(fullPhoto, mapThumb);
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

window.removeSoloProfilePhoto = async function () {
    const fileEl = document.getElementById('solo-photo-file');
    if (fileEl) fileEl.value = '';
    await persistSoloPhoto('', '');
};
