/**
 * BarberMap Lazy Country Catalog Loader
 * Loads additional country catalogs on demand so the initial mobile map stays fast.
 */
window.BarberCatalogLoader = (function() {
  const LAZY_COUNTRIES = {
    TJ: {
      code: 'TJ',
      file: 'barbershops_tj.js?v=1',
      varName: 'BARBERSHOPS_TJ_DATA',
      count: 45,
      flag: '🇹🇯',
      countryName: 'Таджикистан',
      utcOffset: 5,
      center: [38.56, 68.79, 7]
    },
    AZ: {
      code: 'AZ',
      file: 'barbershops_az.js?v=1',
      varName: 'BARBERSHOPS_AZ_DATA',
      count: 42,
      flag: '🇦🇿',
      countryName: 'Азербайджан',
      utcOffset: 4,
      center: [40.41, 49.87, 8]
    },
    GE: {
      code: 'GE',
      file: 'barbershops_ge.js?v=1',
      varName: 'BARBERSHOPS_GE_DATA',
      count: 38,
      flag: '🇬🇪',
      countryName: 'Грузия',
      utcOffset: 4,
      center: [41.72, 44.79, 7]
    },
    AM: {
      code: 'AM',
      file: 'barbershops_am.js?v=1',
      varName: 'BARBERSHOPS_AM_DATA',
      count: 37,
      flag: '🇦🇲',
      countryName: 'Армения',
      utcOffset: 4,
      center: [40.18, 44.51, 8]
    },
    RU: {
      code: 'RU',
      file: 'barbershops_ru.js?v=4',
      varName: 'BARBERSHOPS_RU_DATA',
      count: 11500,
      flag: '🇷🇺',
      countryName: 'Россия',
      utcOffset: 3,
      center: [55.75, 49.12, 4]
    },
    BY: {
      code: 'BY',
      file: 'barbershops_by.js?v=1',
      varName: 'BARBERSHOPS_BY_DATA',
      count: 81,
      flag: '🇧🇾',
      countryName: 'Беларусь',
      utcOffset: 3,
      center: [53.9, 27.56, 6]
    },
    TR: {
      code: 'TR',
      file: 'barbershops_tr.js?v=1',
      varName: 'BARBERSHOPS_TR_DATA',
      count: 110,
      flag: '🇹🇷',
      countryName: 'Турция',
      utcOffset: 3,
      center: [39.93, 32.85, 6]
    },
    AE: {
      code: 'AE',
      file: 'barbershops_ae.js?v=1',
      varName: 'BARBERSHOPS_AE_DATA',
      count: 83,
      flag: '🇦🇪',
      countryName: 'ОАЭ',
      utcOffset: 4,
      center: [25.2, 55.27, 8]
    }
  };

  const promises = {};

  function isLoaded(code) {
    const cc = String(code || '').toUpperCase();
    const meta = LAZY_COUNTRIES[cc];
    if (!meta) return true;
    return Array.isArray(window[meta.varName]);
  }

  function loadCountry(code) {
    const cc = String(code || '').toUpperCase();
    const meta = LAZY_COUNTRIES[cc];
    if (!meta) return Promise.resolve(false);
    if (Array.isArray(window[meta.varName])) return Promise.resolve(true);
    if (promises[cc]) return promises[cc];

    promises[cc] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = meta.file;
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => {
        delete promises[cc];
        reject(new Error(`Failed to load ${meta.file}`));
      };
      document.head.appendChild(s);
    });
    return promises[cc];
  }

  function detectCountryFromShopId(shopId) {
    const m = String(shopId || '').trim().toLowerCase().match(/^(tj|az|ge|am|ru|by|tr|ae)-/);
    return m ? m[1].toUpperCase() : null;
  }

  function getTotalLazyCount() {
    return Object.values(LAZY_COUNTRIES).reduce((sum, m) => sum + (m.count || 0), 0);
  }

  return {
    LAZY_COUNTRIES,
    isLoaded,
    loadCountry,
    detectCountryFromShopId,
    getTotalLazyCount
  };
})();
