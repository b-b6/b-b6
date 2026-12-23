/**
 * BarberMap Lazy Country Catalog Loader
 * Loads additional country catalogs on demand so the initial mobile map stays fast.
 */
window.BarberCatalogLoader = (function() {
  const LAZY_COUNTRIES = {
    TJ: {
      code: 'TJ',
      file: 'barbershops_tj.js?v=3',
      varName: 'BARBERSHOPS_TJ_DATA',
      count: 174,
      flag: '🇹🇯',
      countryName: 'Таджикистан',
      utcOffset: 5,
      center: [38.56, 68.79, 7],
      bbox: [36.6, 67.3, 41.1, 75.2]
    },
    AZ: {
      code: 'AZ',
      file: 'barbershops_az.js?v=3',
      varName: 'BARBERSHOPS_AZ_DATA',
      count: 608,
      flag: '🇦🇿',
      countryName: 'Азербайджан',
      utcOffset: 4,
      center: [40.41, 49.87, 8],
      bbox: [38.3, 44.7, 41.9, 50.5]
    },
    GE: {
      code: 'GE',
      file: 'barbershops_ge.js?v=3',
      varName: 'BARBERSHOPS_GE_DATA',
      count: 212,
      flag: '🇬🇪',
      countryName: 'Грузия',
      utcOffset: 4,
      center: [41.72, 44.79, 7],
      bbox: [41.0, 40.0, 43.6, 46.8]
    },
    AM: {
      code: 'AM',
      file: 'barbershops_am.js?v=3',
      varName: 'BARBERSHOPS_AM_DATA',
      count: 186,
      flag: '🇦🇲',
      countryName: 'Армения',
      utcOffset: 4,
      center: [40.18, 44.51, 8],
      bbox: [38.8, 43.4, 41.4, 46.7]
    },
    RU: {
      code: 'RU',
      file: 'barbershops_ru.js?v=4',
      varName: 'BARBERSHOPS_RU_DATA',
      count: 11500,
      flag: '🇷🇺',
      countryName: 'Россия',
      utcOffset: 3,
      center: [55.75, 49.12, 4],
      bbox: [41.1, 19.5, 70.0, 145.0]
    },
    BY: {
      code: 'BY',
      file: 'barbershops_by.js?v=3',
      varName: 'BARBERSHOPS_BY_DATA',
      count: 477,
      flag: '🇧🇾',
      countryName: 'Беларусь',
      utcOffset: 3,
      center: [53.9, 27.56, 6],
      bbox: [51.2, 23.1, 56.2, 32.8]
    },
    TR: {
      code: 'TR',
      file: 'barbershops_tr.js?v=2',
      varName: 'BARBERSHOPS_TR_DATA',
      count: 856,
      flag: '🇹🇷',
      countryName: 'Турция',
      utcOffset: 3,
      center: [39.93, 32.85, 6],
      bbox: [35.8, 25.9, 42.2, 44.9]
    },
    AE: {
      code: 'AE',
      file: 'barbershops_ae.js?v=2',
      varName: 'BARBERSHOPS_AE_DATA',
      count: 184,
      flag: '🇦🇪',
      countryName: 'ОАЭ',
      utcOffset: 4,
      center: [25.2, 55.27, 8],
      bbox: [22.6, 51.5, 26.2, 56.5]
    },
    UA: {
      code: 'UA',
      file: 'barbershops_ua.js?v=1',
      varName: 'BARBERSHOPS_UA_DATA',
      count: 281,
      flag: '🇺🇦',
      countryName: 'Украина',
      utcOffset: 2,
      center: [50.45, 30.52, 6],
      bbox: [44.3, 22.1, 52.4, 40.3]
    },
    MD: {
      code: 'MD',
      file: 'barbershops_md.js?v=1',
      varName: 'BARBERSHOPS_MD_DATA',
      count: 29,
      flag: '🇲🇩',
      countryName: 'Молдова',
      utcOffset: 2,
      center: [47.01, 28.86, 7],
      bbox: [45.4, 26.6, 48.5, 30.2]
    },
    PL: {
      code: 'PL',
      file: 'barbershops_pl.js?v=1',
      varName: 'BARBERSHOPS_PL_DATA',
      count: 1208,
      flag: '🇵🇱',
      countryName: 'Польша',
      utcOffset: 1,
      center: [52.23, 19.14, 6],
      bbox: [49.0, 14.1, 54.9, 24.2]
    },
    DE: {
      code: 'DE',
      file: 'barbershops_de.js?v=1',
      varName: 'BARBERSHOPS_DE_DATA',
      count: 1159,
      flag: '🇩🇪',
      countryName: 'Германия',
      utcOffset: 1,
      center: [51.16, 10.45, 6],
      bbox: [47.2, 5.8, 55.1, 15.1]
    },
    SA: {
      code: 'SA',
      file: 'barbershops_sa.js?v=1',
      varName: 'BARBERSHOPS_SA_DATA',
      count: 45,
      flag: '🇸🇦',
      countryName: 'Саудовская Аравия',
      utcOffset: 3,
      center: [24.71, 46.68, 5],
      bbox: [16.3, 34.5, 32.2, 55.7]
    },
    KR: {
      code: 'KR',
      file: 'barbershops_kr.js?v=1',
      varName: 'BARBERSHOPS_KR_DATA',
      count: 88,
      flag: '🇰🇷',
      countryName: 'Южная Корея',
      utcOffset: 9,
      center: [37.57, 127.0, 7],
      bbox: [33.1, 125.0, 38.7, 130.9]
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
    const m = String(shopId || '').trim().toLowerCase().match(/^(tj|az|ge|am|ru|by|tr|ae|ua|md|pl|de|sa|kr)-/);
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
