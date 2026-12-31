// BACKGROUND ANIMATION LOGIC
        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        
        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 2;
                this.color = Math.random() > 0.5 ? 'rgba(226, 192, 68, 0.6)' : 'rgba(100, 150, 255, 0.6)';
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
        }

        for (let i = 0; i < 150; i++) particles.push(new Particle());

        function animateBg() {
            ctx.clearRect(0, 0, width, height);
            
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
                
                for (let j = i; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < 100) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 - distance/1000})`;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateBg);
        }
        animateBg();

        // APP LOGIC
        var tenants = [];
        window.tenants = tenants;
        const avatarColors = ['av-purple', 'av-green', 'av-blue', 'av-red', 'av-orange'];

        function unlockSuperAdminUI(animated) {
            sessionStorage.setItem('superAuth', 'true');
            const overlay = document.getElementById('auth-overlay');
            const mainEl = document.getElementById('main-content');
            const authCard = document.querySelector('.auth-card');
            if (animated && authCard) {
                authCard.style.transform = 'scale(1.1)';
                authCard.style.opacity = '0';
                setTimeout(() => {
                    if (overlay) overlay.style.display = 'none';
                    if (mainEl) mainEl.style.display = 'block';
                    initSuperAdmin();
                }, 300);
            } else {
                if (overlay) overlay.style.display = 'none';
                if (mainEl) mainEl.style.display = 'block';
                initSuperAdmin();
            }
        }

        function showSuperAdminAuthError(msg) {
            const err = document.getElementById('super-err');
            if (err) {
                err.textContent = msg || 'Неверный пароль!';
                err.style.display = 'block';
            }
            const card = document.querySelector('.auth-card');
            if (card) {
                card.style.animation = 'none';
                setTimeout(() => card.style.animation = 'shake 0.4s', 10);
            }
        }

        async function signInSuperAdminGoogle() {
            const btn = document.getElementById('sa-google-btn');
            const err = document.getElementById('super-err');
            if (err) err.style.display = 'none';
            if (btn) btn.disabled = true;
            try {
                if (!window.appDB || !window.appDB.signInPartnerWithGoogle) {
                    throw new Error('Firebase Auth ещё загружается. Подождите секунду.');
                }
                const user = await window.appDB.signInPartnerWithGoogle();
                if (!window.appDB.isSuperAdminEmail(user && user.email)) {
                    await window.appDB.signOutAuth();
                    showSuperAdminAuthError(`Доступ запрещён для ${user && user.email ? user.email : 'этого аккаунта'}. Войдите под аккаунтом главного администратора.`);
                    return;
                }
                unlockSuperAdminUI(true);
            } catch (e) {
                showSuperAdminAuthError((e && e.message) || 'Не удалось войти через Google.');
            } finally {
                if (btn) btn.disabled = false;
            }
        }

        window.onload = async () => {
            lucide.createIcons();
            if (window.appDB && window.appDB.getCurrentAuthUser) {
                try {
                    const user = await window.appDB.getCurrentAuthUser(2500);
                    if (user && window.appDB.isSuperAdminEmail(user.email)) {
                        unlockSuperAdminUI(false);
                    }
                } catch (_) {}
            }
            
            // Add shake animation styles dynamic
            const style = document.createElement('style');
            style.innerHTML = "@keyframes shake { 0%, 100% {transform: translateX(0);} 25% {transform: translateX(-10px);} 75% {transform: translateX(10px);} }";
            document.head.appendChild(style);
        };

        async function logout() {
            sessionStorage.removeItem('superAuth');
            if (typeof _saRequestsUnsub === 'function') {
                try { _saRequestsUnsub(); } catch (_) {}
                _saRequestsUnsub = null;
            }
            if (typeof _saViewsUnsub === 'function') {
                try { _saViewsUnsub(); } catch (_) {}
                _saViewsUnsub = null;
            }
            if (window.appDB && window.appDB.signOutAuth) {
                try { await window.appDB.signOutAuth(); } catch (_) {}
            }
            document.querySelector('.main-container').style.opacity = '0';
            setTimeout(()=>location.reload(), 300);
        }

        function openModal(id) { 
            const overlay = document.getElementById('modal-'+id);
            const inner = document.getElementById('modal-'+id+'-inner');
            overlay.style.display = 'flex'; 
            setTimeout(() => {
                overlay.style.opacity = '1';
                inner.style.transform = 'scale(1)';
            }, 10);
        }
        function closeModal(id) { 
            const overlay = document.getElementById('modal-'+id);
            const inner = document.getElementById('modal-'+id+'-inner');
            overlay.style.opacity = '0';
            inner.style.transform = 'scale(0.95)';
            setTimeout(() => { overlay.style.display = 'none'; }, 300);
        }

        async function initSuperAdmin() {
            if(window.appDB) {
                await window.appDB.initPromise;
                let gSet = await window.appDB.getGlobalSettings();
                const aiInput = document.getElementById('ai-key');
                if (aiInput) {
                    aiInput.value = '';
                    try {
                        const tok = window.appDB.getIdToken ? await window.appDB.getIdToken() : '';
                        if (tok) {
                            const r = await fetch('/api/ai/global-key', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok },
                                body: JSON.stringify({ action: 'status' })
                            });
                            const d = await r.json().catch(() => null);
                            if (d && d.ok && d.configured) aiInput.placeholder = 'Ключ сохранён на сервере (введите новый для замены)';
                        }
                    } catch (_) {}
                }
                const adminPhoneEl = document.getElementById('sa-admin-phone');
                if (adminPhoneEl) {
                    adminPhoneEl.value = gSet.superAdminPhone || '';
                }
                tenants = await window.appDB.getGlobalTenants();
                if (!Array.isArray(tenants) || tenants.length === 0) {
                    tenants = [
                        { id: '1001', pin: '1001', role: 'owner', shopName: 'Shine Barbershop', email: '+996 555 00-00-00', createdAt: new Date().toLocaleDateString('ru-RU') },
                        { id: '2001', pin: '2001', role: 'master', shopName: 'Азамат (Top Barber)', email: '+996 555 11-22-33', createdAt: new Date().toLocaleDateString('ru-RU') }
                    ];
                    await window.appDB.saveGlobalTenants(tenants);
                }
                window.tenants = tenants;
                if (window.appDB && window.appDB.syncPublicCatalog) {
                    window.appDB.syncPublicCatalog(tenants).catch(() => {});
                }
                if (window.BarberMobileBridge && window.BarberMobileBridge.syncRemoteLocationsToMap) {
                    await window.BarberMobileBridge.syncRemoteLocationsToMap();
                }
            } else {
                const aiInput = document.getElementById('ai-key');
                if (aiInput) aiInput.value = '';
                console.warn("DB not ready");
            }
            renderStats();
            renderTenants();
            if (typeof window.renderSABarberList === 'function') window.renderSABarberList();
            if (typeof window.renderSAMarkers === 'function') window.renderSAMarkers(false);
            await loadAndRenderAccessRequests();
            if (window.appDB && window.appDB.subscribeAccessRequests && !_saRequestsUnsub) {
                window.appDB.subscribeAccessRequests((reqs) => {
                    renderAccessRequestsList(reqs);
                }).then(unsub => {
                    _saRequestsUnsub = unsub;
                }).catch(() => {});
            }
            updateIgnoreBrowserBtnUI();
            await refreshSiteViews();
            if (window.appDB && window.appDB.subscribeSiteViewsStats && !_saViewsUnsub) {
                window.appDB.subscribeSiteViewsStats((data) => {
                    renderSiteViewsStats(data);
                }).then(unsub => {
                    _saViewsUnsub = unsub;
                }).catch(() => {});
            }
        }
        
        function renderStats() {
            document.getElementById('st-total').innerText = tenants.length;
            const todayStr = new Date().toLocaleDateString('ru-RU');
            document.getElementById('st-today').innerText = tenants.filter(t => t.createdAt === todayStr).length;
            const readyEl = document.getElementById('st-email-ready');
            if (readyEl) {
                const readyCount = tenants.filter(t => t.ownerEmail && String(t.ownerEmail).includes('@')).length;
                readyEl.innerText = `${readyCount} / ${tenants.length}`;
                readyEl.style.color = (tenants.length > 0 && readyCount === tenants.length) ? '#00873d' : '';
            }
            const noEmailTab = document.getElementById('ftab-no-email');
            if (noEmailTab) {
                const missingCount = tenants.filter(t => !t.ownerEmail || !String(t.ownerEmail).includes('@')).length;
                noEmailTab.textContent = missingCount > 0 ? `Без Email (${missingCount})` : 'Без Email (0)';
            }
        }

        let saBindMap = null;
        let saBindCluster = null;
        let saBindCustomMarker = null;
        let saBindTargetTenantId = null;

        const _lastProvisionedPasswords = {};

        function generateSixDigitPassword() {
            const el = document.getElementById('t_owner_password');
            if (el) el.value = String(Math.floor(100000 + Math.random() * 900000));
        }

        function openAddAccessModal(preselectedCatalogId, preselectedCatalogName) {
            saBindTargetTenantId = null;
            const roleEl = document.getElementById('t_role');
            const idEl = document.getElementById('t_id');
            if (roleEl) { roleEl.disabled = false; roleEl.value = 'owner'; }
            if (idEl) { idEl.disabled = false; }
            const titleEl = document.getElementById('modal-add-title');
            if (titleEl) titleEl.innerHTML = '<i data-lucide="key-round" style="width:20px;height:20px;color:#7a1c2d;"></i> Выдать доступ (Google / Email) и привязать с карты';
            const submitEl = document.getElementById('modal-add-submit-btn');
            if (submitEl) submitEl.innerHTML = 'Создать и выдать доступ <i data-lucide="check" style="width:16px; margin-left:6px; vertical-align:middle;"></i>';

            document.getElementById('t_name').value = '';
            const ownerEmailEl = document.getElementById('t_owner_email');
            if (ownerEmailEl) ownerEmailEl.value = '';
            const ownerPassEl = document.getElementById('t_owner_password');
            if (ownerPassEl) {
                ownerPassEl.value = '';
                ownerPassEl.placeholder = 'Напр.: 773184 (или вход через Google)';
            }
            document.getElementById('t_email').value = '';
            document.getElementById('t_catalog_search').value = '';
            document.getElementById('t_catalog_id').value = '';
            const customLatEl = document.getElementById('t_custom_lat');
            const customLonEl = document.getElementById('t_custom_lon');
            if (customLatEl) customLatEl.value = '';
            if (customLonEl) customLonEl.value = '';
            if (saBindCustomMarker && saBindMap) {
                saBindMap.removeLayer(saBindCustomMarker);
                saBindCustomMarker = null;
            }
            const boundCard = document.getElementById('sa-bound-shop-card');
            if (boundCard) boundCard.style.display = 'none';
            document.getElementById('sa-catalog-results').style.display = 'none';
            onRoleSelectInSuperAdmin('owner');
            generateNumericId();
            generateFourDigitPin();
            openModal('add');

            setTimeout(() => {
                initBindMapInModal();
                if (preselectedCatalogId) {
                    selectCatalogShopInSA(preselectedCatalogId, preselectedCatalogName);
                }
            }, 180);
        }

        function openBindTenantToMapModal(tenantId) {
            const t = tenants.find(x => String(x.id) === String(tenantId));
            if (!t) return;
            saBindTargetTenantId = String(t.id);

            const roleEl = document.getElementById('t_role');
            const idEl = document.getElementById('t_id');
            const pinEl = document.getElementById('t_pin');
            const nameEl = document.getElementById('t_name');
            const emailEl = document.getElementById('t_email');
            const titleEl = document.getElementById('modal-add-title');
            const submitEl = document.getElementById('modal-add-submit-btn');

            if (roleEl) { roleEl.value = t.role || 'owner'; roleEl.disabled = true; }
            if (idEl) { idEl.value = t.id; idEl.disabled = true; }
            if (pinEl) pinEl.value = t.pin || '';
            if (nameEl) nameEl.value = t.shopName || '';
            const ownerEmailEl = document.getElementById('t_owner_email');
            if (ownerEmailEl) ownerEmailEl.value = t.ownerEmail || '';
            const ownerPassEl = document.getElementById('t_owner_password');
            if (ownerPassEl) {
                ownerPassEl.value = '';
                ownerPassEl.placeholder = 'Задать пароль (мин. 6 знаков) или пусто для Google';
            }
            if (emailEl) emailEl.value = (t.email && t.email !== '—') ? t.email : '';
            if (titleEl) titleEl.innerHTML = `<i data-lucide="map-pin" style="width:20px;height:20px;color:#7a1c2d;"></i> Карта и Email кабинета #${t.id}`;
            if (submitEl) submitEl.innerHTML = '💾 Сохранить карту и Email';

            document.getElementById('t_catalog_search').value = '';
            document.getElementById('t_catalog_id').value = t.catalogId || '';
            const customLatEl = document.getElementById('t_custom_lat');
            const customLonEl = document.getElementById('t_custom_lon');
            if (customLatEl) customLatEl.value = t.customLat || '';
            if (customLonEl) customLonEl.value = t.customLon || '';
            if (saBindCustomMarker && saBindMap) {
                saBindMap.removeLayer(saBindCustomMarker);
                saBindCustomMarker = null;
            }
            const boundCard = document.getElementById('sa-bound-shop-card');
            if (boundCard) boundCard.style.display = 'none';
            document.getElementById('sa-catalog-results').style.display = 'none';
            onRoleSelectInSuperAdmin(t.role || 'owner');
            openModal('add');

            setTimeout(() => {
                initBindMapInModal();
                if (t.catalogId) {
                    selectCatalogShopInSA(t.catalogId, t.shopName);
                } else if (t.customLat && t.customLon && saBindMap) {
                    const ll = [Number(t.customLat), Number(t.customLon)];
                    saBindMap.setView(ll, 16);
                    if (saBindCustomMarker) saBindCustomMarker.setLatLng(ll);
                    else saBindCustomMarker = L.marker(ll).addTo(saBindMap);
                }
            }, 180);
        }

        function toggleBindMapInModal() {
            const box = document.getElementById('sa-bind-map-box');
            if (!box) return;
            if (box.style.display === 'none') {
                box.style.display = 'block';
                setTimeout(() => initBindMapInModal(), 100);
            } else {
                box.style.display = 'none';
            }
        }

        function focusBindMapCity(city, lat, lon, zoom) {
            if (!saBindMap) return;
            saBindMap.setView([lat, lon], zoom || 12);
        }

        function initBindMapInModal() {
            const mapContainer = document.getElementById('sa-bind-leaflet-map');
            if (!mapContainer) return;

            if (!saBindMap) {
                saBindMap = L.map('sa-bind-leaflet-map', { center: [42.8746, 74.5698], zoom: 12 });
                L.tileLayer('https://tile{s}.maps.2gis.com/tiles?x={x}&y={y}&z={z}&v=1.5&key=fb2542a3-ea70-441d-9b49-bbc1b26168c5', {
                    attribution: '&copy; 2GIS', subdomains: '0123', maxZoom: 19, className: 'tiles-soft'
                }).addTo(saBindMap);

                if (L.markerClusterGroup) {
                    saBindCluster = L.markerClusterGroup({
                        showCoverageOnHover: false,
                        maxClusterRadius: 44,
                        disableClusteringAtZoom: 16,
                        spiderfyOnMaxZoom: true,
                        iconCreateFunction: c => {
                            const n = c.getChildCount();
                            const s = n < 10 ? 34 : n < 50 ? 40 : 46;
                            return L.divIcon({ html: `<div class="cl">${n}</div>`, className: 'cl-wrap', iconSize: [s, s] });
                        }
                    });
                    saBindMap.addLayer(saBindCluster);
                }

                // Allow clicking empty space on map to set custom coordinates for a brand-new salon
                saBindMap.on('click', function(e) {
                    const lat = e.latlng.lat.toFixed(6);
                    const lon = e.latlng.lng.toFixed(6);
                    const customLatEl = document.getElementById('t_custom_lat');
                    const customLonEl = document.getElementById('t_custom_lon');
                    if (customLatEl) customLatEl.value = lat;
                    if (customLonEl) customLonEl.value = lon;
                    document.getElementById('t_catalog_id').value = '';

                    if (saBindCustomMarker) {
                        saBindCustomMarker.setLatLng(e.latlng);
                    } else {
                        saBindCustomMarker = L.marker(e.latlng).addTo(saBindMap);
                    }

                    const boundCard = document.getElementById('sa-bound-shop-card');
                    const boundTitle = document.getElementById('sa-bound-shop-title');
                    const boundSub = document.getElementById('sa-bound-shop-sub');
                    if (boundCard && boundTitle && boundSub) {
                        boundTitle.textContent = `Новая точка на карте (${lat}, ${lon})`;
                        boundSub.textContent = '✓ Координаты сохранены — введите название салона ниже';
                        boundCard.style.display = 'flex';
                    }
                    renderBindMapMarkers();
                });
            } else {
                saBindMap.invalidateSize();
            }

            renderBindMapMarkers();
        }

        function renderBindMapMarkers() {
            if (!saBindMap) return;
            const selectedId = document.getElementById('t_catalog_id')?.value || '';
            if (saBindCluster) {
                saBindCluster.clearLayers();
            } else {
                saBindMap.eachLayer(l => {
                    if (l instanceof L.Marker && l !== saBindCustomMarker) {
                        saBindMap.removeLayer(l);
                    }
                });
            }

            const catalog = typeof window.getFullKGCatalogForSA === 'function'
                ? window.getFullKGCatalogForSA()
                : (window.BARBERSHOPS_DATA || []);
            const markersToAdd = [];

            catalog.forEach(b => {
                const lat = parseFloat(b.lat);
                const lon = parseFloat(b.lon != null ? b.lon : b.lng);
                if (isNaN(lat) || isNaN(lon)) return;

                const isSelected = String(b.id) === String(selectedId);
                const boundTenant = tenants.find(t => t.catalogId && String(t.catalogId) === String(b.id));
                const shortName = String(b.name || 'Салон').replace(/,\s*(барбершоп|мужская парикмахерская|парикмахерская|салон красоты)/i, '').trim();
                const pinClass = isSelected ? 'pin sel' : (boundTenant ? 'pin' : 'pin bound');
                const prefix = isSelected ? '✓ ' : (boundTenant ? `#${boundTenant.id} ` : '');

                const ico = L.divIcon({
                    className: 'pin-wrap',
                    iconSize: [0, 0],
                    html: `<div class="${pinClass}"><b>${prefix}${shortName}</b></div>`
                });

                const marker = L.marker([lat, lon], { icon: ico, zIndexOffset: isSelected ? 1000 : 0, riseOnHover: true });
                marker.on('click', function(ev) {
                    L.DomEvent.stopPropagation(ev);
                    selectCatalogShopInSA(b.id, b.name);
                });

                if (isSelected) {
                    // Add selected marker directly to map so it stays visible even inside a cluster
                    marker.addTo(saBindMap);
                } else {
                    markersToAdd.push(marker);
                }
            });

            if (saBindCluster) {
                saBindCluster.addLayers(markersToAdd);
            } else {
                markersToAdd.forEach(m => m.addTo(saBindMap));
            }
        }

        function onRoleSelectInSuperAdmin(role) {
            const bindWrap = document.getElementById('sa-catalog-bind-wrap');
            const nameLbl = document.getElementById('t_name_label');
            if (bindWrap) bindWrap.style.display = 'block';
            if (role === 'master') {
                if (nameLbl) nameLbl.textContent = 'Имя и специализация Мастера (Соло)';
            } else {
                if (nameLbl) nameLbl.textContent = 'Название барбершопа';
            }
            setTimeout(() => initBindMapInModal(), 100);
            if (!saBindTargetTenantId) generateNumericId();
        }

        function generateNumericId() {
            const role = document.getElementById('t_role') ? document.getElementById('t_role').value : 'owner';
            const prefixStart = role === 'master' ? 2001 : 1001;
            let candidate = prefixStart;
            const existingIds = new Set(tenants.map(t => String(t.id)));
            while (existingIds.has(String(candidate))) {
                candidate++;
            }
            const idInp = document.getElementById('t_id');
            if (idInp) idInp.value = String(candidate);
        }

        function generateFourDigitPin() {
            const pin = String(Math.floor(1000 + Math.random() * 9000));
            const pinInp = document.getElementById('t_pin');
            if (pinInp) pinInp.value = pin;
        }

        function searchCatalogForSuperAdmin(query) {
            const box = document.getElementById('sa-catalog-results');
            const q = (query || '').trim().toLowerCase();
            if (q.length < 1) {
                box.style.display = 'none';
                return;
            }
            const catalog = typeof window.getFullKGCatalogForSA === 'function'
                ? window.getFullKGCatalogForSA()
                : (window.BARBERSHOPS_DATA || []);
            const matches = catalog.filter(b =>
                (b.name && b.name.toLowerCase().includes(q)) ||
                (b.city && b.city.toLowerCase().includes(q)) ||
                (b.address && b.address.toLowerCase().includes(q))
            ).slice(0, 12);

            if (matches.length === 0) {
                box.style.display = 'none';
                return;
            }

            box.innerHTML = matches.map(b => {
                const sId = String(b.id || '').replace(/'/g, '');
                const sName = String(b.name || '').replace(/'/g, '');
                return `<div style="padding:8px 12px; border-bottom:1px solid var(--border); cursor:pointer; display:flex; justify-content:space-between; align-items:center;" onclick="selectCatalogShopInSA('${sId}', '${sName}')">
                    <div>
                        <div style="font-weight:700; font-size:0.84rem; color:#0c192c;">${b.name}</div>
                        <div style="font-size:0.72rem; color:var(--text-muted);">${b.city || ''} • ${b.address || ''}</div>
                    </div>
                    <span style="font-size:0.74rem; font-weight:800; color:#7a1c2d;">Выбрать на карте →</span>
                </div>`;
            }).join('');
            box.style.display = 'block';
        }

        function selectCatalogShopInSA(catId, catName) {
            const catalog = typeof window.getFullKGCatalogForSA === 'function'
                ? window.getFullKGCatalogForSA()
                : (window.BARBERSHOPS_DATA || []);
            const shop = catalog.find(b => String(b.id) === String(catId));
            const resolvedName = (shop && shop.name) || catName || catId;

            document.getElementById('t_catalog_id').value = catId;
            document.getElementById('t_catalog_search').value = resolvedName;
            const curRole = document.getElementById('t_role') ? document.getElementById('t_role').value : 'owner';
            const nameInput = document.getElementById('t_name');
            if (!saBindTargetTenantId && (curRole !== 'master' || !nameInput.value.trim())) {
                nameInput.value = resolvedName;
            }
            if (shop && shop.phone && !document.getElementById('t_email').value) {
                document.getElementById('t_email').value = shop.phone;
            }
            document.getElementById('sa-catalog-results').style.display = 'none';

            if (saBindCustomMarker && saBindMap) {
                saBindMap.removeLayer(saBindCustomMarker);
                saBindCustomMarker = null;
            }

            const boundCard = document.getElementById('sa-bound-shop-card');
            const boundTitle = document.getElementById('sa-bound-shop-title');
            const boundSub = document.getElementById('sa-bound-shop-sub');
            if (boundCard && boundTitle && boundSub) {
                boundTitle.textContent = `Привязан с карты: ${resolvedName}`;
                boundSub.textContent = shop ? `✓ ${shop.city || 'Бишкек'} • ${shop.address || ''}` : '✓ Выбран из каталога карты КР';
                boundCard.style.display = 'flex';
            }

            if (shop && saBindMap) {
                const lat = parseFloat(shop.lat);
                const lon = parseFloat(shop.lon != null ? shop.lon : shop.lng);
                if (!isNaN(lat) && !isNaN(lon)) {
                    saBindMap.setView([lat, lon], 16);
                }
                renderBindMapMarkers();
            }
        }

        function clearBoundShopInSA() {
            document.getElementById('t_catalog_id').value = '';
            document.getElementById('t_catalog_search').value = '';
            const customLatEl = document.getElementById('t_custom_lat');
            const customLonEl = document.getElementById('t_custom_lon');
            if (customLatEl) customLatEl.value = '';
            if (customLonEl) customLonEl.value = '';
            if (saBindCustomMarker && saBindMap) {
                saBindMap.removeLayer(saBindCustomMarker);
                saBindCustomMarker = null;
            }
            const boundCard = document.getElementById('sa-bound-shop-card');
            if (boundCard) boundCard.style.display = 'none';
            renderBindMapMarkers();
        }

        function renderTenants() {
            const list = document.getElementById('tenants-list');
            list.innerHTML = '';
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            
            if (tenants.length === 0) {
                list.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 60px; color:var(--text-muted); font-size: 1rem;">Доступы пока не выданы.<br><span style="font-size:0.88rem; margin-top:8px; display:inline-block;">Нажмите «+ Выдать доступ (Цифровой ID + 4-значный PIN)».</span></td></tr>';
                return;
            }

            tenants.forEach((t, i) => {
                const isMaster = t.role === 'master';
                const safeName = esc(t.shopName || ('Кабинет #' + t.id));
                const initial = safeName.charAt(0).toUpperCase() || (isMaster ? 'М' : 'Б');
                const roleBadge = isMaster
                    ? `<span class="badge-status" style="background:#f0f4f9; color:#0c192c; border:1px solid #d5e2f0;">Мастер (Соло)</span>`
                    : `<span class="badge-status on" style="background:#fbf0f2; color:#7a1c2d; border:1px solid #f0cdd3;">Салон (Владелец)</span>`;

                const hasBoundEmail = Boolean(t.ownerEmail && String(t.ownerEmail).includes('@'));
                const emailBadge = hasBoundEmail
                    ? `<div style="display:inline-flex;align-items:center;gap:4px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:3px 6px 3px 9px;border-radius:999px;font-size:0.76rem;font-weight:800;margin-bottom:3px;">🔐 ${esc(t.ownerEmail)}<button type="button" onclick="quickUnbindTenantEmail('${esc(t.id)}')" title="Отвязать Email от кабинета" style="margin-left:4px;border:none;background:rgba(6,95,70,0.12);color:#065f46;border-radius:999px;width:18px;height:18px;line-height:16px;font-size:11px;font-weight:900;cursor:pointer;padding:0;">✕</button></div>`
                    : `<div style="display:inline-flex;align-items:center;gap:4px;background:#fffbeb;color:#92400e;border:1px solid #fde68a;padding:3px 9px;border-radius:999px;font-size:0.75rem;font-weight:700;margin-bottom:3px;">🔑 Только PIN</div>`;
                const contactExtra = (t.phone || (t.email && t.email !== '—' && t.email !== t.ownerEmail))
                    ? `<div style="font-size:0.78rem;color:var(--text-muted);">${esc(t.phone || t.email)}</div>`
                    : '';
                
                list.innerHTML += `
                <tr data-role="${isMaster ? 'master' : 'owner'}" data-has-email="${hasBoundEmail ? '1' : '0'}">
                    <td>
                        <div class="t-user">
                            <div class="t-avatar">${initial}<div class="status-dot dot-on"></div></div>
                            <div>
                                <div class="t-name">${safeName}</div>
                                <div class="t-sub">${isMaster ? 'Личный кабинет мастера' : 'Админ-панель салона'}</div>
                            </div>
                        </div>
                    </td>
                    <td>${roleBadge}</td>
                    <td>
                        <span style="display:inline-block; background:#0c192c; color:#ffffff; padding:5px 12px; border-radius:8px; font-family:monospace; font-size:1rem; font-weight:800; letter-spacing:1px;">
                            ${esc(t.id)}
                        </span>
                    </td>
                    <td>
                        ${hasBoundEmail
                            ? `<span style="display:inline-block; background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0; padding:5px 10px; border-radius:8px; font-size:0.78rem; font-weight:800;">Google / Email</span>`
                            : `<span style="display:inline-block; background:#fef2f2; color:#991b1b; border:1px solid #fecaca; padding:5px 10px; border-radius:8px; font-size:0.78rem; font-weight:800;">Нужен Email</span>`
                        }
                    </td>
                    <td class="link-text">${emailBadge}${contactExtra}</td>
                    <td style="color: var(--text-muted);">${esc(t.createdAt || '-')}</td>
                    <td style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                        <button class="btn-link" onclick="copyCredentialsForClient('${esc(t.id)}')" title="Скопировать инструкцию входа для отправки клиенту">
                            <i data-lucide="copy" style="width:13px;height:13px;"></i> Доступ
                        </button>
                        <button class="btn-link" style="background:#0c192c; color:#fff;" onclick="loginAsTenantFromSA('${esc(t.id)}', '${esc((t.shopName || '').replace(/'/g, ''))}', '${isMaster ? 'master' : 'owner'}')" title="Войти в этот кабинет">
                            <i data-lucide="log-in" style="width:13px;height:13px;"></i> Войти
                        </button>
                        <button class="btn-link" style="background:${(t.catalogId || t.customLat) ? '#e7f6ed' : '#f0f4f9'}; color:${(t.catalogId || t.customLat) ? '#00873d' : '#0c192c'}; border:1px solid ${(t.catalogId || t.customLat) ? 'rgba(0,135,61,0.35)' : '#d5e2f0'};" onclick="openBindTenantToMapModal('${esc(t.id)}')" title="Привязать Email и точку на карте">
                            <i data-lucide="map-pin" style="width:13px;height:13px;"></i> ${(t.catalogId || t.customLat) ? 'Карта ✓ / Email' : 'Карта / Email'}
                        </button>
                        <button class="btn-block" style="background:#f0f4f9; color:#0c192c; border-color:#d5e2f0;" onclick="openTenantSettings('${esc(t.id)}')"><i data-lucide="settings" style="width:14px;height:14px;"></i></button>
                        <button class="btn-block" onclick="deleteTenant('${esc(t.id)}')"><i data-lucide="trash-2" style="width:13px;height:13px;"></i> Забрать доступ</button>
                    </td>
                </tr>`;
            });
            lucide.createIcons();
            filterTable();
        }
        
        let activeStatusFilter = 'all';

        function setStatusFilter(filter, el) {
            activeStatusFilter = filter;
            document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
            el.classList.add('active');
            filterTable();
        }

        function filterTable() {
            let val = document.getElementById('search-inp').value.toLowerCase();
            let rows = document.querySelectorAll('#tenants-list tr');
            rows.forEach((tr) => {
                if(!tr.querySelector('.t-name')) return;
                let text = tr.innerText.toLowerCase();
                let matchesSearch = text.includes(val);
                let rowRole = tr.getAttribute('data-role') || 'owner';
                let hasEmail = tr.getAttribute('data-has-email') === '1';
                let matchesStatus = activeStatusFilter === 'all'
                    || activeStatusFilter === rowRole
                    || (activeStatusFilter === 'no_email' && !hasEmail);
                tr.style.display = (matchesSearch && matchesStatus) ? '' : 'none';
            });
        }

        async function addTenant() {
            const role = document.getElementById('t_role') ? document.getElementById('t_role').value : 'owner';
            const ownerEmailRaw = (document.getElementById('t_owner_email')?.value || '').trim();
            const ownerEmail = ownerEmailRaw
                ? (window.appDB ? window.appDB.normalizeEmail(ownerEmailRaw) : ownerEmailRaw.toLowerCase())
                : '';
            const ownerPassword = (document.getElementById('t_owner_password')?.value || '').trim();
            const email = document.getElementById('t_email').value.trim();
            const id = document.getElementById('t_id').value.trim().replace(/\D/g, '');
            const name = document.getElementById('t_name').value.trim();
            const catalogId = document.getElementById('t_catalog_id') ? document.getElementById('t_catalog_id').value.trim() : '';
            const customLat = parseFloat(document.getElementById('t_custom_lat')?.value || '');
            const customLon = parseFloat(document.getElementById('t_custom_lon')?.value || '');

            if (!name) return alert('Укажите название барбершопа или имя мастера!');
            if (ownerEmail && !ownerEmail.includes('@')) return alert('Введите корректный Email для входа (например: name@gmail.com)!');
            if (ownerPassword && !ownerEmail) return alert('Укажите Email клиента, чтобы задать пароль!');
            if (ownerPassword && ownerPassword.length < 6) return alert('Пароль должен быть минимум 6 символов (4-значный PIN больше не используется)! Нажмите «🎲 6 цифр».');
            if (!/^\d+$/.test(id)) return alert('Цифровой ID должен состоять ТОЛЬКО из цифр (например: 1001)!');
            if (!saBindTargetTenantId && tenants.find(t => String(t.id) === String(id))) {
                return alert('Этот цифровой ID уже занят! Нажмите «🎲 Авто», чтобы сгенерировать свободный ID.');
            }

            const existingTarget = saBindTargetTenantId ? tenants.find(t => String(t.id) === String(saBindTargetTenantId)) : null;
            const pin = (document.getElementById('t_pin')?.value || '').trim().replace(/\D/g, '') ||
                (existingTarget && existingTarget.pin) ||
                String(Math.floor(1000 + Math.random() * 9000));
            const prevCatalogId = existingTarget ? String(existingTarget.catalogId || '') : '';
            const resolvedCatalogId = catalogId || ((!isNaN(customLat) && !isNaN(customLon)) ? String(id) : (existingTarget ? (existingTarget.catalogId || '') : ''));

            let provResult = null;
            let provisionedUid = '';
            if (ownerEmail && ownerPassword.length >= 6 && window.appDB && window.appDB.provisionPartnerAuthAccount) {
                try {
                    provResult = await window.appDB.provisionPartnerAuthAccount(ownerEmail, ownerPassword);
                    if (provResult && provResult.created) {
                        _lastProvisionedPasswords[String(id)] = ownerPassword;
                        provisionedUid = provResult.uid || '';
                    }
                } catch (provErr) {
                    return alert((provErr && provErr.message) || 'Не удалось создать пароль в Firebase Auth.');
                }
            }

            if (existingTarget) {
                const prevOwnerEmail = window.appDB ? window.appDB.normalizeEmail(existingTarget.ownerEmail) : String(existingTarget.ownerEmail || '').trim().toLowerCase();
                existingTarget.pin = String(pin);
                existingTarget.shopName = name;
                existingTarget.email = email || ownerEmail || existingTarget.email || '—';
                existingTarget.ownerEmail = ownerEmail;
                if (provisionedUid) {
                    existingTarget.ownerUid = provisionedUid;
                } else if (ownerEmail !== prevOwnerEmail) {
                    existingTarget.ownerUid = '';
                }
                existingTarget.catalogId = resolvedCatalogId;
                if (!isNaN(customLat) && !isNaN(customLon)) {
                    existingTarget.customLat = customLat;
                    existingTarget.customLon = customLon;
                }
            } else {
                const newT = {
                    id: String(id),
                    pin: String(pin),
                    role: role,
                    shopName: name,
                    ownerEmail: ownerEmail,
                    ownerUid: provisionedUid || '',
                    email: email || ownerEmail || '—',
                    catalogId: resolvedCatalogId,
                    createdAt: new Date().toLocaleDateString('ru-RU')
                };
                if (!isNaN(customLat) && !isNaN(customLon)) {
                    newT.customLat = customLat;
                    newT.customLon = customLon;
                }
                tenants.push(newT);
            }
            window.tenants = tenants;
            if(window.appDB) await window.appDB.saveGlobalTenants(tenants);

            // Safely merge tenant settings with existing Firestore settings so nothing is ever lost
            const sKey = id + '_barber_settings';
            try {
                let remoteExisting = {};
                if (window.appDB && window.appDB.useFirebase && window.appDB.fs) {
                    const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                    const ref = doc(window.appDB.fs, `tenants/${id}/data/barber_settings`);
                    const snap = await getDoc(ref);
                    if (snap.exists() && snap.data().items) remoteExisting = snap.data().items;
                }
                const cur = Object.assign({}, JSON.parse(localStorage.getItem(sKey) || '{}'), remoteExisting);
                cur.shopName = name;
                if (role === 'master') {
                    cur.soloMode = true;
                    cur.soloMasterName = name;
                    cur.soloPin = pin;
                }
                if (catalogId) {
                    const fullCat = typeof window.getFullKGCatalogForSA === 'function'
                        ? window.getFullKGCatalogForSA()
                        : (window.BARBERSHOPS_DATA || []);
                    const catShop = fullCat.find(b => String(b.id) === String(catalogId));
                    if (catShop) {
                        const catalogChanged = !existingTarget || prevCatalogId !== String(catalogId);
                        const hasCustomAddr = Boolean(cur.address && cur.address !== 'Адрес указан на карте' && cur.address !== 'Точка с карты Super Admin');
                        if (catalogChanged || !cur.city) cur.city = catShop.city || 'Бишкек';
                        if (catalogChanged || !hasCustomAddr) cur.address = catShop.address || '';
                        cur.phone = cur.phone || catShop.phone || email || '';
                        if (catalogChanged || !isFinite(Number(cur.lat))) cur.lat = catShop.lat;
                        if (catalogChanged || !isFinite(Number(cur.lon))) cur.lon = catShop.lon != null ? catShop.lon : catShop.lng;
                        if (role === 'master') cur.soloMapVisible = true;
                    }
                } else if (!isNaN(customLat) && !isNaN(customLon)) {
                    cur.city = cur.city || 'Бишкек';
                    cur.lat = customLat;
                    cur.lon = customLon;
                    cur.phone = cur.phone || email || '';
                    if (role === 'master') cur.soloMapVisible = true;
                    if (window.BarberMobileBridge && window.BarberMobileBridge.saveBarbershopLocation) {
                        await window.BarberMobileBridge.saveBarbershopLocation(role === 'master' ? ('solo_' + id) : String(id), {
                            id: role === 'master' ? ('solo_' + id) : String(id),
                            tenantId: String(id),
                            isSolo: role === 'master',
                            name: name,
                            city: cur.city || 'Бишкек',
                            address: cur.address || 'Точка с карты Super Admin',
                            phone: cur.phone || '',
                            lat: customLat,
                            lon: customLon,
                            rating: 5.0,
                            reviews: 15
                        });
                    }
                }
                localStorage.setItem(sKey, JSON.stringify(cur));
                if (window.appDB && window.appDB.seedTenantSettings) {
                    await window.appDB.seedTenantSettings(String(id), cur);
                }
            } catch (e) {}

            saBindTargetTenantId = null;
            renderStats();
            renderTenants();
            if (typeof window.renderSABarberList === 'function') window.renderSABarberList();
            if (typeof window.renderSAMarkers === 'function') window.renderSAMarkers(false);
            
            const ownerEmailClearEl = document.getElementById('t_owner_email');
            if (ownerEmailClearEl) ownerEmailClearEl.value = '';
            const ownerPassClearEl = document.getElementById('t_owner_password');
            if (ownerPassClearEl) ownerPassClearEl.value = '';
            document.getElementById('t_email').value = '';
            document.getElementById('t_pin').value = '';
            document.getElementById('t_id').value = '';
            document.getElementById('t_name').value = '';
            
            closeModal('add');

            if (provResult) {
                const baseUrl = window.location.origin + window.location.pathname.replace('super_admin.html', '') + 'app?partner=1';
                if (provResult.created) {
                    const msg = `✂️ BarberMap — Доступ открыт!\n🏢 ${name} (ID: ${id})\n\n📧 Email: ${ownerEmail}\n🔑 Пароль: ${ownerPassword}\n🌐 Вход: ${baseUrl}\n\nМожно войти по Email и паролю или кнопкой «Войти через Google».`;
                    try { await navigator.clipboard.writeText(msg); } catch (_) {}
                    alert('✅ Аккаунт создан в Firebase Auth!\n\nEmail: ' + ownerEmail + '\nПароль: ' + ownerPassword + '\n\nДанные скопированы в буфер обмена — можно сразу входить по Email и паролю или через Google.');
                } else if (provResult.alreadyExists) {
                    if (confirm('ℹ️ Почта ' + ownerEmail + ' привязана к кабинету, но у неё УЖЕ был свой пароль/Google в Firebase.\n\nКлиент может сразу войти кнопкой «Войти через Google».\nОтправить ему письмо для смены пароля на ' + ownerEmail + '?')) {
                        try {
                            await window.appDB.sendResetPassword(ownerEmail);
                            alert('✉️ Письмо отправлено на ' + ownerEmail);
                        } catch (resetErr) {
                            alert((resetErr && resetErr.message) || 'Не удалось отправить письмо для сброса пароля.');
                        }
                    }
                }
            }
        }

        async function deleteTenant(id) {
            if(!confirm(`Закрыть доступ для цифрового ID ${id}? Владелец/мастер больше не сможет войти в кабинет.`)) return;
            tenants = tenants.filter(t => String(t.id) !== String(id));
            window.tenants = tenants;
            if(window.appDB) await window.appDB.saveGlobalTenants(tenants);
            renderStats();
            renderTenants();
            if (typeof window.renderSABarberList === 'function') window.renderSABarberList();
            if (typeof window.renderSAMarkers === 'function') window.renderSAMarkers(false);
        }

        function copyCredentialsForClient(id) {
            const t = tenants.find(x => String(x.id) === String(id));
            if (!t) return;
            if (!t.ownerEmail || !String(t.ownerEmail).includes('@')) {
                alert('Сначала привяжите Email (Gmail) клиента через кнопку «Карта / Email»!');
                openBindTenantToMapModal(id);
                return;
            }
            const roleTitle = t.role === 'master' ? 'Личный кабинет Мастера (Соло)' : 'Админ-панель Владельца Барбершопа';
            const name = t.shopName || t.name || `Кабинет #${t.id}`;
            const baseUrl = window.location.origin + window.location.pathname.replace('super_admin.html', '') + 'app?partner=1';
            const passLine = _lastProvisionedPasswords[String(t.id)]
                ? `\n🔑 Пароль: ${_lastProvisionedPasswords[String(t.id)]}`
                : '\n🔑 Вход: кнопка «Войти через Google» (или ваш пароль от аккаунта)';
            const text = `✂️ BarberMap — Доступ открыт!\n🏢 ${name} (${roleTitle}, ID: ${t.id})\n\n📧 Email: ${t.ownerEmail}${passLine}\n🌐 Вход в кабинет: ${baseUrl}`;
            navigator.clipboard.writeText(text).then(() => {
                alert(`✅ Инструкция входа для «${name}» скопирована!\n\nEmail: ${t.ownerEmail}\nОтправьте клиенту в WhatsApp или Instagram.`);
            });
        }

        async function quickUnbindTenantEmail(id) {
            const target = tenants.find(t => String(t.id) === String(id));
            if (!target) return;
            const label = target.shopName || target.name || `ID ${target.id}`;
            if (!confirm(`Отвязать Email «${target.ownerEmail || ''}» от кабинета «${label}» (ID ${target.id})?\n\nСам кабинет, записи и PIN клиента сохранятся.`)) {
                return;
            }
            try {
                await window.appDB.unbindEmailFromTenant(id);
                tenants = await window.appDB.getGlobalTenants();
                renderTenants();
            } catch (e) {
                alert((e && e.message) || 'Не удалось отвязать Email от кабинета.');
            }
        }

        function loginAsTenantFromSA(id, name, role) {
            if (window.BarberAuthCore && window.BarberAuthCore.startSaImpersonation) {
                window.BarberAuthCore.startSaImpersonation(id, role);
            }
            if (role === 'master') {
                window.open(`barber.html?id=${encodeURIComponent(id)}&sa_view=1`, '_blank');
            } else {
                window.open(`admin.html?id=${encodeURIComponent(id)}&sa_view=1`, '_blank');
            }
        }

        async function saveAIKey() {
            const aiInput = document.getElementById('ai-key');
            const key = aiInput ? aiInput.value.trim() : '';
            localStorage.removeItem('openrouter_api_key');
            localStorage.removeItem('chatbot_api_key');

            if (key && window.appDB && window.appDB.getIdToken) {
                try {
                    const tok = await window.appDB.getIdToken();
                    await fetch('/api/ai/global-key', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok },
                        body: JSON.stringify({ action: 'save', aiKey: key })
                    });
                    if (aiInput) {
                        aiInput.value = '';
                        aiInput.placeholder = 'Ключ сохранён на сервере (введите новый для замены)';
                    }
                } catch (_) {}
            }

            if (window.appDB) {
                let gSet = await window.appDB.getGlobalSettings();
                if (gSet && Object.prototype.hasOwnProperty.call(gSet, 'aiKey')) delete gSet.aiKey;
                const adminPhone = document.getElementById('sa-admin-phone') ? document.getElementById('sa-admin-phone').value.trim() : '';
                if (adminPhone) gSet.superAdminPhone = adminPhone;
                await window.appDB.saveGlobalSettings(gSet);
            }

            closeModal('ai');

            const btn = document.querySelector('#modal-ai .btn-submit');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i data-lucide="check" style="width:18px; vertical-align:middle;"></i> Saqlandi!';
            btn.style.background = 'var(--accent-green)';
            lucide.createIcons();
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '#a855f7';
            }, 2000);
        }

        // ═══ ACCESS REQUESTS ("Попросить доступ / Регистрация у Админа") ═══
        let accessRequests = [];
        let _saRequestsUnsub = null;

        async function loadAndRenderAccessRequests() {
            let loaded = [];
            try {
                loaded = window.appDB && window.appDB.getAccessRequests
                    ? await window.appDB.getAccessRequests()
                    : JSON.parse(localStorage.getItem('global_access_requests') || '[]');
            } catch (e) {
                loaded = [];
            }
            renderAccessRequestsList(loaded);
        }

        function renderAccessRequestsList(listInput) {
            accessRequests = Array.isArray(listInput) ? listInput : [];
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');

            const pendingCount = accessRequests.filter(r => !r.status || r.status === 'pending').length;
            const badge = document.getElementById('sa-req-badge');
            const banner = document.getElementById('sa-pending-requests-banner');
            const bannerTitle = document.getElementById('sa-pending-banner-title');

            if (badge) {
                badge.textContent = pendingCount;
                badge.style.display = pendingCount > 0 ? 'inline-block' : 'none';
            }
            if (banner) {
                banner.style.display = pendingCount > 0 ? 'flex' : 'none';
                if (bannerTitle) {
                    bannerTitle.textContent = `🔔 Новые заявки на регистрацию и одобрение (${pendingCount})!`;
                }
            }

            const tbody = document.getElementById('access-requests-list');
            if (!tbody) return;

            if (accessRequests.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:50px 20px; color:var(--text-muted);">
                    Пока нет новых заявок на доступ.<br>
                    <span style="font-size:0.85rem;">Когда владелец салона или мастер регистрируется и запрашивает одобрение, заявка сразу появляется здесь.</span>
                </td></tr>`;
                return;
            }

            tbody.innerHTML = accessRequests.map(r => {
                const isMaster = r.role === 'master';
                const isPending = !r.status || r.status === 'pending';
                const roleBadge = isMaster
                    ? `<span class="badge-status" style="background:#f0f4f9; color:#0c192c; border:1px solid #d5e2f0;">✂️ Мастер</span>`
                    : `<span class="badge-status on" style="background:#fbf0f2; color:#7a1c2d; border:1px solid #f0cdd3;">💈 Салон</span>`;

                let statusHtml = `<span style="background:#fff4e6; color:#b86b14; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:800;">⏳ Ждёт вашего решения</span>`;
                if (r.status === 'approved') {
                    statusHtml = `<div style="font-weight:800; color:#00873d; font-size:0.85rem;">✅ Одобрено<br><span style="font-family:monospace; color:#0c192c;">ID: ${esc(r.issuedId)} • PIN: ${esc(r.issuedPin)}</span></div>`;
                } else if (r.status === 'rejected') {
                    statusHtml = `<span style="background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:800;">❌ Отклонено</span>`;
                }

                let cleanPhone = (r.phone || '').replace(/\D/g, '');
                if (cleanPhone.startsWith('0') && cleanPhone.length === 10) cleanPhone = '996' + cleanPhone.slice(1);
                else if (cleanPhone.startsWith('87') && cleanPhone.length === 11) cleanPhone = '7' + cleanPhone.slice(1);
                else if (cleanPhone.length === 9) cleanPhone = '996' + cleanPhone;
                const baseUrl = window.location.origin + window.location.pathname.replace('super_admin.html', '') + 'app.html';
                const waMsg = encodeURIComponent(
                    `✂️ BarberMap KG — Ваш доступ одобрен!\n🏢 ${r.name || ''}\n` +
                    (r.email ? `\n📧 Вход по Email: ${r.email}\n` : '') +
                    `\n🔢 Цифровой ID: ${r.issuedId || ''}\n🔑 PIN: ${r.issuedPin || ''}\n🌐 Вход в кабинет: ${baseUrl}`
                );

                const instaHandleClean = (r.shopInsta || '').replace(/^@/, '');
                const instaHtml = instaHandleClean
                    ? `<div style="margin-top:3px;"><a href="https://instagram.com/${encodeURIComponent(instaHandleClean)}" target="_blank" rel="noopener" style="font-size:0.78rem; color:#bc1888; font-weight:700; text-decoration:none;">📸 @${esc(instaHandleClean)}</a></div>`
                    : '';

                const emailHtml = r.email
                    ? `<div style="font-weight:800; color:#065f46; font-size:0.82rem; margin-bottom:2px;">📧 ${esc(r.email)} ${r.authUid ? '<span style="font-size:0.72rem;background:#d1fae5;padding:1px 6px;border-radius:999px;">Аккаунт ✓</span>' : ''}</div>`
                    : '';

                return `<tr>
                    <td>
                        <div style="font-weight:800; color:#0c192c;">${esc(r.name || '—')}</div>
                        ${instaHtml}
                    </td>
                    <td>${roleBadge}</td>
                    <td>${emailHtml}<div style="font-weight:700; font-size:0.84rem;">${esc(r.phone || '—')}</div></td>
                    <td style="color:var(--text-muted); font-size:0.84rem;">${esc(r.address || 'Бишкек')}${r.catalogId ? ' <span style="color:#00873d;font-weight:700;">(📍 С карты)</span>' : ''}</td>
                    <td style="color:var(--text-muted); font-size:0.82rem;">${esc(r.createdAt || '—')}</td>
                    <td>${statusHtml}</td>
                    <td style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                        ${isPending
                            ? `<button class="btn-link" style="background:#00873d; color:#fff;" onclick="approveAccessRequest('${esc(r.reqId)}')">✅ Одобрить</button>
                               <button class="btn-block" style="background:#fef2f2; color:#b91c1c; border-color:#fecaca;" onclick="rejectAccessRequest('${esc(r.reqId)}')">❌ Отклонить</button>`
                            : `
                                <button class="btn-link" onclick="copyCredentialsForClient('${esc(r.issuedId)}', '${esc(r.issuedPin)}', '${esc((r.name || '').replace(/'/g, ''))}', '${isMaster ? 'master' : 'owner'}')" style="background:#f0f4f9; color:#0c192c; border:1px solid #d5e2f0;">📋 Скопировать</button>
                                <a class="btn-link" href="https://www.instagram.com/tu1anow/" target="_blank" rel="noopener" style="background:linear-gradient(45deg, #f09433, #dc2743, #bc1888); color:#fff; text-decoration:none;">📸 Direct @tu1anow</a>
                                ${cleanPhone ? `<a class="btn-link" href="https://wa.me/${cleanPhone}?text=${waMsg}" target="_blank" rel="noopener" style="background:#00873d; color:#fff; text-decoration:none;">💬 WhatsApp</a>` : ''}
                              `
                        }
                        <button class="btn-block" onclick="deleteAccessRequest('${esc(r.reqId)}')" title="Удалить заявку">🗑</button>
                    </td>
                </tr>`;
            }).join('');
            lucide.createIcons();
        }

        async function approveAccessRequest(reqId) {
            const req = accessRequests.find(r => String(r.reqId) === String(reqId));
            if (!req || req.status === 'approved') return;

            const isMaster = req.role === 'master';
            const reqEmail = req.email
                ? (window.appDB ? window.appDB.normalizeEmail(req.email) : String(req.email).trim().toLowerCase())
                : '';
            const reqUid = String(req.authUid || '').trim();

            // Reuse existing tenant if this same authUid or email+role was already bound before
            let targetTenant = tenants.find(t =>
                ((t.role || 'owner') === (isMaster ? 'master' : 'owner')) &&
                ((reqUid && String(t.ownerUid || '').trim() === reqUid) ||
                 (reqEmail && (window.appDB ? window.appDB.normalizeEmail(t.ownerEmail) : String(t.ownerEmail || '').toLowerCase()) === reqEmail))
            );

            let nextId, generatedPin;
            if (targetTenant) {
                nextId = targetTenant.id;
                generatedPin = targetTenant.pin || String(Math.floor(1000 + Math.random() * 9000));
                if (reqEmail) targetTenant.ownerEmail = reqEmail;
                if (reqUid) targetTenant.ownerUid = reqUid;
                if (req.catalogId && !targetTenant.catalogId) targetTenant.catalogId = req.catalogId;
            } else {
                const prefixStart = isMaster ? 2001 : 1001;
                nextId = prefixStart;
                const existingIds = new Set(tenants.map(t => String(t.id)));
                while (existingIds.has(String(nextId))) {
                    nextId++;
                }
                generatedPin = String(Math.floor(1000 + Math.random() * 9000));

                targetTenant = {
                    id: String(nextId),
                    pin: generatedPin,
                    role: isMaster ? 'master' : 'owner',
                    shopName: req.name,
                    ownerEmail: reqEmail,
                    ownerUid: reqUid,
                    email: reqEmail || req.phone || '—',
                    phone: req.phone || '',
                    catalogId: req.catalogId || '',
                    createdAt: new Date().toLocaleDateString('ru-RU')
                };
                tenants.push(targetTenant);
            }

            window.tenants = tenants;
            if (window.appDB) await window.appDB.saveGlobalTenants(tenants);

            const sKey = String(nextId) + '_barber_settings';
            try {
                const cur = JSON.parse(localStorage.getItem(sKey) || '{}');
                cur.shopName = req.name;
                cur.phone = req.phone || cur.phone || '';
                if (isMaster) {
                    cur.soloMode = true;
                    cur.soloMasterName = req.name;
                    cur.soloPin = generatedPin;
                } else if (req.catalogId && Array.isArray(window.BARBERSHOPS_DATA)) {
                    const catShop = window.BARBERSHOPS_DATA.find(b => String(b.id) === String(req.catalogId));
                    if (catShop) {
                        cur.city = catShop.city || 'Бишкек';
                        cur.address = catShop.address || '';
                        cur.lat = catShop.lat;
                        cur.lon = catShop.lon;
                    }
                }
                localStorage.setItem(sKey, JSON.stringify(cur));
                if (window.appDB && window.appDB.seedTenantSettings) {
                    await window.appDB.seedTenantSettings(String(nextId), cur);
                }
            } catch (e) {}

            req.status = 'approved';
            req.approvedAt = new Date().toISOString();
            req.issuedId = String(nextId);
            req.issuedPin = generatedPin;

            if (window.appDB && window.appDB.saveAccessRequests) {
                await window.appDB.saveAccessRequests(accessRequests);
            } else {
                localStorage.setItem('global_access_requests', JSON.stringify(accessRequests));
            }

            renderStats();
            renderTenants();
            renderAccessRequestsList(accessRequests);

            copyCredentialsForClient(String(nextId), generatedPin, req.name, isMaster ? 'master' : 'owner');
        }

        async function rejectAccessRequest(reqId) {
            const req = accessRequests.find(r => String(r.reqId) === String(reqId));
            if (!req) return;
            if (!confirm(`Отклонить заявку от «${req.name || req.email || req.phone}»?`)) return;
            req.status = 'rejected';
            req.rejectedAt = new Date().toISOString();
            if (window.appDB && window.appDB.saveAccessRequests) {
                await window.appDB.saveAccessRequests(accessRequests);
            } else {
                localStorage.setItem('global_access_requests', JSON.stringify(accessRequests));
            }
            renderAccessRequestsList(accessRequests);
        }

        async function deleteAccessRequest(reqId) {
            accessRequests = accessRequests.filter(r => String(r.reqId) !== String(reqId));
            if (window.appDB && window.appDB.saveAccessRequests) {
                await window.appDB.saveAccessRequests(accessRequests);
            } else {
                localStorage.setItem('global_access_requests', JSON.stringify(accessRequests));
            }
            renderAccessRequestsList(accessRequests);
        }

        // ═══ TENANT SETTINGS ═══
        let activeTenantId = null;

        async function openTenantSettings(tenantId) {
            activeTenantId = String(tenantId);
            const tenant = tenants.find(t => String(t.id) === String(tenantId));
            document.getElementById('settings-tenant-label').textContent = `Salon: ${tenant ? tenant.shopName : tenantId} (${tenantId})`;
            document.getElementById('settings-save-status').textContent = 'Yuklanmoqda...';

            // Clear fields
            document.getElementById('ts_tg_token').value = '';
            document.getElementById('ts_tg_botname').value = '';
            document.getElementById('ts_sms_email').value = '';
            document.getElementById('ts_sms_pass').value = '';
            document.getElementById('ts_sms_tpl').value = '';

            openModal('settings');

            // Load existing settings from Firebase
            try {
                if (window.appDB && window.appDB.useFirebase && window.appDB.fs) {
                    const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                    const ref = doc(window.appDB.fs, `tenants/${tenantId}/data/barber_settings`);
                    const snap = await getDoc(ref);
                    if (snap.exists()) {
                        const s = snap.data().items || {};
                        document.getElementById('ts_tg_token').value = '';
                        document.getElementById('ts_tg_token').placeholder = (s.telegram_connected || s.telegram_chat_id) ? 'Сохранено на сервере' : 'Токен бота';
                        document.getElementById('ts_tg_botname').value = s.telegram_bot_name || '';
                        document.getElementById('ts_sms_email').value = s.sms_eskiz_email || '';
                        document.getElementById('ts_sms_pass').value = '';
                        document.getElementById('ts_sms_pass').placeholder = s.sms_eskiz_configured ? '•••••••• (на сервере)' : 'Пароль Eskiz';
                        document.getElementById('ts_sms_tpl').value = s.sms_template || '';
                    }
                    document.getElementById('settings-save-status').textContent = '';
                } else {
                    document.getElementById('settings-save-status').textContent = '⚠️ Firebase ulanmagan.';
                }
            } catch(e) {
                document.getElementById('settings-save-status').textContent = '⚠️ Yuklab bo\'lmadi: ' + e.message;
            }
        }

        async function saveTenantSettings() {
            if (!activeTenantId) return;
            const statusEl = document.getElementById('settings-save-status');
            statusEl.textContent = 'Saqlanmoqda...';

            const tgToken = document.getElementById('ts_tg_token').value.trim();
            const tgBotName = document.getElementById('ts_tg_botname').value.trim().replace('@', '');
            const smsEmail = document.getElementById('ts_sms_email').value.trim();
            const smsPass = document.getElementById('ts_sms_pass').value;
            const smsTpl = document.getElementById('ts_sms_tpl').value.trim();

            try {
                if (!window.appDB || !window.appDB.useFirebase || !window.appDB.fs) {
                    statusEl.textContent = '❌ Firebase ulanmagan.';
                    return;
                }
                const { doc, getDoc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
                const ref = doc(window.appDB.fs, `tenants/${activeTenantId}/data/barber_settings`);

                // Merge with existing settings to avoid overwriting other fields
                const snap = await getDoc(ref);
                const existing = snap.exists() ? (snap.data().items || {}) : {};

                const updated = {
                    ...existing,
                    telegram_bot_name: tgBotName,
                    sms_eskiz_email: smsEmail,
                    sms_template: smsTpl
                };
                delete updated.telegram_bot_token;
                delete updated.sms_eskiz_password;

                if (tgToken || smsEmail || smsPass) {
                    const tok = window.appDB.getIdToken ? await window.appDB.getIdToken() : '';
                    if (tok) {
                        const secPayload = { tenantId: String(activeTenantId) };
                        if (tgToken) secPayload.telegramBotToken = tgToken;
                        if (tgBotName) secPayload.telegramBotName = tgBotName;
                        if (smsEmail) secPayload.eskizEmail = smsEmail;
                        if (smsPass) secPayload.eskizPassword = smsPass;
                        const sRes = await fetch('/api/secrets/save', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok },
                            body: JSON.stringify(secPayload)
                        });
                        const sData = await sRes.json().catch(() => null);
                        if (sData && sData.ok && sData.status) {
                            updated.telegram_connected = Boolean(sData.status.telegramConnected);
                            if (sData.status.telegramChatId) updated.telegram_chat_id = sData.status.telegramChatId;
                            updated.sms_eskiz_configured = Boolean(sData.status.eskizConfigured);
                        }
                    }
                    document.getElementById('ts_tg_token').value = '';
                    document.getElementById('ts_sms_pass').value = '';
                }

                await setDoc(ref, { items: updated });
                statusEl.textContent = '✅ Saqlandi!';
                setTimeout(() => { statusEl.textContent = ''; }, 2000);
            } catch(e) {
                statusEl.textContent = '❌ Xato: ' + e.message;
            }
        }

        // ═══ SITE VIEWS & ANALYTICS DASHBOARD ═══
        let _saViewsUnsub = null;

        const SA_PAGE_LABELS = {
            app: '🏠 Главная / Вход (app.html)',
            map: '🗺 Карта барбершопов',
            booking: '📅 Запись в салон / к мастеру',
            ai_style: '✂️ AI Подбор стрижки',
            admin: '🏢 Кабинет салона (admin)',
            barber: '💈 Кабинет мастера (barber)'
        };

        const SA_SOURCE_LABELS = {
            instagram: '📸 Instagram',
            telegram: '✈️ Telegram',
            whatsapp: '💬 WhatsApp',
            google: '🔍 Google Поиск',
            yandex: '🔎 Яндекс',
            tiktok: '🎵 TikTok',
            facebook: '📘 Facebook',
            internal: '🔁 Переход внутри сайта',
            referral: '🔗 Внешняя ссылка',
            direct: '🌐 Прямой заход'
        };

        const SA_DEVICE_LABELS = {
            iPhone: '📱 iPhone',
            iPad: '📱 iPad',
            Android: '🤖 Android',
            Desktop: '💻 ПК / Ноутбук'
        };

        function updateIgnoreBrowserBtnUI() {
            const btn = document.getElementById('sa-ignore-browser-btn');
            if (!btn) return;
            const ignored = window.appDB && window.appDB.isAnalyticsIgnoredLocal && window.appDB.isAnalyticsIgnoredLocal();
            if (ignored) {
                btn.style.background = '#fef2f2';
                btn.style.borderColor = '#fecaca';
                btn.style.color = '#b91c1c';
                btn.innerHTML = `<i data-lucide="eye-off" style="width:16px;"></i> Этот браузер исключён (вкл. обратно)`;
            } else {
                btn.style.background = '';
                btn.style.borderColor = '';
                btn.style.color = '';
                btn.innerHTML = `<i data-lucide="eye-off" style="width:16px;"></i> Не считать этот браузер`;
            }
            if (window.lucide) lucide.createIcons();
        }

        function toggleIgnoreBrowserAnalytics() {
            if (!window.appDB || !window.appDB.setAnalyticsIgnoredLocal) return;
            const next = !window.appDB.isAnalyticsIgnoredLocal();
            window.appDB.setAnalyticsIgnoredLocal(next);
            updateIgnoreBrowserBtnUI();
        }

        async function refreshSiteViews() {
            if (!window.appDB || !window.appDB.getSiteViewsStats) return;
            try {
                const data = await window.appDB.getSiteViewsStats();
                renderSiteViewsStats(data);
            } catch (e) {
                console.warn('refreshSiteViews error:', e);
            }
        }
        window.refreshSiteViews = refreshSiteViews;
        window.toggleIgnoreBrowserAnalytics = toggleIgnoreBrowserAnalytics;

        function resolveAnalyticsTenantLabel(tenantId) {
            if (!tenantId) return '—';
            const clean = String(tenantId).trim();
            const foundT = (window.tenants || []).find(t => String(t.id) === clean || String(t.catalogId || '') === clean);
            if (foundT && foundT.shopName) return `${foundT.shopName} (#${clean})`;
            if (Array.isArray(window.BARBERSHOPS_DATA)) {
                const cat = window.BARBERSHOPS_DATA.find(b => String(b.id) === clean);
                if (cat && cat.name) return `${cat.name} (${clean})`;
            }
            return `ID ${clean}`;
        }

        function renderBarRows(containerId, entries, emptyText) {
            const el = document.getElementById(containerId);
            if (!el) return;
            if (!Array.isArray(entries) || entries.length === 0) {
                const escEmpty = window.escapeHTML ? window.escapeHTML(String(emptyText || 'Пока нет данных')) : String(emptyText || 'Пока нет данных');
                el.innerHTML = `<div class="sa-an-sub">${escEmpty}</div>`;
                return;
            }
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            const maxVal = Math.max(1, ...entries.map(x => Number(x.value) || 0));
            el.innerHTML = entries.map(item => {
                const val = Number(item.value) || 0;
                const pct = Math.max(3, Math.round((val / maxVal) * 100));
                const subHtml = item.sub ? ` <span class="sa-an-sub">(${esc(item.sub)})</span>` : '';
                return `
                    <div class="sa-bar-row">
                        <div class="sa-bar-label" title="${esc(item.label)}">${esc(item.label)}</div>
                        <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${pct}%"></div></div>
                        <div class="sa-bar-val">${val}${subHtml}</div>
                    </div>
                `;
            }).join('');
        }

        function formatKgTimeLabel(isoStr) {
            if (!isoStr) return '—';
            const ts = Date.parse(isoStr);
            if (isNaN(ts)) return '—';
            const kg = new Date(ts + 6 * 3600 * 1000);
            const dd = String(kg.getUTCDate()).padStart(2, '0');
            const mm = String(kg.getUTCMonth() + 1).padStart(2, '0');
            const hh = String(kg.getUTCHours()).padStart(2, '0');
            const min = String(kg.getUTCMinutes()).padStart(2, '0');
            return `${dd}.${mm} ${hh}:${min}`;
        }

        function renderSiteViewsStats(data) {
            const summary = (data && data.summary) ? data.summary : {};
            const recent = (data && Array.isArray(data.recent)) ? data.recent : [];
            const daysMap = (summary.days && typeof summary.days === 'object') ? summary.days : {};
            const pagesMap = (summary.pages && typeof summary.pages === 'object') ? summary.pages : {};
            const sourcesMap = (summary.sources && typeof summary.sources === 'object') ? summary.sources : {};
            const devicesMap = (summary.devices && typeof summary.devices === 'object') ? summary.devices : {};
            const tenantsMap = (summary.tenants && typeof summary.tenants === 'object') ? summary.tenants : {};

            const getDayKeyOffset = (offsetDays) => {
                const d = new Date(Date.now() - offsetDays * 86400 * 1000);
                return (window.appDB && window.appDB._getKgDateKey)
                    ? window.appDB._getKgDateKey(d)
                    : new Date(d.getTime() + 6 * 3600 * 1000).toISOString().slice(0, 10);
            };

            const todayKey = getDayKeyOffset(0);
            const todayRow = daysMap[todayKey] || {};
            const pvToday = Number(todayRow.views) || 0;
            const uvToday = Number(todayRow.uniques) || 0;
            const pvTotal = Number(summary.totalViews) || 0;
            const uvTotal = Number(summary.totalUniqueVisitors) || 0;

            let pv7d = 0;
            for (let i = 0; i < 7; i++) {
                pv7d += Number((daysMap[getDayKeyOffset(i)] || {}).views) || 0;
            }
            let pv30d = 0;
            for (let i = 0; i < 30; i++) {
                pv30d += Number((daysMap[getDayKeyOffset(i)] || {}).views) || 0;
            }

            const setText = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.textContent = String(val);
            };

            setText('st-views-today', pvToday);
            setText('st-views-total', pvTotal);
            setText('sa-views-badge', pvToday);
            setText('sa-pv-today', pvToday);
            setText('sa-uv-today', uvToday);
            setText('sa-pv-7d', pv7d);
            setText('sa-pv-30d', pv30d);
            setText('sa-pv-total', pvTotal);
            setText('sa-uv-total', uvTotal);

            // Last 14 days breakdown
            const dayEntries = [];
            for (let i = 0; i < 14; i++) {
                const k = getDayKeyOffset(i);
                const row = daysMap[k] || {};
                const v = Number(row.views) || 0;
                const u = Number(row.uniques) || 0;
                const label = i === 0 ? `Сегодня (${k.slice(5)})` : (i === 1 ? `Вчера (${k.slice(5)})` : k.slice(5).split('-').reverse().join('.'));
                dayEntries.push({
                    label,
                    value: v,
                    sub: `${u} уник.`
                });
            }
            renderBarRows('sa-an-days', dayEntries, 'Пока нет данных по дням');

            // Pages breakdown
            const pageEntries = Object.entries(pagesMap)
                .map(([k, v]) => ({ label: SA_PAGE_LABELS[k] || k, value: Number(v) || 0 }))
                .filter(x => x.value > 0)
                .sort((a, b) => b.value - a.value);
            renderBarRows('sa-an-pages', pageEntries, 'Просмотры страниц появятся после первых визитов');

            // Sources breakdown
            const sourceEntries = Object.entries(sourcesMap)
                .map(([k, v]) => ({ label: SA_SOURCE_LABELS[k] || k, value: Number(v) || 0 }))
                .filter(x => x.value > 0)
                .sort((a, b) => b.value - a.value);
            renderBarRows('sa-an-sources', sourceEntries, 'Источники появятся после переходов');

            // Devices breakdown
            const deviceEntries = Object.entries(devicesMap)
                .map(([k, v]) => ({ label: SA_DEVICE_LABELS[k] || k, value: Number(v) || 0 }))
                .filter(x => x.value > 0)
                .sort((a, b) => b.value - a.value);
            renderBarRows('sa-an-devices', deviceEntries, 'Нет данных об устройствах');

            // Top salons/masters
            const tenantEntries = Object.entries(tenantsMap)
                .map(([k, v]) => ({ label: resolveAnalyticsTenantLabel(k), value: Number(v) || 0 }))
                .filter(x => x.value > 0)
                .sort((a, b) => b.value - a.value)
                .slice(0, 10);
            renderBarRows('sa-an-tenants', tenantEntries, 'Пока нет открытых страниц салонов/мастеров');

            // Recent 25 visits
            const tbody = document.getElementById('sa-an-recent-list');
            if (tbody) {
                const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
                if (recent.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">Ожидаем первые просмотры...</td></tr>`;
                } else {
                    tbody.innerHTML = recent.map(item => {
                        const pageTxt = SA_PAGE_LABELS[item.page] || item.page || '—';
                        const srcTxt = SA_SOURCE_LABELS[item.source] || item.source || '—';
                        const devTxt = SA_DEVICE_LABELS[item.device] || item.device || '—';
                        const salonTxt = item.tenantId ? resolveAnalyticsTenantLabel(item.tenantId) : '—';
                        const userTxt = item.userLabel || 'Гость';
                        const isAuth = userTxt !== 'Гость';
                        const userBadge = isAuth
                            ? `<span class="badge-status on">${esc(userTxt)}</span>`
                            : `<span class="badge-status">${esc(userTxt)}</span>`;
                        return `
                            <tr>
                                <td style="white-space:nowrap; color:var(--text-muted); font-size:0.84rem;">${esc(formatKgTimeLabel(item.ts))}</td>
                                <td style="font-weight:700;">${esc(pageTxt)}</td>
                                <td style="font-size:0.84rem;">${esc(salonTxt)}</td>
                                <td>${userBadge}</td>
                                <td style="font-size:0.84rem;">${esc(srcTxt)}</td>
                                <td style="font-size:0.84rem;">${esc(devTxt)}</td>
                            </tr>
                        `;
                    }).join('');
                }
            }
        }


