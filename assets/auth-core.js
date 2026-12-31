/**
 * Unified Partner Auth & Isolated Super Admin Impersonation Core (BarberAuthCore)
 * Single source of truth for Firebase Auth session checks across:
 *   app.html, admin.html, barber.html, super_admin.html
 */
(function () {
    'use strict';

    const SA_IMP_ID_KEY = 'sa_impersonate_tenant_id';
    const SA_IMP_ROLE_KEY = 'sa_impersonate_role';

    const BarberAuthCore = {
        getSaImpersonation() {
            try {
                const tid = String(sessionStorage.getItem(SA_IMP_ID_KEY) || '').trim();
                const role = String(sessionStorage.getItem(SA_IMP_ROLE_KEY) || '').trim();
                if (tid && (role === 'owner' || role === 'master')) {
                    return { tenantId: tid, role };
                }
            } catch (_) {}
            return null;
        },

        startSaImpersonation(tenantId, role) {
            const cleanId = String(tenantId || '').trim();
            const cleanRole = role === 'master' ? 'master' : 'owner';
            if (!cleanId) return null;
            try {
                sessionStorage.setItem(SA_IMP_ID_KEY, cleanId);
                sessionStorage.setItem(SA_IMP_ROLE_KEY, cleanRole);
            } catch (_) {}
            return { tenantId: cleanId, role: cleanRole };
        },

        isSaImpersonating(tenantId, role) {
            const imp = this.getSaImpersonation();
            if (!imp) return false;
            if (tenantId && imp.tenantId !== String(tenantId)) return false;
            if (role && imp.role !== String(role)) return false;
            return true;
        },

        clearSaImpersonation() {
            try {
                sessionStorage.removeItem(SA_IMP_ID_KEY);
                sessionStorage.removeItem(SA_IMP_ROLE_KEY);
            } catch (_) {}
        },

        isSuperAdminUser(user) {
            if (!user || !user.email) return false;
            return Boolean(
                window.appDB &&
                window.appDB.isSuperAdminEmail &&
                window.appDB.isSuperAdminEmail(user.email)
            );
        },

        isDirectOwner(tenant, user) {
            if (!tenant || !user) return false;
            if (window.appDB && window.appDB.isDirectTenantOwner) {
                return window.appDB.isDirectTenantOwner(tenant, user);
            }
            const uUid = String(user.uid || '').trim();
            const uEmail = String(user.email || '').trim().toLowerCase();
            const tUid = String(tenant.ownerUid || '').trim();
            const tEmail = String(tenant.ownerEmail || '').trim().toLowerCase();
            if (tUid && uUid && tUid === uUid) return true;
            if (tEmail && uEmail && tEmail.includes('@') && tEmail === uEmail) return true;
            return false;
        },

        resolveOwnedTenants(user, tenantsList, role) {
            if (!user || !Array.isArray(tenantsList)) return [];
            const roleNorm = role ? String(role).trim() : '';
            return tenantsList.filter(t => {
                if (roleNorm && (t.role || 'owner') !== roleNorm) return false;
                return this.isDirectOwner(t, user);
            });
        },

        resolveOwnedTenant(user, tenantsList, role, preferredTenantId) {
            const list = this.resolveOwnedTenants(user, tenantsList, role);
            if (!list.length) return null;
            if (preferredTenantId) {
                const exact = list.find(t => String(t.id) === String(preferredTenantId));
                if (exact) return exact;
            }
            return list[0];
        },

        async getAuthUser(timeoutMs = 2200) {
            if (!window.appDB || typeof window.appDB.getCurrentAuthUser !== 'function') {
                return null;
            }
            try {
                return await window.appDB.getCurrentAuthUser(timeoutMs);
            } catch (_) {
                return null;
            }
        },

        async savePartnerSession(tenant, user, role) {
            if (!tenant || !tenant.id) return null;
            // Never overwrite persistent device session when Super Admin inspects another owner's cabinet
            if (user && this.isSuperAdminUser(user) && !this.isDirectOwner(tenant, user)) {
                return null;
            }
            const tid = String(tenant.id);
            const r = (role === 'master' || tenant.role === 'master') ? 'master' : 'owner';
            const shopName = tenant.shopName || tenant.name || (r === 'master' ? `Мастер #${tid}` : `Салон #${tid}`);
            const ownerEmail = (user && user.email) || tenant.ownerEmail || '';
            const ownerUid = (user && user.uid) || tenant.ownerUid || '';

            try {
                localStorage.setItem('tenant_id', tid);
                if (ownerEmail) localStorage.setItem('last_partner_email', ownerEmail);
            } catch (_) {}

            if (window.BarberMobileBridge && window.BarberMobileBridge.saveSession) {
                return window.BarberMobileBridge.saveSession({
                    role: r,
                    tenantId: tid,
                    masterId: r === 'master' ? tid : undefined,
                    masterName: r === 'master' ? shopName : undefined,
                    shopName,
                    ownerEmail,
                    ownerUid
                });
            }
            return { role: r, tenantId: tid, shopName, ownerEmail, ownerUid };
        },

        async verifyCabinetAccess(opts) {
            const cfg = opts || {};
            const role = cfg.role === 'master' ? 'master' : 'owner';
            const roleMatch = (t) => (t.role || 'owner') === role;
            const user = await this.getAuthUser(cfg.timeoutMs || 2200);
            const tenants = Array.isArray(cfg.tenants) ? cfg.tenants : [];
            const requestedId = String(cfg.tenantId || '').trim();

            let tenant = requestedId
                ? (tenants.find(t => String(t.id) === requestedId && roleMatch(t)) || null)
                : null;

            // If no matching requestedId, try resolving user's own cabinet
            if (!tenant && user) {
                tenant = this.resolveOwnedTenant(user, tenants, role, requestedId);
            }

            if (!tenant || !user) {
                return {
                    allowed: false,
                    tenant,
                    user,
                    isSaImpersonation: false,
                    needsEmailBind: Boolean(tenant && (!tenant.ownerEmail || !String(tenant.ownerEmail).includes('@')))
                };
            }

            const directOwner = this.isDirectOwner(tenant, user);
            const isSA = this.isSuperAdminUser(user);
            const saImpersonation = Boolean(isSA && !directOwner);

            if (!directOwner && !isSA) {
                return {
                    allowed: false,
                    tenant,
                    user,
                    isSaImpersonation: false,
                    needsEmailBind: Boolean(!tenant.ownerEmail || !String(tenant.ownerEmail).includes('@'))
                };
            }

            if (saImpersonation) {
                this.startSaImpersonation(tenant.id, role);
            } else {
                this.clearSaImpersonation();
                if (window.appDB && window.appDB.canAutoBackfillOwnerUid && window.appDB.canAutoBackfillOwnerUid(tenant, user) && window.appDB.bindEmailToTenant) {
                    try {
                        tenant = await window.appDB.bindEmailToTenant(tenant.id, user, { onlyIfSameEmail: true });
                    } catch (_) {}
                }
            }

            return {
                allowed: true,
                tenant,
                user,
                isSaImpersonation: saImpersonation,
                needsEmailBind: Boolean(!saImpersonation && (!tenant.ownerEmail || !String(tenant.ownerEmail).includes('@')))
            };
        },

        async logout() {
            this.clearSaImpersonation();
            try {
                sessionStorage.removeItem('adminAuth');
                sessionStorage.removeItem('adminAuthTenantId');
                sessionStorage.removeItem('barberSoloAuth');
                sessionStorage.removeItem('barberSoloAuthTenantId');
            } catch (_) {}
            if (window.BarberMobileBridge && window.BarberMobileBridge.logout) {
                await window.BarberMobileBridge.logout();
            } else if (window.appDB && window.appDB.signOutAuth) {
                await window.appDB.signOutAuth();
            }
        }
    };

    window.BarberAuthCore = BarberAuthCore;
})();
