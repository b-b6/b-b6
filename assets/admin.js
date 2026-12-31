const DB_DISABLED_DATES = 'barber_disabled_dates';

        const defaultServices = [
            { id: 'haircut', price: 1500, duration: 60, strings: { ru: { title: "Мужская стрижка", desc: "Мытье головы, стрижка, укладка" }, en: { title: "Men's Haircut", desc: "Hair wash, haircut, styling" }, uz: { title: "Erkaklar soch turmagi", desc: "Soch yuvish, soch kesish, turmaklash" }, kg: { title: "Эркектердин чач кыркуусу", desc: "Чач жуу, чач кыркуу, жасалгалоо" }, kz: { title: "Ерлер шаш қиюы", desc: "Бас жуу, шаш қию, сәндеу" } } },
            { id: 'beard', price: 1000, duration: 30, strings: { ru: { title: "Оформление бороды", desc: "Распаривание, коррекция формы, масло" }, en: { title: "Beard Styling", desc: "Steaming, shaping, oil" }, uz: { title: "Soqol olish", desc: "Bug'lash, shakl berish, yog'" }, kg: { title: "Сакал коюу", desc: "Буулоо, форма берүү, май" }, kz: { title: "Сақал сәндеу", desc: "Булау, пішінін түзету, май" } } }
        ];

        const defaultMasters = [
            { id: 'm1', name: 'Мастер Алексей', share: 50, productShare: 10, workingDays: [1,2,3,4,5,6,0] },
            { id: 'm2', name: 'Мастер Иван', share: 50, productShare: 10, workingDays: [1,2,3,4,5,6,0] }
        ];

        const defaultSettings = { openTime: '10:00', closeTime: '21:00' };
        
        const defaultProducts = [
            { id: 'p1', name: 'Масло для бороды', buyPrice: 300, sellPrice: 1200, count: 10 },
            { id: 'p2', name: 'Матовая пудра', buyPrice: 500, sellPrice: 1500, count: 5 }
        ];

        // Removed local getAdminPin to force Firebase validation

        let currentAdminLang = (window.BarberLang && window.BarberLang.resolveInitial)
            ? window.BarberLang.resolveInitial()
            : (localStorage.getItem('barber_lang') || localStorage.getItem('adminLang') || 'ru');
        const adminI18n = {
            ru: {
                admin_title: '<span class="accent-text">Админ</span> Панель',
                tab_stats: 'Статистика', tab_bookings: 'Записи', tab_masters: 'Мастера', tab_services: 'Услуги и Цены', tab_products: 'Склад (Товары)', tab_clients: 'Клиенты (CRM)', tab_reviews: 'Отзывы', tab_coworking: 'Аренда кресел', tab_settings: 'Настройки и Время', nav_back: 'На сайт записи', menu_btn: '← Меню',
                auth_desc: 'Введите email и PIN от владельца системы.', auth_btn: 'Войти', auth_error: 'Неверный Email или PIN',
                stat_review: 'Обзор бизнеса', stat_t_count: 'Записей на сегодня', stat_t_rev: 'Примерная выручка за сегодня', stat_total_rev: 'Общая выручка всех времен', stat_total_count: 'Всего записей в базе',
                stat_chart_1: 'Динамика выручки (Последние дни)', stat_chart_2: 'Доля мастеров в выручке (Все время)',
                stat_salaries_title: 'Зарплаты и выручка салона (из завершенных записей)',
                table_master: 'Мастер', table_share: 'Доля (%)', table_rev: 'Общая выручка', table_salary: 'ЗП Мастера', table_net: 'В кассу салона',
                book_grid_title: 'Сетка на сегодня', book_grid_sub: 'Кликните на пустое окно, чтобы быстро записать',
                mast_sub: 'Добавьте ваших барберов, чтобы клиенты могли записываться к конкретному человеку. Здесь же можно указать ссылку на их фото.',
                option_serv_custom: '-- Своя услуга (настроить с нуля) --',
                prod_add_title: 'Добавить новый товар', label_prod_name: 'Название', label_prod_buy: 'Закупка (сом)', label_prod_sell: 'Продажа (сом)', label_prod_count: 'Кол-во (шт)',
                table_prod_name: 'Название', table_prod_buy: 'В закупе (сом)',
                table_client_name: 'Имя клиента', table_client_phone: 'Телефон', table_client_last: 'Крайний визит',
                set_bkp_title: 'Резервное копирование и Бухгалтерия', set_bkp_desc: 'Скачайте всю историю записей в формате CSV (открывается в Excel) себе на ПК.', btn_export: 'Скачать базу записей (.csv)',
                set_shop_title: 'Общие настройки салона (Мой Сайт)', set_shop_link: 'Ссылка на вашу онлайн-запись (отправьте ее клиентам):', label_shop_name: 'Название вашего сайта (Отображается клиентам)', btn_save_shop: 'Сохранить название сайта',
                set_design_title: 'Фирменный стиль и модули сайта', set_design_desc: 'Настройте акцентный цвет кнопок и включите или отключите нужные разделы сайта.', label_accent: 'Фирменный цвет кнопок и акцентов',
                mod_ai_title: 'ИИ-подбор стрижки (AI Vision)', mod_ai_desc: 'Интеллектуальный анализ формы лица и стрижек',
                mod_stats_title: 'Блок живой статистики', mod_stats_desc: 'Счетчики: мастеров, записей сегодня, рейтинг и клиенты',
                mod_reviews_title: 'Отзывы клиентов', mod_reviews_desc: 'Блок реальных оценок и отзывов внизу страницы', btn_save_design: 'Сохранить настройки стиля',
                set_sec_title: 'Безопасность (Логин и Пароль)', set_sec_desc: 'Измените свой логин (Email) и PIN-код для входа.', btn_change_pin: 'Изменить PIN-код',
                msg_empty_bk: 'Пока нет ни одной записи.', msg_empty_rev: 'Отзывов пока нет', msg_no_data: 'Нет данных',
                auth_title: 'Кабинет салона', auth_subtitle: 'Войдите, чтобы управлять записями', btn_google: 'Войти через Google', or_word: 'или',
                ph_password: 'Пароль', btn_enter: 'Войти →', back_menu: '← В меню', btn_create_cabinet: 'Создать кабинет',
                sb_search_ph: 'Поиск', sb_grp_main: 'Основное', sb_grp_catalog: 'Услуги и склад', sb_grp_biz: 'Бизнес',
                sb_shop_default: 'Мой салон', sb_shop_sub: 'Салон · Онлайн', btn_sound: 'Звук',
                bnav_bookings: 'Записи', bnav_clients: 'Клиенты', bnav_stats: 'Обзор', bnav_settings: 'Настройки',
                qr_download: 'Скачать QR', qr_copy_link: 'Ссылка', qr_poster: 'Постер на зеркало', qr_story: 'Для Stories (9:16)',
                portfolio_title: 'Портфолио работ', portfolio_add_photo: 'Добавить фото',
                pay_cash: 'Наличные', pay_transfer: 'Перевод', pay_card: 'Карта', btn_delete: 'Удалить'
            },
            en: {
                admin_title: '<span class="accent-text">Admin</span> Panel',
                tab_stats: 'Stats', tab_bookings: 'Bookings', tab_masters: 'Staff', tab_services: 'Services & Prices', tab_products: 'Inventory', tab_clients: 'Clients (CRM)', tab_reviews: 'Reviews', tab_coworking: 'Chair Rental', tab_settings: 'Settings & Time', nav_back: 'To Website', menu_btn: '← Menu',
                auth_desc: 'Enter the system owner\'s email and PIN.', auth_btn: 'Login', auth_error: 'Invalid Email or PIN',
                stat_review: 'Business Overview', stat_t_count: 'Appointments today', stat_t_rev: 'Estimated revenue today', stat_total_rev: 'Total revenue all time', stat_total_count: 'Total records in database',
                stat_chart_1: 'Revenue dynamics (Recent days)', stat_chart_2: 'Master revenue share (All time)',
                stat_salaries_title: 'Salaries & salon revenue (from completed bookings)',
                table_master: 'Master', table_share: 'Share (%)', table_rev: 'Total Revenue', table_salary: 'Master Salary', table_net: 'To Salon',
                book_grid_title: "Today's schedule", book_grid_sub: 'Click an empty slot to quickly book',
                mast_sub: 'Add your barbers so clients can book with a specific person.',
                option_serv_custom: '-- Custom service (configure from scratch) --',
                prod_add_title: 'Add new product', label_prod_name: 'Name', label_prod_buy: 'Purchase (сом)', label_prod_sell: 'Sale (сом)', label_prod_count: 'Qty (pcs)',
                table_prod_name: 'Name', table_prod_buy: 'Purchase price (сом)',
                table_client_name: 'Client Name', table_client_phone: 'Phone', table_client_last: 'Last visit',
                set_bkp_title: 'Backup & Accounting', set_bkp_desc: 'Download the entire booking history in CSV format (opens in Excel).', btn_export: 'Download booking database (.csv)',
                set_shop_title: 'General Salon Settings (My Site)', set_shop_link: 'Link to your online booking (send to clients):', label_shop_name: 'Your site name (Shown to clients)', btn_save_shop: 'Save site name',
                set_design_title: 'Brand Style & Modules', set_design_desc: 'Customize your accent button color and toggle sections on your booking website.', label_accent: 'Brand accent color',
                mod_ai_title: 'AI Style Selection (AI Vision)', mod_ai_desc: 'Face shape analysis and haircut recommendations',
                mod_stats_title: 'Live statistics block', mod_stats_desc: 'Counters: barbers, today\'s bookings, rating and clients',
                mod_reviews_title: 'Customer reviews', mod_reviews_desc: 'Client ratings and feedback at the bottom of the page', btn_save_design: 'Save Style Settings',
                set_sec_title: 'Security (Login & Password)', set_sec_desc: 'Change your login (Email) and PIN code.', btn_change_pin: 'Change PIN',
                msg_empty_bk: 'No bookings yet.', msg_empty_rev: 'No reviews yet', msg_no_data: 'No data',
                auth_title: 'Salon Cabinet', auth_subtitle: 'Sign in to manage bookings', btn_google: 'Sign in with Google', or_word: 'or',
                ph_password: 'Password', btn_enter: 'Sign In →', back_menu: '← Menu', btn_create_cabinet: 'Create cabinet',
                sb_search_ph: 'Search', sb_grp_main: 'Main', sb_grp_catalog: 'Services & Stock', sb_grp_biz: 'Business',
                sb_shop_default: 'My Salon', sb_shop_sub: 'Salon · Online', btn_sound: 'Sound',
                bnav_bookings: 'Bookings', bnav_clients: 'Clients', bnav_stats: 'Overview', bnav_settings: 'Settings',
                qr_download: 'Download QR', qr_copy_link: 'Copy link', qr_poster: 'Mirror poster', qr_story: 'For Stories (9:16)',
                portfolio_title: 'Work portfolio', portfolio_add_photo: 'Add photo',
                pay_cash: 'Cash', pay_transfer: 'Transfer', pay_card: 'Card', btn_delete: 'Delete'
            },
            uz: {
                admin_title: '<span class="accent-text">Admin</span> Panel',
                tab_stats: 'Statistika', tab_bookings: 'Yozuvlar', tab_masters: 'Ustalar', tab_services: 'Xizmatlar va Narxlar', tab_products: 'Omborxona', tab_clients: 'Mijozlar (CRM)', tab_reviews: 'Sharhlar', tab_coworking: 'Kreslo ijarasi', tab_settings: 'Sozlamalar va Vaqt', nav_back: 'Saytga', menu_btn: '← Menyu',
                auth_desc: 'Tizim egasining email va PIN kodini kiriting.', auth_btn: 'Kirish', auth_error: 'Noto\'g\'ri Email yoki PIN',
                stat_review: 'Biznes ko\'rinishi', stat_t_count: 'Bugungi yozuvlar', stat_t_rev: 'Bugungi taxminiy daromad', stat_total_rev: 'Barcha vaqtdagi umumiy daromad', stat_total_count: 'Bazadagi jami yozuvlar',
                stat_chart_1: 'Daromad dinamikasi (So\'nggi kunlar)', stat_chart_2: 'Ustalar daromad ulushi (Barcha vaqt)',
                stat_salaries_title: 'Maoshlar va salon daromadi (bajarilgan yozuvlardan)',
                table_master: 'Usta', table_share: 'Ulush (%)', table_rev: 'Umumiy daromad', table_salary: 'Usta maoshi', table_net: 'Salonga',
                book_grid_title: 'Bugungi jadval', book_grid_sub: 'Tezda yozish uchun bo\'sh oynani bosing',
                mast_sub: 'Mijozlar muayyan ustaga yozilishi uchun barberlaringizni qo\'shing.',
                option_serv_custom: '-- O\'z xizmat (noldan sozlash) --',
                prod_add_title: 'Yangi tovar qo\'shish', label_prod_name: 'Nomi', label_prod_buy: 'Xarid (сом)', label_prod_sell: 'Sotuv (сом)', label_prod_count: 'Miqdor (dona)',
                table_prod_name: 'Nomi', table_prod_buy: 'Xarid narxi (сом)',
                table_client_name: 'Mijoz ismi', table_client_phone: 'Telefon', table_client_last: 'So\'nggi tashrif',
                set_bkp_title: 'Zaxira nusxa va Buxgalteriya', set_bkp_desc: 'Barcha yozuvlar tarixini CSV formatida yuklab oling (Excelda ochiladi).', btn_export: 'Yozuvlar bazasini yuklab olish (.csv)',
                set_shop_title: 'Umumiy salon sozlamalari (Mening saytim)', set_shop_link: 'Onlayn yozilish havolasi (mijozlarga yuboring):', label_shop_name: 'Saytingiz nomi (Mijozlarga ko\'rinadi)', btn_save_shop: 'Sayt nomini saqlash',
                set_design_title: 'Brend uslubi va modullari', set_design_desc: 'Tugmalar rangini sozlang va saytdagi kerakli bo\'limlarni yoqing yoki o\'chiring.', label_accent: 'Brend aksent rangi',
                mod_ai_title: 'AI soch turmagi tanlovi (AI Vision)', mod_ai_desc: 'Yuz shaklini tahlil qilish va soch turmagini tavsiya etish',
                mod_stats_title: 'Jonli statistika bloki', mod_stats_desc: 'Ustalar, bugungi yozuvlar, reyting va mijozlar hisoblagichi',
                mod_reviews_title: 'Mijozlar sharhlari', mod_reviews_desc: 'Sahifa pastidagi haqiqiy baholar va sharhlar', btn_save_design: 'Uslub sozlamalarini saqlash',
                set_sec_title: 'Xavfsizlik (Login va Parol)', set_sec_desc: 'Login (Email) va PIN kodingizni o\'zgartiring.', btn_change_pin: 'PIN kodni o\'zgartirish',
                msg_empty_bk: 'Hozircha hech qanday yozuv yo\'q.', msg_empty_rev: 'Hozircha sharhlar yo\'q', msg_no_data: 'Ma\'lumot yo\'q',
                auth_title: 'Salon kabineti', auth_subtitle: 'Yozuvlarni boshqarish uchun kiring', btn_google: 'Google orqali kirish', or_word: 'yoki',
                ph_password: 'Parol', btn_enter: 'Kirish →', back_menu: '← Menyu', btn_create_cabinet: 'Kabinet yaratish',
                sb_search_ph: 'Qidiruv', sb_grp_main: 'Asosiy', sb_grp_catalog: 'Xizmatlar va ombor', sb_grp_biz: 'Biznes',
                sb_shop_default: 'Mening salonim', sb_shop_sub: 'Salon · Onlayn', btn_sound: 'Ovoz',
                bnav_bookings: 'Yozuvlar', bnav_clients: 'Mijozlar', bnav_stats: 'Ko\'rinish', bnav_settings: 'Sozlamalar',
                qr_download: 'QR yuklab olish', qr_copy_link: 'Havola', qr_poster: 'Ko\'zguga poster', qr_story: 'Stories uchun (9:16)',
                portfolio_title: 'Ishlar portfoliosi', portfolio_add_photo: 'Rasm qo\'shish',
                pay_cash: 'Naqd', pay_transfer: 'O\'tkazma', pay_card: 'Karta', btn_delete: 'O\'chirish'
            },
            kg: {
                admin_title: '<span class="accent-text">Админ</span> Панель',
                tab_stats: 'Статистика', tab_bookings: 'Жазуулар', tab_masters: 'Усталар', tab_services: 'Кызматтар жана Баалар', tab_products: 'Склад', tab_clients: 'Кардарлар (CRM)', tab_reviews: 'Сын-пикирлер', tab_coworking: 'Кресло ижарасы', tab_settings: 'Жөндөөлөр', nav_back: 'Сайтка', menu_btn: '← Меню',
                auth_desc: 'Система ээсинин email жана PIN кодун киргизиңиз.', auth_btn: 'Кирүү', auth_error: 'Туура эмес Email же PIN',
                stat_review: 'Бизнестин жалпы көрүнүшү', stat_t_count: 'Бүгүнкү жазуулар', stat_t_rev: 'Бүгүнкү болжолдуу киреше', stat_total_rev: 'Бардык убакыттагы жалпы киреше', stat_total_count: 'Базадагы жалпы жазуулар',
                stat_chart_1: 'Киреше динамикасы (Акыркы күндөр)', stat_chart_2: 'Усталардын киреше үлүшү (Бардык убакыт)',
                stat_salaries_title: 'Айлыктар жана салон киресеси (аяктаган жазуулардан)',
                table_master: 'Чебер', table_share: 'Үлүш (%)', table_rev: 'Жалпы киреше', table_salary: 'Чебердин айлыгы', table_net: 'Салонго',
                book_grid_title: 'Бүгүнкү график', book_grid_sub: 'Тез жазуу үчүн бош терезеге басыңыз',
                mast_sub: 'Кардарлар белгилүү бир адамга жазыла алуусу үчүн барберлериңизди кошуңуз.',
                option_serv_custom: '-- Өз кызмат (нолдон жөндөө) --',
                prod_add_title: 'Жаңы товар кошуу', label_prod_name: 'Аталышы', label_prod_buy: 'Сатып алуу (сом)', label_prod_sell: 'Сатуу (сом)', label_prod_count: 'Саны (дана)',
                table_prod_name: 'Аталышы', table_prod_buy: 'Сатып алуу баасы (сом)',
                table_client_name: 'Кардардын аты', table_client_phone: 'Телефон', table_client_last: 'Акыркы келүү',
                set_bkp_title: 'Камдык көчүрмө жана Бухгалтерия', set_bkp_desc: 'Бардык жазуулар тарыхын CSV форматында жүктөп алыңыз.', btn_export: 'Жазуулар базасын жүктөп алуу (.csv)',
                set_shop_title: 'Салондун жалпы жөндөөлөрү (Менин сайтым)', set_shop_link: 'Онлайн жазылуу шилтемеси (кардарларга жибериңиз):', label_shop_name: 'Сайтыңыздын аталышы (Кардарларга көрүнөт)', btn_save_shop: 'Сайттын атын сактоо',
                set_design_title: 'Фирмалык стиль жана сайттын модулдары', set_design_desc: 'Баскычтардын түсүн ыңгайлаштырыңыз жана сайттагы керектүү бөлүмдөрдү күйгүзүңүз же өчүрүңүз.', label_accent: 'Фирмалык акцент түсү',
                mod_ai_title: 'ЖИ чач кыркуу тандоосу (AI Vision)', mod_ai_desc: 'Бет түзүлүшүн талдоо жана ылайыктуу образ тандоо',
                mod_stats_title: 'Жандуу статистика блогу', mod_stats_desc: 'Усталар, бүгүнкү жазуулар, рейтинг жана кардарлар',
                mod_reviews_title: 'Кардарлардын пикирлери', mod_reviews_desc: 'Беттин төмөн жагындагы кардарлардын баалоолору', btn_save_design: 'Стиль жөндөөлөрүн сактоо',
                set_sec_title: 'Коопсуздук (Логин жана Сырсөз)', set_sec_desc: 'Логин (Email) жана PIN кодуңузду өзгөртүңүз.', btn_change_pin: 'PIN кодду өзгөртүү',
                msg_empty_bk: 'Азырынча жазуулар жок.', msg_empty_rev: 'Азырынча пикирлер жок', msg_no_data: 'Маалымат жок',
                auth_title: 'Салон кабинети', auth_subtitle: 'Жазууларды башкаруу үчүн кириңиз', btn_google: 'Google аркылуу кирүү', or_word: 'же',
                ph_password: 'Сырсөз', btn_enter: 'Кирүү →', back_menu: '← Меню', btn_create_cabinet: 'Кабинет түзүү',
                sb_search_ph: 'Издөө', sb_grp_main: 'Негизги', sb_grp_catalog: 'Кызматтар жана склад', sb_grp_biz: 'Бизнес',
                sb_shop_default: 'Менин салонум', sb_shop_sub: 'Салон · Онлайн', btn_sound: 'Үн',
                bnav_bookings: 'Жазуулар', bnav_clients: 'Кардарлар', bnav_stats: 'Көрүнүш', bnav_settings: 'Жөндөөлөр',
                qr_download: 'QR жүктөө', qr_copy_link: 'Шилтеме', qr_poster: 'Күзгүгө постер', qr_story: 'Stories үчүн (9:16)',
                portfolio_title: 'Иштердин портфолиосу', portfolio_add_photo: 'Сүрөт кошуу',
                pay_cash: 'Накталай', pay_transfer: 'Которуу', pay_card: 'Карта', btn_delete: 'Өчүрүү'
            },
            kz: {
                admin_title: '<span class="accent-text">Админ</span> Панелі',
                tab_stats: 'Статистика', tab_bookings: 'Жазылулар', tab_masters: 'Шеберлер', tab_services: 'Қызметтер мен Бағалар', tab_products: 'Қойма', tab_clients: 'Клиенттер (CRM)', tab_reviews: 'Пікірлер', tab_coworking: 'Кресло жалдау', tab_settings: 'Баптаулар', nav_back: 'Сайтқа', menu_btn: '← Мәзір',
                auth_desc: 'Жүйе иесінің email және PIN кодын енгізіңіз.', auth_btn: 'Кіру', auth_error: 'Қате Email немесе PIN',
                stat_review: 'Бизнесті шолу', stat_t_count: 'Бүгінгі жазылулар', stat_t_rev: 'Бүгінгі болжамды табыс', stat_total_rev: 'Барлық уақыттағы жалпы табыс', stat_total_count: 'Базадағы жалпы жазылулар',
                stat_chart_1: 'Табыс динамикасы (Соңғы күндер)', stat_chart_2: 'Шеберлердің табыстағы үлесі',
                stat_salaries_title: 'Жалақылар мен салон табысы (аяқталған жазылулардан)',
                table_master: 'Шебер', table_share: 'Үлесі (%)', table_rev: 'Жалпы табыс', table_salary: 'Шебер жалақысы', table_net: 'Салон кассасына',
                book_grid_title: 'Бүгінгі кесте', book_grid_sub: 'Жылдам жазу үшін бос ұяшықты басыңыз',
                mast_sub: 'Клиенттер нақты шеберге жазыла алуы үшін барберлеріңізді қосыңыз.',
                option_serv_custom: '-- Өз қызметіңіз (нөлден баптау) --',
                prod_add_title: 'Жаңа тауар қосу', label_prod_name: 'Атауы', label_prod_buy: 'Сатып алу (сом)', label_prod_sell: 'Сату (сом)', label_prod_count: 'Саны (дана)',
                table_prod_name: 'Атауы', table_prod_buy: 'Сатып алу бағасы (сом)',
                table_client_name: 'Клиент аты', table_client_phone: 'Телефон', table_client_last: 'Соңғы келуі',
                set_bkp_title: 'Сақтық көшірме және Бухгалтерия', set_bkp_desc: 'Барлық жазылулар тарихын CSV форматында жүктеп алыңыз.', btn_export: 'Жазылулар базасын жүктеп алу (.csv)',
                set_shop_title: 'Салонның жалпы баптаулары (Менің сайтым)', set_shop_link: 'Онлайн жазылу сілтемесі (клиенттерге жіберіңіз):', label_shop_name: 'Сайтыңыздың атауы (Клиенттерге көрінеді)', btn_save_shop: 'Сайт атауын сақтау',
                set_design_title: 'Фирмалық стиль және сайт модульдері', set_design_desc: 'Батырмалардың түсін баптаңыз және қажетті бөлімдерді қосыңыз немесе өшіріңіз.', label_accent: 'Фирмалық акцент түсі',
                mod_ai_title: 'ЖИ шаш үлгісін таңдау (AI Vision)', mod_ai_desc: 'Бет пішінін талдау және сәйкес шаш үлгісін ұсыну',
                mod_stats_title: 'Тірі статистика блогы', mod_stats_desc: 'Шеберлер, бүгінгі жазылулар, рейтинг және клиенттер',
                mod_reviews_title: 'Клиенттер пікірлері', mod_reviews_desc: 'Беттің төменгі жағындағы шынайы бағалар мен пікірлер', btn_save_design: 'Стиль баптауларын сақтау',
                set_sec_title: 'Қауіпсіздік (Логин және Құпиясөз)', set_sec_desc: 'Логин (Email) мен PIN кодыңызды өзгертіңіз.', btn_change_pin: 'PIN кодты өзгерту',
                msg_empty_bk: 'Әзірге жазылулар жоқ.', msg_empty_rev: 'Әзірге пікірлер жоқ', msg_no_data: 'Деректер жоқ',
                auth_title: 'Салон кабинеті', auth_subtitle: 'Жазылуларды басқару үшін кіріңіз', btn_google: 'Google арқылы кіру', or_word: 'немесе',
                ph_password: 'Құпиясөз', btn_enter: 'Кіру →', back_menu: '← Мәзір', btn_create_cabinet: 'Кабинет ашу',
                sb_search_ph: 'Іздеу', sb_grp_main: 'Негізгі', sb_grp_catalog: 'Қызметтер мен қойма', sb_grp_biz: 'Бизнес',
                sb_shop_default: 'Менің салоным', sb_shop_sub: 'Салон · Онлайн', btn_sound: 'Дыбыс',
                bnav_bookings: 'Жазылулар', bnav_clients: 'Клиенттер', bnav_stats: 'Шолу', bnav_settings: 'Баптаулар',
                qr_download: 'QR жүктеу', qr_copy_link: 'Сілтеме', qr_poster: 'Айнаға постер', qr_story: 'Stories үшін (9:16)',
                portfolio_title: 'Жұмыстар портфолиосы', portfolio_add_photo: 'Сурет қосу',
                pay_cash: 'Қолма-қол', pay_transfer: 'Аударым', pay_card: 'Карта', btn_delete: 'Өшіру'
            }
        };

        if (window.BM_I18N_ADMIN_EXTRA) Object.assign(adminI18n, window.BM_I18N_ADMIN_EXTRA);
        if (!adminI18n[currentAdminLang]) currentAdminLang = 'ru';

        window.changeLanguage = function(lang, isUserInitiated) {
            if (!adminI18n[lang]) lang = 'ru';
            currentAdminLang = lang;
            window.currentLang = lang; // For compatibility
            if (window.BarberLang && window.BarberLang.save) {
                window.BarberLang.save(lang);
            } else {
                localStorage.setItem('adminLang', lang);
                localStorage.setItem('barber_lang', lang);
            }
            if (window.BarberCurrency) window.BarberCurrency.syncByLang(lang);
            let sel = document.getElementById('lang-select');
            if(sel) sel.value = lang;
            
            document.querySelectorAll('[data-i18n]').forEach(el => {
                let key = el.getAttribute('data-i18n');
                if(adminI18n[lang] && adminI18n[lang][key]) el.innerHTML = adminI18n[lang][key];
            });
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                let key = el.getAttribute('data-i18n-placeholder');
                if(adminI18n[lang] && adminI18n[lang][key]) el.placeholder = adminI18n[lang][key];
            });

            if (isUserInitiated && window.BarberLang && window.BarberLang.showToast) {
                window.BarberLang.showToast(lang);
            }

            if(document.getElementById('admin-services-list') && document.getElementById('admin-services-list').innerHTML !== '') {
                loadAdminData();
                updateCoworkingPreview();
            }
        };
        if (window.BarberLang && window.BarberLang.listenCrossTab) {
            window.BarberLang.listenCrossTab((l) => window.changeLanguage(l, false));
        }

        function fmtAdminPrice(amount, baseCurr) {
            const base = baseCurr || (store.settings && store.settings.currency) || 'KGS';
            return window.BarberCurrency ? window.BarberCurrency.format(amount, base) : (amount + ' сом');
        }

        function toAdminBaseAmount(amount, baseCurr) {
            const num = parseFloat(amount || 0) || 0;
            if (!num) return 0;
            const storeBase = (store.settings && store.settings.currency) || 'KGS';
            const from = baseCurr || storeBase;
            return window.BarberCurrency ? window.BarberCurrency.convert(num, from, storeBase) : num;
        }

        function adminCurrSym(short) {
            return window.BarberCurrency ? window.BarberCurrency.symbol(short) : (short ? 'с' : 'сом');
        }

        window.changeAdminCurrency = function(code) {
            if (window.BarberCurrency) window.BarberCurrency.setActive(code, true);
            loadAdminData();
            updateCoworkingPreview();
        };

        const store = {
            bookings: [], reviews: [], disabledDates: [],
            services: defaultServices, masters: defaultMasters, settings: defaultSettings, products: defaultProducts
        };

        async function getVerifiedGlobalTenants() {
            let tenants = [];
            try {
                tenants = await window.appDB.getGlobalTenants();
            } catch (e) {}
            if (!Array.isArray(tenants) || tenants.length === 0) {
                // Никогда не перезаписываем глобальную облачную базу при сбое сети — отдаём фоллбэк только в память
                const fallback = [
                    { id: '1001', email: '1001', pin: '1001', role: 'owner', shopName: 'Shine Barbershop', catalogId: 'shine_barbershop', createdAt: new Date().toISOString() },
                    { id: '2001', email: '2001', pin: '2001', role: 'master', shopName: 'Азамат (Top Barber)', createdAt: new Date().toISOString() }
                ];
                if (!window.appDB || !window.appDB.useFirebase) {
                    try { localStorage.setItem('global_saas_tenants', JSON.stringify(fallback)); } catch (_) {}
                }
                return fallback;
            }
            return tenants;
        }

        async function initAdmin() {
            window.changeLanguage(currentAdminLang, false);
            const urlParams = new URLSearchParams(window.location.search);
            const urlTenantId = urlParams.get('id') || urlParams.get('shop');
            let savedSession = window.BarberMobileBridge ? window.BarberMobileBridge.getSession() : null;
            if (!savedSession && window.BarberMobileBridge && window.BarberMobileBridge.hydrateSessionFromBackup) {
                try { savedSession = await window.BarberMobileBridge.hydrateSessionFromBackup(); } catch (_) {}
            }
            const authUser = (window.appDB && window.appDB.getCurrentAuthUser)
                ? await window.appDB.getCurrentAuthUser(1800)
                : null;

            if (urlTenantId) {
                localStorage.setItem('tenant_id', urlTenantId);
                window.appDB.tenantId = urlTenantId;
            } else if (savedSession && savedSession.role === 'owner' && savedSession.tenantId) {
                localStorage.setItem('tenant_id', savedSession.tenantId);
                window.appDB.tenantId = savedSession.tenantId;
            }

            let activeTenantId = String(window.appDB.tenantId || '');
            const tenants = await getVerifiedGlobalTenants();
            let tenantRecord = tenants.find(t => String(t.id) === activeTenantId && (t.role || 'owner') === 'owner');

            if (!tenantRecord && authUser && window.appDB && window.appDB.resolvePartnerTenant) {
                const resolvedByEmail = window.appDB.resolvePartnerTenant(authUser, tenants, 'owner', urlTenantId);
                if (resolvedByEmail) {
                    tenantRecord = resolvedByEmail;
                    activeTenantId = String(resolvedByEmail.id);
                    localStorage.setItem('tenant_id', activeTenantId);
                    window.appDB.tenantId = activeTenantId;
                }
            }

            const matchedByFirebaseAuth = Boolean(
                authUser && tenantRecord && window.appDB && window.appDB.matchTenantOwner &&
                window.appDB.matchTenantOwner(tenantRecord, authUser)
            );

            // STRICT TENANT ISOLATION (Stage 1 supports BOTH Firebase Email/UID & legacy PIN session):
            const isAuthedForThisTenant = Boolean(
                tenantRecord &&
                /^\d+$/.test(activeTenantId) &&
                (
                    matchedByFirebaseAuth ||
                    (sessionStorage.getItem('adminAuth') === 'true' && sessionStorage.getItem('adminAuthTenantId') === activeTenantId) ||
                    (savedSession && savedSession.role === 'owner' && String(savedSession.tenantId) === activeTenantId)
                )
            );

            const navBack = document.getElementById('nav-back-to-booking');
            if (navBack && window.appDB && window.appDB.tenantId) {
                navBack.href = `index.html?id=${encodeURIComponent(window.appDB.tenantId)}`;
            }

            if (!isAuthedForThisTenant) {
                sessionStorage.removeItem('adminAuth');
                sessionStorage.removeItem('adminAuthTenantId');
                document.body.classList.add('auth-locked');
                document.getElementById('auth-overlay').style.display = 'flex';
                if (urlTenantId && /^\d+$/.test(urlTenantId)) {
                    const emIn = document.getElementById('email-input');
                    if (emIn && !emIn.value) emIn.value = urlTenantId;
                }
                const savedEmail = localStorage.getItem('last_partner_email') || '';
                const emailLoginIn = document.getElementById('admin-email-login-input');
                if (emailLoginIn && savedEmail && !emailLoginIn.value) emailLoginIn.value = savedEmail;
                if (tenantRecord && (!tenantRecord.ownerEmail || !String(tenantRecord.ownerEmail).includes('@'))) {
                    switchAdminOverlayMode('pin');
                }
                return;
            } else {
                sessionStorage.setItem('adminAuth', 'true');
                sessionStorage.setItem('adminAuthTenantId', activeTenantId);
                if (matchedByFirebaseAuth && window.appDB.canAutoBackfillOwnerUid && window.appDB.canAutoBackfillOwnerUid(tenantRecord, authUser) && window.appDB.bindEmailToTenant) {
                    try { tenantRecord = await window.appDB.bindEmailToTenant(tenantRecord.id, authUser, { onlyIfSameEmail: true }); } catch (_) {}
                }
                document.body.classList.remove('auth-locked');
                document.getElementById('auth-overlay').style.display = 'none';
                const isSuperAdminInspectingOther = Boolean(
                    authUser &&
                    window.appDB.isSuperAdminEmail && window.appDB.isSuperAdminEmail(authUser.email) &&
                    window.appDB.isDirectTenantOwner && !window.appDB.isDirectTenantOwner(tenantRecord, authUser)
                );
                if (!isSuperAdminInspectingOther && window.BarberMobileBridge && window.BarberMobileBridge.mountPartnerEmailBindBanner) {
                    window.BarberMobileBridge.mountPartnerEmailBindBanner({
                        tenantRecord: tenantRecord,
                        role: 'owner',
                        mountTargetSelector: 'main.admin-container'
                    });
                }
                let set = await window.appDB.getSettings();
                Object.assign(store.settings, set);
                if (window.BarberCurrency) {
                    const catId = (tenantRecord && tenantRecord.catalogId) || activeTenantId;
                    window.BarberCurrency.autoSelectByCountry(catId, store.settings.city);
                }
                const waLangSelect = document.getElementById('manual_wa_lang');
                if (waLangSelect) {
                    const savedWa = localStorage.getItem('barber_manual_wa_lang');
                    if (savedWa && ['kg', 'ru', 'uz', 'kz'].includes(savedWa)) {
                        waLangSelect.value = savedWa;
                    } else {
                        const activeCurr = window.BarberCurrency ? window.BarberCurrency.getActive() : (store.settings.currency || 'KGS');
                        waLangSelect.value = activeCurr === 'UZS' ? 'uz' : (activeCurr === 'KZT' ? 'kz' : (currentAdminLang === 'ru' ? 'ru' : 'kg'));
                    }
                }

                const resolvedShopName = (store.settings.shopName && store.settings.shopName !== 'Брутальный Барбершоп')
                    ? store.settings.shopName
                    : (tenantRecord && tenantRecord.shopName)
                        || (savedSession && String(savedSession.tenantId) === activeTenantId ? savedSession.shopName : '')
                        || `Салон #${activeTenantId}`;

                const hdrEl = document.getElementById('header-shop-name');
                if (hdrEl) hdrEl.innerText = `— ${resolvedShopName} (ID: ${activeTenantId})`;
                document.title = `Админ Панель — ${resolvedShopName}`;
                if (window.BarberMobileBridge && window.BarberMobileBridge.setDynamicManifest) {
                    window.BarberMobileBridge.setDynamicManifest({ role: 'owner', id: activeTenantId, name: resolvedShopName });
                }
                if (navBack) {
                    navBack.href = `index.html?id=${encodeURIComponent(activeTenantId)}&shopName=${encodeURIComponent(resolvedShopName)}`;
                }

                let fullPath = window.BarberMobileBridge
                    ? window.BarberMobileBridge.getUniversalBookLink(activeTenantId, false)
                    : (window.location.origin + window.location.pathname.replace('admin.html', '') + `book.html?id=${activeTenantId}`);
                let mbLink = document.getElementById('my-booking-link');
                if(mbLink) { mbLink.href = fullPath; mbLink.innerText = fullPath; }

                if (window.BarberMobileBridge) {
                    window.BarberMobileBridge.registerPushNotifications(activeTenantId, 'owner');
                }

                try {
                    localStorage.removeItem('openrouter_api_key');
                    localStorage.removeItem('chatbot_api_key');
                } catch (_) {}
            }
            fetchAndRender();
        }

        function switchAdminOverlayMode(mode) {
            const isPin = mode === 'pin';
            const emailPane = document.getElementById('admin-email-pane');
            const pinPane = document.getElementById('admin-pin-pane');
            const tabEmail = document.getElementById('admin-tab-email');
            const tabPin = document.getElementById('admin-tab-pin');
            const errEl = document.getElementById('pin-error');
            if (emailPane) emailPane.style.display = isPin ? 'none' : 'block';
            if (pinPane) pinPane.style.display = isPin ? 'block' : 'none';
            if (tabEmail) {
                tabEmail.style.background = isPin ? 'transparent' : '#0c192c';
                tabEmail.style.color = isPin ? '#475569' : '#ffffff';
                tabEmail.style.fontWeight = isPin ? '700' : '800';
            }
            if (tabPin) {
                tabPin.style.background = isPin ? '#0c192c' : 'transparent';
                tabPin.style.color = isPin ? '#ffffff' : '#475569';
                tabPin.style.fontWeight = isPin ? '800' : '700';
            }
            if (errEl) errEl.style.display = 'none';
        }

        async function completeAdminOverlayLogin(t, user) {
            localStorage.setItem('tenant_id', t.id);
            sessionStorage.setItem('adminAuth', 'true');
            sessionStorage.setItem('adminAuthTenantId', String(t.id));
            if (user && user.email) localStorage.setItem('last_partner_email', user.email);
            const isSuperAdminInspectingOther = Boolean(
                user &&
                window.appDB &&
                window.appDB.isSuperAdminEmail && window.appDB.isSuperAdminEmail(user.email) &&
                window.appDB.isDirectTenantOwner && !window.appDB.isDirectTenantOwner(t, user)
            );
            if (window.BarberMobileBridge && !isSuperAdminInspectingOther) {
                await window.BarberMobileBridge.saveSession({
                    role: 'owner',
                    tenantId: String(t.id),
                    shopName: t.shopName || `Салон #${t.id}`,
                    ownerEmail: (user && user.email) || t.ownerEmail || '',
                    ownerUid: (user && user.uid) || t.ownerUid || ''
                });
            }
            window.location.href = `admin.html?id=${encodeURIComponent(t.id)}`;
        }

        async function checkAdminGoogleLogin() {
            const errEl = document.getElementById('pin-error');
            const btn = document.getElementById('admin-google-login-btn');
            if (errEl) errEl.style.display = 'none';
            const prevHtml = btn ? btn.innerHTML : '';
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Вход через Google...'; }
            try {
                if (!window.appDB || !window.appDB.initPromise) throw new Error('Firebase Auth недоступен');
                await window.appDB.initPromise;
                const { getAuth, GoogleAuthProvider, signInWithPopup } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js');
                const provider = new GoogleAuthProvider();
                provider.setCustomParameters({ prompt: 'select_account' });
                const res = await signInWithPopup(getAuth(window.appDB.app), provider);
                const user = res && res.user ? res.user : null;
                if (!user || !user.email) throw new Error('Не удалось получить Email из Google');
                const tenants = await getVerifiedGlobalTenants();
                const urlParams = new URLSearchParams(window.location.search);
                const urlTid = urlParams.get('id') || urlParams.get('shop');
                let matched = window.appDB.resolvePartnerTenant(user, tenants, 'owner', urlTid);
                if (!matched && window.appDB.isSuperAdminEmail && window.appDB.isSuperAdminEmail(user.email) && urlTid) {
                    matched = tenants.find(x => String(x.id) === String(urlTid) && (x.role || 'owner') === 'owner');
                }
                if (!matched) {
                    throw new Error('К этому Google-аккаунту ещё не привязан кабинет салона. Создайте кабинет в главном меню.');
                }
                await completeAdminOverlayLogin(matched, user);
            } catch (e) {
                if (errEl) {
                    errEl.textContent = (window.appDB && window.appDB.mapAuthError) ? window.appDB.mapAuthError(e) : ((e && e.message) || 'Не удалось войти через Google.');
                    errEl.style.display = 'block';
                }
            } finally {
                if (btn) { btn.disabled = false; btn.innerHTML = prevHtml; }
            }
        }

        async function checkAdminEmailLogin() {
            const email = (document.getElementById('admin-email-login-input')?.value || '').trim();
            const pass = document.getElementById('admin-pass-login-input')?.value || '';
            const errEl = document.getElementById('pin-error');
            const btn = document.getElementById('admin-email-login-btn');
            if (errEl) errEl.style.display = 'none';
            if (!email || !email.includes('@') || !pass) {
                if (errEl) {
                    errEl.textContent = 'Введите привязанный Gmail и пароль!';
                    errEl.style.display = 'block';
                }
                return;
            }
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Проверяем...'; }
            try {
                const user = await window.appDB.signInWithEmail(email, pass);
                const tenants = await getVerifiedGlobalTenants();
                const urlParams = new URLSearchParams(window.location.search);
                const urlTid = urlParams.get('id') || urlParams.get('shop');
                let matched = window.appDB.resolvePartnerTenant(user, tenants, 'owner', urlTid);
                if (!matched && window.appDB.isSuperAdminEmail(user.email) && urlTid) {
                    matched = tenants.find(x => String(x.id) === String(urlTid) && (x.role || 'owner') === 'owner');
                }
                if (!matched) {
                    throw new Error('К этому Email ещё не привязан кабинет салона (или заявка ждёт одобрения админа).');
                }
                if (window.appDB.canAutoBackfillOwnerUid && window.appDB.canAutoBackfillOwnerUid(matched, user) && window.appDB.bindEmailToTenant) {
                    try { matched = await window.appDB.bindEmailToTenant(matched.id, user, { onlyIfSameEmail: true }); } catch (_) {}
                }
                await completeAdminOverlayLogin(matched, user);
            } catch (e) {
                if (errEl) {
                    errEl.textContent = (e && e.message) || 'Неверный Email или пароль.';
                    errEl.style.display = 'block';
                }
            } finally {
                if (btn) { btn.disabled = false; btn.textContent = 'Войти по Email →'; }
            }
        }

        async function checkPin() {
            const rawId = document.getElementById('email-input').value.replace(/\D/g, '').trim();
            const pin = document.getElementById('pin-input').value.replace(/\D/g, '').trim();
            const errEl = document.getElementById('pin-error');

            if (!/^\d+$/.test(rawId) || !/^\d{4}$/.test(pin)) {
                errEl.textContent = 'Введите цифровой ID салона (только цифры) и 4-значный пароль!';
                errEl.style.display = 'block';
                return;
            }

            const tenants = await getVerifiedGlobalTenants();
            const t = tenants.find(x =>
                String(x.id) === rawId &&
                String(x.pin) === pin &&
                (x.role || 'owner') === 'owner'
            );

            if (t) {
                await completeAdminOverlayLogin(t, null);
            } else {
                errEl.textContent = 'Доступ запрещён: неверный цифровой ID или 4-значный пароль. Обратитесь к главному администратору.';
                errEl.style.display = 'block';
            }
        }

        async function fetchAndRender() {
            // Real-time db.js hooks
            // Track seen booking IDs (avoid false alarm on own manual bookings or delete+add swaps)
            const adminKnownBookingIds = new Set();
            window._adminSuppressedBookingIds = window._adminSuppressedBookingIds || new Set();
            let isFirstLoad = true;
            let initialHydrated = false;
            
            window.appDB.subscribe('barber_bookings', data => { 
                const arr = Array.isArray(data) ? data : [];
                store.bookings = arr;
                
                if (isFirstLoad) {
                    arr.forEach(b => { if (b && b.id != null) adminKnownBookingIds.add(String(b.id)); });
                    isFirstLoad = false;
                } else {
                    const newlyArrived = arr.filter(b =>
                        b && !b.isBreak && b.id != null &&
                        !adminKnownBookingIds.has(String(b.id)) &&
                        !window._adminSuppressedBookingIds.has(String(b.id))
                    );
                    arr.forEach(b => { if (b && b.id != null) adminKnownBookingIds.add(String(b.id)); });
                    if (newlyArrived.length > 0 && notificationsEnabled) {
                        playNewBookingAlert(newlyArrived[newlyArrived.length - 1]);
                    }
                }
                
                loadAdminData(); 
            });
            window.appDB.subscribe('barber_services', data => {
                if (Array.isArray(data) && (data.length || initialHydrated)) store.services = data;
                loadAdminData();
            });
            window.appDB.subscribe('barber_masters', data => {
                if (Array.isArray(data) && (data.length || initialHydrated)) store.masters = data;
                loadAdminData();
            });
            window.appDB.subscribe('barber_products', data => {
                if (Array.isArray(data) && (data.length || initialHydrated || (store.settings && store.settings.productsCleared))) {
                    store.products = data;
                }
                loadAdminData();
            });
            window.appDB.subscribe('barber_reviews', data => { store.reviews = Array.isArray(data) ? data : []; loadAdminData(); });
            
            const setInitial = await window.appDB.getSettings();
            if (setInitial && typeof setInitial === 'object') {
                Object.assign(store.settings, setInitial);
                if (Array.isArray(setInitial.disabledDates)) store.disabledDates = setInitial.disabledDates;
            }
            store.bookings = await window.appDB.getBookings();
            store.bookings.forEach(b => { if (b && b.id != null) adminKnownBookingIds.add(String(b.id)); });
            let srv = await window.appDB.getServices();
            if (srv.length) store.services = srv;
            else await window.appDB.saveServices(store.services); // фиксируем дефолтные услуги в базе → клиент видит то же самое
            let mst = await window.appDB.getMasters();
            if (mst.length) store.masters = mst;
            else await window.appDB.saveMasters(store.masters); // фиксируем дефолтных мастеров в базе → клиент видит то же самое
            let prd = await window.appDB.getProducts();
            if (Array.isArray(prd) && (prd.length > 0 || (store.settings && store.settings.productsCleared))) {
                store.products = prd;
            }
            store.reviews = await window.appDB.getReviews();
            initialHydrated = true;
            
            loadAdminData();
            // Обновляем сетку каждую минуту, чтобы прошедшее время блокировалось автоматически
            setInterval(() => { try { renderCalendarGrid(); } catch (e) {} }, 60000);
        }

        async function loadAdminData() {
            const bookings = store.bookings;
            const services = store.services;
            const masters = store.masters;
            const products = store.products;
            const reviews = store.reviews;
            
            // Render basic stats
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            const BL = window.BookingLogic;
            const list = document.getElementById('admin-bookings-list');
            const realBookings = (bookings || []).filter(b => b && !b.isBreak);
            let sorted = realBookings.slice().sort((a, b) => {
                const da = String(a.date || '');
                const db = String(b.date || '');
                if (da !== db) return da < db ? -1 : 1;
                const ta = String(a.time || '');
                const tb = String(b.time || '');
                return ta < tb ? -1 : (ta > tb ? 1 : 0);
            });

            let today = BL ? BL.getLocalIsoDate() : new Date().toISOString().split('T')[0];
            let tRev = 0, todayRev = 0, todayCnt = 0;
            const payTotals = { cash: 0, transfer: 0, card: 0 };

            list.innerHTML = '';
            if(sorted.length === 0) { list.innerHTML = `<div class="empty-state">${adminI18n[currentAdminLang].msg_empty_bk}</div>`; }
            else {
                sorted.forEach(b => {
                    let st = b.status || 'pending';
                    let isCancelled = st === 'cancelled';
                    let isCompleted = st === 'completed';
                    let isProg = st === 'in_progress';
                    let isPendingConf = st === 'pending_confirmation';
                    let stColor = isCompleted ? '#2ed573' : (isCancelled ? '#ff4757' : (isProg ? '#1e90ff' : (isPendingConf ? '#f59e0b' : '#f1c40f')));
                    
                    if (!isCancelled) {
                        if(b.date === today) todayCnt++; 
                    }
                    if (isCompleted) {
                        const revVal = toAdminBaseAmount(b.price, b.currency);
                        tRev += revVal;
                        if(b.date === today) todayRev += revVal;
                    }
                    
                    let groupBadge = (b.isGroupBooking || isPendingConf)
                        ? `<span style="background:rgba(245,158,11,0.2); border:1px solid #f59e0b; color:#d97706; padding:2px 8px; border-radius:10px; font-size:0.75rem; font-weight:700; margin-left:6px;">👥 Групповая (${esc(b.groupIndex || '3-4')} чел) — Позвонить!</span>`
                        : '';

                    const waCleanPhone = (window.BarberMobileBridge && window.BarberMobileBridge.normalizeWhatsAppPhone)
                        ? window.BarberMobileBridge.normalizeWhatsAppPhone(b.phone || '')
                        : '';
                    const _ai = adminI18n[currentAdminLang] || adminI18n.ru;
                    const payOptHtml = isCompleted
                        ? `<select onchange="setAdminBookingPayment('${esc(b.id)}', this.value)" style="background:var(--bg-dark); border:1px solid var(--border); padding:6px 8px; border-radius:8px; font-size:0.8rem; font-weight:700; cursor:pointer;"><option value="cash" ${(b.paymentMethod || 'cash') === 'cash' ? 'selected' : ''}>${esc(_ai.pay_cash || 'Наличные')}</option><option value="transfer" ${b.paymentMethod === 'transfer' ? 'selected' : ''}>${esc(_ai.pay_transfer || 'Перевод')}</option><option value="card" ${b.paymentMethod === 'card' ? 'selected' : ''}>${esc(_ai.pay_card || 'Карта')}</option></select>`
                        : '';
                    if (isCompleted) {
                        const pm = ['cash', 'transfer', 'card'].includes(b.paymentMethod) ? b.paymentMethod : 'cash';
                        payTotals[pm] += toAdminBaseAmount(b.price, b.currency);
                    }
                    list.innerHTML += `<div class="booking-item" style="${isCancelled ? 'opacity: 0.5;' : ''} align-items: stretch; flex-direction: column;"><div style="display: flex; justify-content: space-between; align-items: flex-start;"><div class="booking-details" style="flex: 1;"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 5px; flex-wrap:wrap; gap:6px;"><div style="display:flex; align-items:center;"><h4 style="margin:0;">${esc(b.date)} в ${esc(b.time)}</h4>${groupBadge}</div><select onchange="updateBookingStatus('${esc(b.id)}', this.value)" style="background:var(--bg-dark); color:${stColor}; border:1px solid var(--border); padding:4px 8px; border-radius:6px; outline:none; font-size:0.85rem; font-weight:600; cursor:pointer;"><option value="pending_confirmation" style="color:#f59e0b;" ${st === 'pending_confirmation' ? 'selected' : ''}>⏳ Требует звонка</option><option value="pending" style="color:#f1c40f;" ${st === 'pending' || st === 'confirmed' ? 'selected' : ''}>🟡 Ожидается</option><option value="in_progress" style="color:#1e90ff;" ${st === 'in_progress' ? 'selected' : ''}>🔵 В кресле</option><option value="completed" style="color:#2ed573;" ${st === 'completed' ? 'selected' : ''}>🟢 Завершено</option><option value="cancelled" style="color:#ff4757;" ${st === 'cancelled' ? 'selected' : ''}>🔴 Отменено</option></select></div><p><strong style="color: var(--text-main);">КЛИЕНТ:</strong> ${esc(b.name)} (${esc(b.phone || '—')})</p><p><strong style="color: var(--text-main);">УСЛУГА:</strong> ${esc(b.service)} - ${fmtAdminPrice(b.price, b.currency)}</p><p><strong style="color: var(--text-main);">МАСТЕР:</strong> ${esc(b.masterName || 'Любой')}</p></div><div style="display: flex; flex-direction: column; justify-content: flex-end; margin-left: 15px; gap: 6px;">${payOptHtml}${waCleanPhone ? `<button type="button" class="btn-outline" style="padding:7px 10px; font-size:0.8rem; border-color:#16a34a; color:#15803d; font-weight:700; white-space:nowrap;" onclick="openAdminBookingWhatsApp('${esc(b.id)}')">💬 WhatsApp</button>` : ''}<button class="btn-danger" onclick="deleteBooking('${esc(b.id)}')">${esc(_ai.btn_delete || 'Удалить')}</button></div></div></div>`;
                });
            }

            let eRev = document.getElementById('stat-total-rev'); if(eRev) eRev.innerText = fmtAdminPrice(tRev);
            let eTodRev = document.getElementById('stat-today-rev'); if(eTodRev) eTodRev.innerText = fmtAdminPrice(todayRev);
            let eCnt = document.getElementById('stat-today-count'); if(eCnt) eCnt.innerText = todayCnt;
            let eTotClass = document.getElementById('stat-total-count'); if(eTotClass) eTotClass.innerText = realBookings.length;
            const payBox = document.getElementById('admin-payment-breakdown');
            if (payBox) {
                payBox.innerHTML = `<span class="pay-chip">Наличные <b>${fmtAdminPrice(payTotals.cash)}</b></span><span class="pay-chip">Перевод <b>${fmtAdminPrice(payTotals.transfer)}</b></span><span class="pay-chip">Карта <b>${fmtAdminPrice(payTotals.card)}</b></span>`;
            }

            renderSalaries(bookings, masters);
            renderProductsList(products);
            renderMastersList(masters);
            renderAdminReviews(reviews);
            renderServicesEditor(services);
            renderManualOptions(services, masters);
            renderCalendarGrid(bookings);
            renderCharts(bookings);
            renderClientsTab(bookings);
            lucide.createIcons();
            updateNotifButton();
        }


        document.addEventListener('DOMContentLoaded', initAdmin);

        function showAdminNotice(msg, isError) {
            const old = document.getElementById('admin-inline-toast');
            if (old) old.remove();
            const el = document.createElement('div');
            el.id = 'admin-inline-toast';
            el.textContent = msg;
            el.style.cssText = `position:fixed; bottom:84px; right:20px; z-index:99999; background:${isError ? '#c13515' : '#0f172a'}; color:#ffffff; padding:11px 16px; border-radius:12px; font-size:0.86rem; font-weight:700; box-shadow:0 10px 28px rgba(15,23,42,0.22);`;
            document.body.appendChild(el);
            setTimeout(() => { if (el.parentElement) el.remove(); }, 2600);
        }

        function toggleAdminMoreMenu(ev) {
            if (ev) ev.stopPropagation();
            const wrap = document.getElementById('admin-more-wrap');
            const btn = document.getElementById('admin-more-btn');
            const menu = document.getElementById('admin-more-menu');
            if (!wrap || !btn || !menu) return;
            const willOpen = !wrap.classList.contains('open');
            wrap.classList.toggle('open', willOpen);
            if (willOpen) {
                const rect = btn.getBoundingClientRect();
                const menuW = 220;
                const left = Math.max(12, Math.min(window.innerWidth - menuW - 12, rect.right - menuW));
                const top = Math.min(window.innerHeight - 210, rect.bottom + 8);
                menu.style.left = left + 'px';
                menu.style.top = top + 'px';
                if (window.lucide) try { lucide.createIcons(); } catch (_) {}
            }
        }
        document.addEventListener('click', (ev) => {
            const wrap = document.getElementById('admin-more-wrap');
            if (wrap && !wrap.contains(ev.target)) wrap.classList.remove('open');
        });
        window.addEventListener('scroll', () => {
            const wrap = document.getElementById('admin-more-wrap');
            if (wrap) wrap.classList.remove('open');
        }, { passive: true });
        window.addEventListener('resize', () => {
            const wrap = document.getElementById('admin-more-wrap');
            if (wrap) wrap.classList.remove('open');
        }, { passive: true });

        function confirmOwnerLogout() {
            if (typeof showCustomConfirm === 'function') {
                showCustomConfirm('Выйти из аккаунта салона?', () => logoutOwnerAccount());
            } else if (confirm('Выйти из аккаунта салона?')) {
                logoutOwnerAccount();
            }
        }

        function switchAdminTab(tabName, element) {
            document.querySelectorAll('.admin-header .tab').forEach(t => t.classList.remove('active'));
            const moreWrap = document.getElementById('admin-more-wrap');
            const moreBtn = document.getElementById('admin-more-btn');
            if (moreWrap) moreWrap.classList.remove('open');
            const secondaryTabs = ['stats', 'products', 'reviews', 'coworking'];
            if (element && !secondaryTabs.includes(tabName)) {
                element.classList.add('active');
            } else {
                const topMatch = document.querySelector(`.admin-header .tab[onclick*="switchAdminTab('${tabName}'"]`);
                if (topMatch) topMatch.classList.add('active');
            }
            if (moreBtn && secondaryTabs.includes(tabName)) {
                moreBtn.classList.add('active');
            }
            document.querySelectorAll('.admin-bnav-btn').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-admin-tab') === tabName);
            });
            if (typeof window.syncGlisseSidebarActive === 'function') {
                window.syncGlisseSidebarActive(tabName);
            }
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            const target = document.getElementById(`admin-tab-${tabName}`);
            if (target) target.classList.add('active');
            if (tabName === 'stats') renderCharts(store.bookings);
            if (tabName === 'settings') renderSettingsTab();
            if (tabName === 'coworking') renderCoworkingTab();
        }

        function toggleCoworkingForm(enabled) {
            const form = document.getElementById('coworking-form-fields');
            if (form) form.style.display = enabled ? 'block' : 'none';
            updateCoworkingPreview();
        }

        function updateCoworkingPreview() {
            const name = store.settings.shopName || document.getElementById('set_shop_name')?.value || 'Ваш барбершоп';
            const addr = store.settings.address || 'Бишкек, адрес салона';
            const count = document.getElementById('coworking_count')?.value || 2;
            const hour = document.getElementById('coworking_price_hour')?.value || 150;
            const day = document.getElementById('coworking_price_day')?.value || 900;

            const nameEl = document.getElementById('cw-prev-name');
            if (nameEl) nameEl.textContent = name;
            const addrEl = document.getElementById('cw-prev-address');
            if (addrEl) addrEl.textContent = addr;
            const prcEl = document.getElementById('cw-prev-price');
            if (prcEl) prcEl.textContent = `${fmtAdminPrice(hour)} / час`;
            const dayEl = document.getElementById('cw-prev-day');
            if (dayEl) dayEl.textContent = `${fmtAdminPrice(day)} / день`;

            const perks = [];
            if (document.getElementById('cw_perk_sink')?.checked) perks.push('Мойка головы');
            if (document.getElementById('cw_perk_sterilizer')?.checked) perks.push('Стерилизатор');
            if (document.getElementById('cw_perk_light')?.checked) perks.push('Свет/Фото');
            if (document.getElementById('cw_perk_towels')?.checked) perks.push('Полотенца');
            if (document.getElementById('cw_perk_coffee')?.checked) perks.push('Чай/Кофе');
            if (document.getElementById('cw_perk_parking')?.checked) perks.push('Парковка');

            const perksBox = document.getElementById('cw-prev-perks');
            if (perksBox) {
                perksBox.innerHTML = perks.map(p => `<span style="font-size:11px; background:#f1f5f9; padding:2px 7px; border-radius:6px; color:#334155;">✓ ${p}</span>`).join('');
            }
        }

        async function renderCoworkingTab() {
            let set = await window.appDB.getSettings();
            Object.assign(store.settings, set);
            const cw = set.chairRent || {};

            const enabledCb = document.getElementById('coworking_enabled');
            if (enabledCb) {
                enabledCb.checked = Boolean(cw.enabled);
                toggleCoworkingForm(enabledCb.checked);
            }

            if (document.getElementById('coworking_count')) document.getElementById('coworking_count').value = cw.count || 2;
            if (document.getElementById('coworking_price_hour')) document.getElementById('coworking_price_hour').value = cw.priceHour || 150;
            if (document.getElementById('coworking_price_day')) document.getElementById('coworking_price_day').value = cw.priceDay || 900;
            if (document.getElementById('coworking_phone')) {
                document.getElementById('coworking_phone').value = cw.contactPhone || set.phone || '';
            }
            if (document.getElementById('coworking_rules')) document.getElementById('coworking_rules').value = cw.rules || '';

            const pList = cw.perks || ['Мойка головы', 'Стерилизатор', 'Кольцевой свет', 'Полотенца', 'Чай / Кофе / Wi-Fi'];
            if (document.getElementById('cw_perk_sink')) document.getElementById('cw_perk_sink').checked = pList.some(p => p.includes('Мойка'));
            if (document.getElementById('cw_perk_sterilizer')) document.getElementById('cw_perk_sterilizer').checked = pList.some(p => p.includes('Стерилизатор'));
            if (document.getElementById('cw_perk_light')) document.getElementById('cw_perk_light').checked = pList.some(p => p.includes('свет') || p.includes('Свет') || p.includes('Фото'));
            if (document.getElementById('cw_perk_towels')) document.getElementById('cw_perk_towels').checked = pList.some(p => p.includes('Полотенца') || p.includes('воротнички'));
            if (document.getElementById('cw_perk_coffee')) document.getElementById('cw_perk_coffee').checked = pList.some(p => p.includes('Чай') || p.includes('Кофе') || p.includes('кофе'));
            if (document.getElementById('cw_perk_parking')) document.getElementById('cw_perk_parking').checked = pList.some(p => p.includes('Парковка'));

            updateCoworkingPreview();
        }

        async function saveCoworkingSettings(btn) {
            const enabled = Boolean(document.getElementById('coworking_enabled')?.checked);
            const count = parseInt(document.getElementById('coworking_count')?.value) || 1;
            const priceHour = parseInt(document.getElementById('coworking_price_hour')?.value) || 150;
            const priceDay = parseInt(document.getElementById('coworking_price_day')?.value) || 900;
            const contactPhone = (document.getElementById('coworking_phone')?.value || store.settings.phone || '').trim();
            const rules = (document.getElementById('coworking_rules')?.value || '').trim();

            const perks = [];
            if (document.getElementById('cw_perk_sink')?.checked) perks.push('Мойка головы');
            if (document.getElementById('cw_perk_sterilizer')?.checked) perks.push('Стерилизатор');
            if (document.getElementById('cw_perk_light')?.checked) perks.push('Кольцевой свет');
            if (document.getElementById('cw_perk_towels')?.checked) perks.push('Полотенца');
            if (document.getElementById('cw_perk_coffee')?.checked) perks.push('Чай / Кофе / Wi-Fi');
            if (document.getElementById('cw_perk_parking')?.checked) perks.push('Парковка');

            const chairRentObj = {
                enabled: enabled,
                count: count,
                priceHour: priceHour,
                priceDay: priceDay,
                currency: 'сом',
                contactPhone: contactPhone,
                rules: rules,
                perks: perks,
                updatedAt: new Date().toISOString()
            };

            store.settings.chairRent = chairRentObj;
            await window.appDB.saveSettings(store.settings);
            try {
                localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
            } catch (e) {}

            // Also sync to BarberMobileBridge custom location ONLY when valid coordinates exist (avoid NaN pins!)
            if (window.BarberMobileBridge && window.BarberMobileBridge.saveBarbershopLocation) {
                try {
                    const tid = String(window.appDB.tenantId);
                    let targetLocId = tid;
                    const tenants = await getVerifiedGlobalTenants();
                    const myT = Array.isArray(tenants) ? tenants.find(t => String(t.id) === tid) : null;
                    if (myT && myT.catalogId) targetLocId = String(myT.catalogId);
                    const allLocs = window.BarberMobileBridge.getCustomLocationsLocal() || {};
                    const allCatalog = [
                        ...(Array.isArray(window.BARBERSHOPS_DATA) ? window.BARBERSHOPS_DATA : []),
                        ...(Array.isArray(window.BARBERSHOPS_UZ_DATA) ? window.BARBERSHOPS_UZ_DATA : []),
                        ...(Array.isArray(window.BARBERSHOPS_KZ_DATA) ? window.BARBERSHOPS_KZ_DATA : [])
                    ];
                    const catMatch = allCatalog.find(b => String(b.id) === targetLocId || (b.tenantId && String(b.tenantId) === tid));
                    const baseLoc = allLocs[targetLocId] || allLocs[tid] || catMatch || {};
                    const latNum = parseFloat(baseLoc.lat ?? store.settings.lat);
                    const lonNum = parseFloat(baseLoc.lon ?? baseLoc.lng ?? store.settings.lon);
                    if (isFinite(latNum) && isFinite(lonNum) && (latNum !== 0 || lonNum !== 0)) {
                        await window.BarberMobileBridge.saveBarbershopLocation(targetLocId, {
                            ...baseLoc,
                            tenantId: tid,
                            lat: latNum,
                            lon: lonNum,
                            city: store.settings.city || baseLoc.city || 'Бишкек',
                            address: store.settings.address || baseLoc.address || 'Адрес указан на карте',
                            hours: baseLoc.hours || `${store.settings.openTime || '10:00'} - ${store.settings.closeTime || '21:00'}`,
                            chairRent: chairRentObj,
                            name: store.settings.shopName || baseLoc.name,
                            phone: contactPhone || baseLoc.phone || store.settings.phone || ''
                        });
                    }
                } catch(e) {}
            }

            const statusEl = document.getElementById('cw-save-status');
            if (statusEl) {
                statusEl.textContent = enabled 
                    ? '✓ Свободные кресла опубликованы на карте коворкинга!' 
                    : '✓ Аренда кресел отключена';
                statusEl.style.display = 'inline';
                setTimeout(() => { statusEl.style.display = 'none'; }, 3000);
            }
        }

        async function changeProductCount(id, delta) {
            let p = store.products.find(x => String(x.id) === String(id));
            if (p) { p.count = Math.max(0, (Number(p.count) || 0) + delta); await window.appDB.saveProducts(store.products); }
        }

        function toggleProductPanel(panelId) {
            let el = document.getElementById(panelId);
            if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
        }

        async function addProductToBooking(bookingId) {
            let selEl = document.getElementById('prod_sel_' + bookingId);
            if (!selEl) return;
            let prodId = selEl.value;
            let prod = store.products.find(p => String(p.id) === String(prodId));
            if (!prod) return;
            if ((Number(prod.count) || 0) <= 0) { alert('Товар закончился на складе!'); return; }

            prod.count = Math.max(0, (Number(prod.count) || 0) - 1);
            await window.appDB.saveProducts(store.products);

            const purchaseItem = {
                id: prod.id,
                name: prod.name,
                sellPrice: Number(prod.sellPrice) || 0,
                buyPrice: Number(prod.buyPrice) || 0,
                currency: prod.currency || (store.settings && store.settings.currency) || 'KGS'
            };

            if (window.appDB && window.appDB.mutateBooking) {
                store.bookings = await window.appDB.mutateBooking(bookingId, (cur) => ({
                    ...cur,
                    purchases: [...(Array.isArray(cur.purchases) ? cur.purchases : []), purchaseItem]
                }));
            } else {
                let bIdx = store.bookings.findIndex(b => String(b.id) === String(bookingId));
                if (bIdx !== -1) {
                    if (!store.bookings[bIdx].purchases) store.bookings[bIdx].purchases = [];
                    store.bookings[bIdx].purchases.push(purchaseItem);
                    await window.appDB.saveBookings(store.bookings);
                }
            }
        }

        // Устанавливает значение в <select> часов; если такого варианта нет (старое значение) — добавляет его
        function setTimeSelectValue(selId, value, fallback) {
            const el = document.getElementById(selId);
            if (!el) return;
            const v = (value && /^\d{1,2}:\d{2}$/.test(value)) ? value.padStart(5, '0') : fallback;
            if (el.tagName === 'SELECT' && !Array.from(el.options).some(o => o.value === v)) {
                const opt = document.createElement('option');
                opt.value = v; opt.textContent = v;
                el.appendChild(opt);
            }
            el.value = v;
        }

        // ═══ PORTFOLIO GALLERY ═══
        const ADMIN_PORTFOLIO_MAX = 8;
        function compressAdminPortfolioFile(file) {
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

        function renderAdminPortfolioEditor() {
            const grid = document.getElementById('admin-portfolio-grid');
            const cnt = document.getElementById('admin-portfolio-count');
            if (!grid) return;
            const list = Array.isArray(store.settings && store.settings.portfolio) ? store.settings.portfolio : [];
            if (cnt) cnt.textContent = `${list.length} / ${ADMIN_PORTFOLIO_MAX}`;
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            if (!list.length) {
                grid.innerHTML = '<div class="portfolio-empty">Добавьте фото работ — клиенты выбирают глазами</div>';
                return;
            }
            grid.innerHTML = list.map(p => `<div class="pf-item"><img src="${esc(safeMediaUrl(p.url))}" alt=""><button type="button" class="pf-del" onclick="deleteAdminPortfolioPhoto('${esc(p.id)}')" aria-label="Удалить"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>`).join('');
        }

        window.handleAdminPortfolioUpload = async function (input) {
            if (!input || !input.files) return;
            const current = Array.isArray(store.settings.portfolio) ? store.settings.portfolio.slice() : [];
            const files = Array.from(input.files).slice(0, ADMIN_PORTFOLIO_MAX - current.length);
            if (!files.length) { alert(`Максимум ${ADMIN_PORTFOLIO_MAX} фото.`); input.value = ''; return; }
            for (let i = 0; i < files.length; i++) {
                try {
                    const url = await compressAdminPortfolioFile(files[i]);
                    current.push({ id: 'p_' + Date.now() + '_' + i, url });
                } catch (e) {}
            }
            store.settings.portfolio = current.slice(0, ADMIN_PORTFOLIO_MAX);
            await window.appDB.saveSettings(store.settings);
            try { localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings)); } catch (e) {}
            input.value = '';
            renderAdminPortfolioEditor();
        };

        window.deleteAdminPortfolioPhoto = async function (photoId) {
            store.settings.portfolio = (Array.isArray(store.settings.portfolio) ? store.settings.portfolio : []).filter(p => String(p.id) !== String(photoId));
            await window.appDB.saveSettings(store.settings);
            try { localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings)); } catch (e) {}
            renderAdminPortfolioEditor();
        };

        // SETTINGS & SCHEDULE
        async function renderSettingsTab() {
            // Render QR immediately so it never waits on cloud round-trips
            generateQR();
            let set = await window.appDB.getSettings();
            Object.assign(store.settings, set);
            renderAdminPortfolioEditor();
            setTimeSelectValue('set_open', set.openTime, '10:00');
            setTimeSelectValue('set_close', set.closeTime, '21:00');
            const tgTokInput = document.getElementById('set_tg_token');
            if (tgTokInput) {
                tgTokInput.value = '';
                tgTokInput.placeholder = (set.telegram_connected || set.telegram_chat_id) ? 'Сохранено безопасно на сервере' : 'Токен бота (сохраняется на сервере)';
            }
            if(set.telegram_bot_name) localStorage.setItem('telegram_bot_name', set.telegram_bot_name);
            if(document.getElementById('set_shop_name')) document.getElementById('set_shop_name').value = set.shopName || '';
            if(document.getElementById('sms_eskiz_email')) document.getElementById('sms_eskiz_email').value = set.sms_eskiz_email || '';
            if(document.getElementById('sms_eskiz_password')) {
                document.getElementById('sms_eskiz_password').value = '';
                document.getElementById('sms_eskiz_password').placeholder = set.sms_eskiz_configured ? '•••••••• (сохранён на сервере)' : '••••••••';
            }
            if(document.getElementById('sms_template')) document.getElementById('sms_template').value = set.sms_template || 'Hurmatli {name}! Ertaga {time} da {master} bilan uchrashuvingiz bor.';
            
            const des = set.design || {};
            if(document.getElementById('set_theme_color')) {
                document.getElementById('set_theme_color').value = (des.accentColor && des.accentColor !== '#ffffff') ? des.accentColor : '#2563eb';
            }
            if(document.getElementById('set_show_ai')) document.getElementById('set_show_ai').checked = des.hideAi !== true;
            if(document.getElementById('set_show_stats')) document.getElementById('set_show_stats').checked = des.hideStats !== true;
            if(document.getElementById('set_show_reviews')) document.getElementById('set_show_reviews').checked = des.hideReviews !== true;
            
            let tenants = await window.appDB.getGlobalTenants();
            let myT = tenants.find(t => String(t.id) === String(window.appDB.tenantId));
            if(myT) {
                let emEl = document.getElementById('set_new_email');
                let pinEl = document.getElementById('set_new_pin');
                if(emEl) emEl.value = myT.id || (window.appDB && window.appDB.tenantId) || '';
                if(pinEl && !pinEl.value) pinEl.value = myT.pin || '';
                if (!set.shopName && myT.shopName) {
                    set.shopName = myT.shopName;
                    store.settings.shopName = myT.shopName;
                    if (document.getElementById('set_shop_name')) document.getElementById('set_shop_name').value = myT.shopName;
                }
                if (myT.catalogId && Array.isArray(window.BARBERSHOPS_DATA)) {
                    const catShop = window.BARBERSHOPS_DATA.find(b => String(b.id) === String(myT.catalogId));
                    if (catShop) {
                        if (!set.city) set.city = catShop.city || 'Бишкек';
                        if (!set.address) set.address = catShop.address || '';
                        if (!set.lat) set.lat = catShop.lat;
                        if (!set.lon) set.lon = catShop.lon;
                        Object.assign(store.settings, set);
                    }
                }
            }

            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            const dDates = Array.isArray(set.disabledDates) ? set.disabledDates : (store.disabledDates || []);
            store.disabledDates = dDates;
            store.settings.disabledDates = dDates;
            const dListEl = document.getElementById('disabled-dates-list');
            if (dListEl) {
                dListEl.innerHTML = dDates.map(d => `<span class="tag">${esc(d)} <button onclick="removeDisabledDate('${esc(d)}')">&times;</button></span>`).join('');
            }
            
            // Restore Telegram wizard state safely
            try { tgRestoreWizardState(); } catch (e) { console.warn('tgRestoreWizardState error:', e); }
            try { refreshAdminWebPushStatus(); } catch (_) {}
            
            // Generate QR code for booking link
            generateQR();

            // Initialize Interactive Geolocation Map Pin ("Точка на карте")
            setTimeout(() => initAdminLocationMap(set), 150);
        }

        // ═══ WEB PUSH NOTIFICATIONS ═══
        async function refreshAdminWebPushStatus() {
            const statusEl = document.getElementById('webpush-status');
            const iosHintEl = document.getElementById('webpush-ios-hint');
            const enableBtn = document.getElementById('webpush-enable-btn');
            const testBtn = document.getElementById('webpush-test-btn');
            const disableBtn = document.getElementById('webpush-disable-btn');
            if (!statusEl || !window.BarberMobileBridge || !window.BarberMobileBridge.getWebPushStatus) return;

            const tenantId = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
            const status = await window.BarberMobileBridge.getWebPushStatus(tenantId);

            if (iosHintEl) {
                iosHintEl.style.display = status.needsHomeScreen ? 'block' : 'none';
            }

            if (status.needsHomeScreen) {
                statusEl.style.background = 'rgba(245, 158, 11, 0.1)';
                statusEl.style.borderColor = 'rgba(245, 158, 11, 0.35)';
                statusEl.style.color = '#fbbf24';
                statusEl.textContent = '📱 На iPhone откройте админку через «На экран Домой» для получения Push.';
                if (enableBtn) enableBtn.style.display = 'none';
                if (testBtn) testBtn.style.display = 'none';
                if (disableBtn) disableBtn.style.display = 'none';
                return;
            }

            if (!status.supported) {
                statusEl.style.background = 'rgba(239, 68, 68, 0.1)';
                statusEl.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                statusEl.style.color = '#f87171';
                statusEl.textContent = '⚠️ Этот браузер не поддерживает Web Push.';
                if (enableBtn) enableBtn.style.display = 'none';
                if (testBtn) testBtn.style.display = 'none';
                if (disableBtn) disableBtn.style.display = 'none';
                return;
            }

            if (status.permission === 'denied') {
                statusEl.style.background = 'rgba(239, 68, 68, 0.1)';
                statusEl.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                statusEl.style.color = '#f87171';
                statusEl.textContent = '🔕 Уведомления запрещены в настройках браузера. Разрешите их в настройках сайта.';
                if (enableBtn) enableBtn.style.display = 'inline-flex';
                if (testBtn) testBtn.style.display = 'none';
                if (disableBtn) disableBtn.style.display = 'none';
                return;
            }

            if (status.subscribed && status.serverCount > 0) {
                statusEl.style.background = 'rgba(34, 197, 94, 0.12)';
                statusEl.style.borderColor = 'rgba(34, 197, 94, 0.35)';
                statusEl.style.color = '#4ade80';
                statusEl.textContent = `✅ Push-уведомления включены (подключено устройств: ${status.serverCount}).`;
                if (enableBtn) enableBtn.style.display = 'none';
                if (testBtn) testBtn.style.display = 'inline-flex';
                if (disableBtn) disableBtn.style.display = 'inline-flex';
            } else {
                statusEl.style.background = 'rgba(255,255,255,0.04)';
                statusEl.style.borderColor = 'var(--border)';
                statusEl.style.color = 'var(--text-muted)';
                statusEl.textContent = '⭕ Уведомления на этом устройстве ещё не включены.';
                if (enableBtn) enableBtn.style.display = 'inline-flex';
                if (testBtn) testBtn.style.display = status.serverCount > 0 ? 'inline-flex' : 'none';
                if (disableBtn) disableBtn.style.display = 'none';
            }
        }

        async function enableAdminWebPush(btn) {
            const statusEl = document.getElementById('webpush-status');
            if (!window.BarberMobileBridge || !window.BarberMobileBridge.subscribeWebPush) return;
            const origText = btn ? btn.textContent : '';
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Подключаем...'; }
            try {
                const tenantId = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
                const res = await window.BarberMobileBridge.subscribeWebPush(tenantId, 'owner');
                if (res && res.ok) {
                    await refreshAdminWebPushStatus();
                } else if (statusEl) {
                    const reasonMap = {
                        ios_home_screen_required: '📱 На iPhone сначала добавьте страницу «На экран Домой».',
                        permission_denied: '🔕 Доступ к уведомлениям отклонён в браузере.',
                        permission_default: 'ℹ️ Вы не подтвердили разрешение на уведомления.',
                        auth_required: '🔐 Войдите в админку через Google/Email или обновите страницу.'
                    };
                    statusEl.style.background = 'rgba(239, 68, 68, 0.1)';
                    statusEl.style.color = '#f87171';
                    statusEl.textContent = reasonMap[res && res.reason] || ('❌ Ошибка подключения: ' + ((res && res.reason) || 'unknown'));
                }
            } finally {
                if (btn) { btn.disabled = false; btn.textContent = origText; }
            }
        }

        async function sendTestAdminWebPush(btn) {
            const statusEl = document.getElementById('webpush-status');
            const origText = btn ? btn.textContent : '';
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Отправка...'; }
            try {
                const tenantId = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
                const { res, data } = await apiAuthPost('/api/push/test', { tenantId });
                if (res.ok && data && data.ok) {
                    if (statusEl) {
                        statusEl.style.background = 'rgba(34, 197, 94, 0.12)';
                        statusEl.style.color = '#4ade80';
                        statusEl.textContent = data.sent > 0
                            ? `🔔 Тест отправлен на ${data.sent} из ${data.total} устройств!`
                            : '⚠️ Подписки найдены, но доставка не подтвердилась. Переподключите устройство.';
                    }
                } else if (statusEl) {
                    statusEl.textContent = '❌ Не удалось отправить тест: ' + ((data && data.error) || 'error');
                }
            } catch (e) {
                if (statusEl) statusEl.textContent = '❌ Ошибка сети при отправке теста.';
            } finally {
                if (btn) { btn.disabled = false; btn.textContent = origText; }
            }
        }

        async function disableAdminWebPush(btn) {
            if (!window.BarberMobileBridge || !window.BarberMobileBridge.unsubscribeWebPush) return;
            const origText = btn ? btn.textContent : '';
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Отключаем...'; }
            try {
                const tenantId = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
                await window.BarberMobileBridge.unsubscribeWebPush(tenantId);
                await refreshAdminWebPushStatus();
            } finally {
                if (btn) { btn.disabled = false; btn.textContent = origText; }
            }
        }

        // ═══ QR CODE FUNCTIONS ═══
        let _adminQrRetryCount = 0;
        let _adminQrFallbackLoading = false;

        function generateQR() {
            const bookingUrl = getBookingUrl();
            if (!bookingUrl) return false;

            const mbLink = document.getElementById('my-booking-link');
            if (mbLink && !mbLink.textContent.trim()) {
                mbLink.href = bookingUrl;
                mbLink.innerText = bookingUrl;
            }

            if (typeof window.qrcode !== 'function') {
                if (_adminQrRetryCount < 16) {
                    _adminQrRetryCount++;
                    if (_adminQrRetryCount === 2 && !_adminQrFallbackLoading) {
                        _adminQrFallbackLoading = true;
                        const s = document.createElement('script');
                        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
                        s.async = true;
                        s.onload = () => generateQR();
                        document.head.appendChild(s);
                    }
                    setTimeout(() => generateQR(), 250);
                }
                return false;
            }
            
            try {
                const qr = window.qrcode(0, 'M');
                qr.addData(bookingUrl);
                qr.make();
                
                const canvas = document.getElementById('qr-canvas');
                if (!canvas) return false;
                const moduleCount = qr.getModuleCount();
                const quiet = 2;
                const totalModules = moduleCount + quiet * 2;
                const scale = Math.max(4, Math.floor(400 / totalModules));
                const pxSize = totalModules * scale;

                canvas.width = pxSize;
                canvas.height = pxSize;
                canvas.style.width = '200px';
                canvas.style.height = '200px';
                canvas.style.display = 'block';
                canvas.style.imageRendering = 'pixelated';

                const ctx = canvas.getContext('2d');
                // White background with clean quiet zone
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, pxSize, pxSize);
                
                // Crisp integer-aligned QR modules
                ctx.fillStyle = '#06141B';
                for (let row = 0; row < moduleCount; row++) {
                    for (let col = 0; col < moduleCount; col++) {
                        if (qr.isDark(row, col)) {
                            ctx.fillRect((col + quiet) * scale, (row + quiet) * scale, scale, scale);
                        }
                    }
                }
                canvas.dataset.qrReady = '1';
                _adminQrRetryCount = 0;
                return true;
            } catch(e) {
                console.warn('QR generation failed', e);
                return false;
            }
        }
        window.generateQR = generateQR;

        function getBookingUrl() {
            const tenantId = window.appDB.tenantId;
            if (window.BarberMobileBridge && window.BarberMobileBridge.getUniversalBookLink) {
                return window.BarberMobileBridge.getUniversalBookLink(tenantId, false);
            }
            const path = window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/'));
            return `${window.location.origin}${path}/book.html?id=${encodeURIComponent(tenantId)}`;
        }

        // ═══ INTERACTIVE GEOLOCATION PIN ("ТОЧКА НА КАРТЕ") & LOGOUT ═══
        let adminLocMap = null;
        let adminLocMarker = null;

        function initAdminLocationMap(settingsObj) {
            const mapContainer = document.getElementById('admin-location-map');
            if (!mapContainer || typeof L === 'undefined') return;

            const set = settingsObj || store.settings || {};
            const customLocs = window.BarberMobileBridge ? window.BarberMobileBridge.getCustomLocationsLocal() : {};
            const savedLoc = customLocs[window.appDB.tenantId] || {};

            const initLat = parseFloat(set.lat || savedLoc.lat) || 42.8746;
            const initLon = parseFloat(set.lon || savedLoc.lon) || 74.5698;

            const latInput = document.getElementById('pin_shop_lat');
            const lonInput = document.getElementById('pin_shop_lon');
            const cityInput = document.getElementById('pin_shop_city');
            const addrInput = document.getElementById('pin_shop_address');

            if (latInput) latInput.value = initLat.toFixed(6);
            if (lonInput) lonInput.value = initLon.toFixed(6);
            if (cityInput) cityInput.value = set.city || savedLoc.city || 'Бишкек';
            if (addrInput) addrInput.value = set.address || savedLoc.address || '';

            if (!adminLocMap) {
                adminLocMap = L.map('admin-location-map').setView([initLat, initLon], 15);
                L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=ru', {
                    subdomains: ['0', '1', '2', '3'],
                    maxZoom: 20,
                    attribution: '&copy; Google Maps'
                }).addTo(adminLocMap);

                adminLocMarker = L.marker([initLat, initLon], { draggable: true }).addTo(adminLocMap);
                adminLocMarker.bindPopup('<b>📍 Перетащите маркер</b><br>в точную точку вашего барбершопа').openPopup();

                adminLocMarker.on('dragend', function (e) {
                    const pos = e.target.getLatLng();
                    if (latInput) latInput.value = pos.lat.toFixed(6);
                    if (lonInput) lonInput.value = pos.lng.toFixed(6);
                });

                adminLocMap.on('click', function (e) {
                    adminLocMarker.setLatLng(e.latlng);
                    if (latInput) latInput.value = e.latlng.lat.toFixed(6);
                    if (lonInput) lonInput.value = e.latlng.lng.toFixed(6);
                });
            } else {
                adminLocMap.invalidateSize();
                adminLocMap.setView([initLat, initLon], 15);
                if (adminLocMarker) adminLocMarker.setLatLng([initLat, initLon]);
            }
        }

        window.updateAdminPinFromInputs = function () {
            const lat = parseFloat(document.getElementById('pin_shop_lat')?.value);
            const lon = parseFloat(document.getElementById('pin_shop_lon')?.value);
            if (isFinite(lat) && isFinite(lon) && adminLocMap && adminLocMarker) {
                adminLocMarker.setLatLng([lat, lon]);
                adminLocMap.panTo([lat, lon]);
            }
        };

        window.detectAdminLocationGPS = function () {
            if (!navigator.geolocation) {
                alert('Геолокация не поддерживается вашим браузером');
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lon = pos.coords.longitude;
                    const latInput = document.getElementById('pin_shop_lat');
                    const lonInput = document.getElementById('pin_shop_lon');
                    if (latInput) latInput.value = lat.toFixed(6);
                    if (lonInput) lonInput.value = lon.toFixed(6);

                    if (adminLocMap && adminLocMarker) {
                        adminLocMarker.setLatLng([lat, lon]);
                        adminLocMap.flyTo([lat, lon], 17);
                    }
                },
                () => {
                    alert('Не удалось определить координаты по GPS. Разрешите доступ к геопозиции или перетащите маркер вручную.');
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        };

        window.saveAdminLocationCoordinates = async function (btnEl) {
            const lat = parseFloat(document.getElementById('pin_shop_lat')?.value);
            const lon = parseFloat(document.getElementById('pin_shop_lon')?.value);
            const city = (document.getElementById('pin_shop_city')?.value || 'Бишкек').trim();
            const address = (document.getElementById('pin_shop_address')?.value || 'Адрес указан на карте').trim();
            const shopName = (document.getElementById('set_shop_name')?.value || store.settings.shopName || `Барбершоп (${window.appDB.tenantId})`).trim();

            if (!isFinite(lat) || !isFinite(lon)) {
                alert('Пожалуйста, укажите корректные координаты широты и долготы');
                return;
            }

            if (btnEl) btnEl.disabled = true;

            store.settings.lat = lat;
            store.settings.lon = lon;
            store.settings.city = city;
            store.settings.address = address;
            await window.appDB.saveSettings(store.settings);

            if (window.BarberMobileBridge && window.BarberMobileBridge.saveBarbershopLocation) {
                const tid = String(window.appDB.tenantId);
                let targetLocId = tid;
                try {
                    const tenants = await getVerifiedGlobalTenants();
                    const myT = Array.isArray(tenants) ? tenants.find(t => String(t.id) === tid) : null;
                    if (myT && myT.catalogId) targetLocId = String(myT.catalogId);
                } catch (e) {}
                await window.BarberMobileBridge.saveBarbershopLocation(targetLocId, {
                    tenantId: tid,
                    name: shopName,
                    city: city,
                    address: address,
                    phone: store.settings.phone || '',
                    chairRent: store.settings.chairRent,
                    lat: lat,
                    lon: lon,
                    hours: `${store.settings.openTime || '10:00'} - ${store.settings.closeTime || '21:00'}`
                });
            }

            if (btnEl) btnEl.disabled = false;
            const statusEl = document.getElementById('pin-save-status');
            if (statusEl) {
                statusEl.style.display = 'block';
                statusEl.textContent = `✅ Координаты (${lat.toFixed(5)}, ${lon.toFixed(5)}) сохранены и опубликованы на общей карте клиентов barbermap_kg.html!`;
            }
        };

        window.logoutOwnerAccount = async function () {
            sessionStorage.removeItem('adminAuth');
            sessionStorage.removeItem('adminAuthTenantId');
            if (window.appDB && window.appDB.signOutAuth) {
                try { await window.appDB.signOutAuth(); } catch (_) {}
            }
            if (window.BarberMobileBridge) {
                await window.BarberMobileBridge.logout();
            } else {
                window.location.href = 'app.html?switch_role=1';
            }
        };

        function downloadQR() {
            const canvas = document.getElementById('qr-canvas');
            if (!canvas) return;
            if (canvas.dataset.qrReady !== '1') {
                generateQR();
            }
            if (canvas.dataset.qrReady !== '1') {
                alert('QR-код ещё загружается, попробуйте через секунду.');
                return;
            }
            
            // Create a crisp version for download
            const downloadCanvas = document.createElement('canvas');
            downloadCanvas.width = 460;
            downloadCanvas.height = 520;
            const ctx = downloadCanvas.getContext('2d');
            
            // White background with padding
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 460, 520);
            
            // Draw QR code centered without blur
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(canvas, 30, 30, 400, 400);
            
            // Add shop name text below
            const shopName = store.settings.shopName || 'Барбершоп';
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 22px Inter, Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(shopName, 230, 460);
            
            ctx.font = '14px Inter, Arial, sans-serif';
            ctx.fillStyle = '#666666';
            ctx.fillText('Сканируйте для записи', 230, 490);
            
            // Download
            const link = document.createElement('a');
            link.download = `QR_${window.appDB.tenantId}.png`;
            link.href = downloadCanvas.toDataURL('image/png');
            link.click();
        }

        function copyBookingLink() {
            const url = getBookingUrl();
            navigator.clipboard.writeText(url).then(() => {
                alert('✅ Ссылка скопирована!');
            }).catch(() => {
                // Fallback for older browsers
                const ta = document.createElement('textarea');
                ta.value = url;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                alert('✅ Ссылка скопирована!');
            });
        }
        async function saveSettings(btn) {
            const openVal = document.getElementById('set_open').value || '10:00';
            const closeVal = document.getElementById('set_close').value || '21:00';
            const BL = window.BookingLogic;
            if (BL) {
                const oM = BL.parseTimeToMinutes(openVal, 600);
                const cM = BL.parseTimeToMinutes(closeVal, 1260);
                const isOvernight = cM <= 4 * 60; // закрытие 00:00–04:00 = ночная смена
                if (!isOvernight && cM <= oM) {
                    alert('Время закрытия должно быть позже времени открытия!');
                    return;
                }
                if (!isOvernight && cM - oM < 60) {
                    alert('Рабочий день должен длиться минимум 1 час.');
                    return;
                }
            }
            store.settings.openTime = openVal;
            store.settings.closeTime = closeVal;
            const rawTgToken = (document.getElementById('set_tg_token')?.value || '').trim();
            const rawSmsEmail = document.getElementById('sms_eskiz_email') ? document.getElementById('sms_eskiz_email').value.trim() : '';
            const rawSmsPass = document.getElementById('sms_eskiz_password') ? document.getElementById('sms_eskiz_password').value : '';
            delete store.settings.telegram_bot_token;
            delete store.settings.sms_eskiz_password;
            if(document.getElementById('set_shop_name')) store.settings.shopName = document.getElementById('set_shop_name').value;
            if(document.getElementById('sms_eskiz_email')) store.settings.sms_eskiz_email = rawSmsEmail;
            if(document.getElementById('sms_template')) store.settings.sms_template = document.getElementById('sms_template').value;
            if (rawTgToken || rawSmsEmail || rawSmsPass) {
                try {
                    const secretPayload = { tenantId: String(window.appDB.tenantId || '') };
                    if (rawTgToken) secretPayload.telegramBotToken = rawTgToken;
                    if (rawSmsEmail) secretPayload.eskizEmail = rawSmsEmail;
                    if (rawSmsPass) secretPayload.eskizPassword = rawSmsPass;
                    const { data } = await apiAuthPost('/api/secrets/save', secretPayload);
                    if (data && data.ok && data.status) {
                        store.settings.telegram_connected = Boolean(data.status.telegramConnected);
                        if (data.status.telegramChatId) store.settings.telegram_chat_id = data.status.telegramChatId;
                        store.settings.sms_eskiz_configured = Boolean(data.status.eskizConfigured);
                    }
                    if (rawTgToken && document.getElementById('set_tg_token')) document.getElementById('set_tg_token').value = '';
                    if (rawSmsPass && document.getElementById('sms_eskiz_password')) document.getElementById('sms_eskiz_password').value = '';
                } catch (_) {}
            }
            
            try {
                await window.appDB.saveSettings(store.settings);
                localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));

                let tenants = await getVerifiedGlobalTenants();
                let myT = tenants.find(t => String(t.id) === String(window.appDB.tenantId));
                if(myT && store.settings.shopName) {
                    if (window.appDB.upsertGlobalTenant) {
                        await window.appDB.upsertGlobalTenant({ id: myT.id, shopName: store.settings.shopName });
                    } else {
                        myT.shopName = store.settings.shopName;
                        await window.appDB.saveGlobalTenants(tenants);
                    }
                    document.getElementById('header-shop-name').innerText = `— ${store.settings.shopName} (ID: ${myT.id})`;
                }

                // Обновляем часы работы и название на общей карте клиентов (точка салона)
                try {
                    const closeLabel = store.settings.closeTime === '24:00' ? '00:00' : store.settings.closeTime;
                    const hoursStr = `${store.settings.openTime} – ${closeLabel}`;
                    const customLocs = window.BarberMobileBridge ? window.BarberMobileBridge.getCustomLocationsLocal() : {};
                    const locId = (myT && myT.catalogId) ? String(myT.catalogId) : String(window.appDB.tenantId);
                    if (customLocs && customLocs[locId] && window.BarberMobileBridge.saveBarbershopLocation) {
                        await window.BarberMobileBridge.saveBarbershopLocation(locId, {
                            ...customLocs[locId],
                            name: store.settings.shopName || customLocs[locId].name,
                            hours: hoursStr
                        });
                    }
                } catch (e) {}

                renderCalendarGrid();

                if(btn) { let o = btn.innerHTML; btn.innerHTML = '<i data-lucide="check" style="width:18px;height:18px;"></i> Сохранено'; btn.style.background = 'rgba(46,213,115,0.2)'; lucide.createIcons(); setTimeout(() => { btn.innerHTML = o; btn.style.background = ''; lucide.createIcons(); }, 1500); }
            } catch(e) {
                console.error('saveSettings error:', e);
                if(btn) { btn.innerHTML = '❌ Ошибка сохранения'; setTimeout(() => location.reload(), 2000); }
            }
        }

        async function saveDesignSettings(btn) {
            if(!store.settings.design) store.settings.design = {};
            const colEl = document.getElementById('set_theme_color');
            const showAiEl = document.getElementById('set_show_ai');
            const showStatsEl = document.getElementById('set_show_stats');
            const showReviewsEl = document.getElementById('set_show_reviews');

            store.settings.design.accentColor = colEl ? colEl.value : '#2563eb';
            store.settings.design.hideAi = showAiEl ? !showAiEl.checked : false;
            store.settings.design.hideStats = showStatsEl ? !showStatsEl.checked : false;
            store.settings.design.hideReviews = showReviewsEl ? !showReviewsEl.checked : false;
            
            try {
                await window.appDB.saveSettings(store.settings);
                localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
                if(btn) { let o = btn.innerHTML; btn.innerHTML = '<i data-lucide="check" style="width:18px;height:18px;"></i> Сохранено'; btn.style.background = 'rgba(46,213,115,0.2)'; lucide.createIcons(); setTimeout(() => { btn.innerHTML = o; btn.style.background = ''; lucide.createIcons(); }, 1500); }
            } catch(e) {
                console.error('saveDesignSettings error:', e);
                if(btn) { btn.innerHTML = '❌ Ошибка'; setTimeout(() => location.reload(), 2000); }
            }
        }

        async function changeMyCredentials() {
            let newPin = document.getElementById('set_new_pin').value.replace(/\D/g, '').trim();
            if (!/^\d{4}$/.test(newPin)) return alert('PIN-код должен состоять ровно из 4 цифр!');
            if(!confirm('ВНИМАНИЕ! После изменения PIN-кода вам нужно будет войти заново. Продолжить?')) return;
            
            let tenants = await window.appDB.getGlobalTenants();
            let myT = tenants.find(t => String(t.id) === String(window.appDB.tenantId));
            if(myT) {
                if (window.appDB.upsertGlobalTenant) {
                    await window.appDB.upsertGlobalTenant({ id: myT.id, pin: newPin });
                } else {
                    myT.pin = newPin;
                    await window.appDB.saveGlobalTenants(tenants);
                }
                alert('Пароль успешно изменен! Войдите в панель заново.');
                sessionStorage.removeItem('adminAuth');
                sessionStorage.removeItem('adminAuthTenantId');
                if (window.BarberMobileBridge && window.BarberMobileBridge.clearSession) {
                    try { await window.BarberMobileBridge.clearSession(); } catch (_) {}
                }
                location.reload();
            } else {
                alert('Ошибка: ваш аккаунт не найден в глобальной базе.');
            }
        }
        function saveAIKey(btn) {
            const keyEl = document.getElementById('set_ai_key') || document.getElementById('ai-key');
            if (!keyEl) return;
            const key = keyEl.value.trim();
            localStorage.setItem('openrouter_api_key', key);
            localStorage.setItem('chatbot_api_key', key);
            if(btn) { 
                let o = btn.innerHTML; 
                btn.innerHTML = '<i data-lucide="check" style="width:18px;height:18px;"></i> Сохранено';
                btn.style.background = 'rgba(46,213,115,0.2)';
                lucide.createIcons();
                setTimeout(() => { btn.innerHTML = o; btn.style.background = ''; lucide.createIcons(); }, 2000);
            }
        }

        // ═══ TELEGRAM SETUP WIZARD ═══
        let tgWizardToken = '';
        let tgWizardChatId = '';

        async function apiAuthPost(path, payload) {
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

        function tgShowStatus(text, type) {
            const el = document.getElementById('tg-status');
            el.style.display = 'flex';
            const colors = { success: '#2ed573', error: '#ff4757', info: '#5e6ad2' };
            const icons = { success: '✅', error: '❌', info: 'ℹ️' };
            el.style.background = `${colors[type]}15`;
            el.style.border = `1px solid ${colors[type]}40`;
            el.style.color = colors[type];
            el.textContent = `${icons[type] || ''} ${text}`;
        }

        async function tgWizardStep2(btn) {
            const token = document.getElementById('tg_bot_token').value.trim();
            if (!token || !token.includes(':')) {
                tgShowStatus('Неверный формат токена. Токен выглядит как: 123456789:ABCdefGHI...', 'error');
                return;
            }
            
            btn.disabled = true;
            btn.innerHTML = '⏳ Проверяю...';
            
            try {
                const { data } = await apiAuthPost('/api/telegram/wizard', {
                    tenantId: String(window.appDB.tenantId || ''),
                    action: 'getMe',
                    botToken: token
                });
                
                if (!data.ok || !data.username) {
                    tgShowStatus('Токен недействителен (или войдите через Google/Email). Проверьте токен из @BotFather.', 'error');
                    btn.disabled = false;
                    btn.innerHTML = 'Далее →';
                    return;
                }
                
                const botUsername = data.username;
                tgWizardToken = token;
                
                document.getElementById('tg-step-1').style.display = 'none';
                document.getElementById('tg-step-2').style.display = 'block';
                document.getElementById('tg-bot-link').href = `https://t.me/${botUsername}`;
                
                tgShowStatus(`Бот @${botUsername} найден и работает!`, 'success');
                
                localStorage.setItem('telegram_bot_name', botUsername);
                store.settings.telegram_bot_name = botUsername;
                await window.appDB.saveSettings(store.settings);
                localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
                
            } catch(e) {
                tgShowStatus('Ошибка сети. Проверьте интернет-соединение.', 'error');
                btn.disabled = false;
                btn.innerHTML = 'Далее →';
            }
        }

        async function tgDetectChatId(btn) {
            if (!tgWizardToken) { tgShowStatus('Сначала введите токен бота.', 'error'); return; }
            
            btn.disabled = true;
            btn.innerHTML = '⏳ Ищу...';
            const statusEl = document.getElementById('tg-detect-status');
            statusEl.textContent = 'Опрашиваю бота... Убедитесь, что вы отправили ему /start';
            
            let attempts = 0;
            const maxAttempts = 3;
            
            const tryDetect = async () => {
                try {
                    const { data } = await apiAuthPost('/api/telegram/wizard', {
                        tenantId: String(window.appDB.tenantId || ''),
                        action: 'detectChatId',
                        botToken: tgWizardToken,
                        botName: store.settings.telegram_bot_name || ''
                    });
                    
                    if (data.ok && data.found && data.chatId) {
                        tgWizardChatId = String(data.chatId);
                        tgWizardToken = '';
                        const chatName = data.chatName || '';
                        
                        delete store.settings.telegram_bot_token;
                        store.settings.telegram_connected = true;
                        store.settings.telegram_chat_id = tgWizardChatId;
                        const tokEl = document.getElementById('set_tg_token');
                        if (tokEl) { tokEl.value = ''; tokEl.placeholder = 'Сохранено безопасно на сервере'; }
                        await window.appDB.saveSettings(store.settings);
                        localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
                        
                        document.getElementById('tg-step-2').style.display = 'none';
                        document.getElementById('tg-step-3').style.display = 'block';
                        document.getElementById('tg-found-chatid').textContent = tgWizardChatId;
                        
                        tgShowStatus(`Подключено! ${chatName ? 'Привет, ' + chatName + '!' : ''} Токен сохранён на сервере.`, 'success');
                        return;
                    }
                    
                    attempts++;
                    if (attempts < maxAttempts) {
                        statusEl.textContent = `Попытка ${attempts + 1}/${maxAttempts}... Откройте бота и отправьте /start`;
                        setTimeout(tryDetect, 3000);
                    } else {
                        statusEl.textContent = '⚠️ Не удалось найти сообщения. Откройте бота в Telegram, отправьте /start, и нажмите "Найти Chat ID" снова.';
                        btn.disabled = false;
                        btn.innerHTML = '🔍 Найти Chat ID';
                    }
                } catch(e) {
                    statusEl.textContent = '⚠️ Ошибка сети: ' + (e && e.message ? e.message : 'Network error');
                    btn.disabled = false;
                    btn.innerHTML = '🔍 Найти Chat ID';
                }
            };
            
            await tryDetect();
        }

        async function tgSendTest(btn) {
            if (!store.settings.telegram_connected && !tgWizardChatId) { tgShowStatus('Не настроено.', 'error'); return; }
            
            btn.disabled = true;
            btn.innerHTML = '⏳ Отправляю...';
            
            const shopName = store.settings.shopName || 'Ваш Барбершоп';
            const msg = `✅ Тест успешен!\n\n🏪 ${shopName}\n📅 Теперь вы будете получать уведомления о каждой новой записи в этот чат.\n\n💈 Система уведомлений работает!`;
            
            try {
                const { data } = await apiAuthPost('/api/telegram/wizard', {
                    tenantId: String(window.appDB.tenantId || ''),
                    action: 'sendTest',
                    text: msg
                });
                
                if (data.ok) {
                    tgShowStatus('Тестовое сообщение отправлено! Проверьте Telegram.', 'success');
                } else {
                    tgShowStatus('Ошибка: ' + (data.description || data.error || 'Неизвестная ошибка'), 'error');
                }
            } catch(e) {
                tgShowStatus('Ошибка сети: ' + (e && e.message ? e.message : ''), 'error');
            }
            
            btn.disabled = false;
            btn.innerHTML = '📨 Отправить тестовое сообщение';
        }

        async function tgSendMonthlyReminders(btn) {
            const statusEl = document.getElementById('tg-monthly-status');
            if (!store.settings.telegram_connected && !tgWizardChatId) {
                statusEl.textContent = '❌ Бот Telegram не подключен.';
                return;
            }

            if (btn) btn.disabled = true;
            statusEl.textContent = '⏳ Поиск клиентов, не стригшихся 25+ дней...';

            const bookings = await window.appDB.getBookings();
            const now = new Date();
            const nowTime = now.getTime();
            const dayMs = 86400000;

            const clientMap = {};
            for (const b of bookings) {
                if (b.status === 'cancelled') continue;
                const key = b.telegramChatId || b.phone || b.name;
                if (!key) continue;

                if (!clientMap[key]) {
                    clientMap[key] = {
                        name: b.name,
                        phone: b.phone,
                        telegramChatId: b.telegramChatId,
                        lastBookingDate: b.date,
                        futureBooking: false
                    };
                }

                const bDate = new Date(b.date);
                if (bDate.getTime() > nowTime) {
                    clientMap[key].futureBooking = true;
                }
                if (b.date > clientMap[key].lastBookingDate) {
                    clientMap[key].lastBookingDate = b.date;
                }
            }

            const eligibleClients = [];
            for (const key in clientMap) {
                const c = clientMap[key];
                if (c.futureBooking || !c.telegramChatId) continue;

                const lastDate = new Date(c.lastBookingDate);
                const diffDays = Math.floor((nowTime - lastDate.getTime()) / dayMs);

                if (diffDays >= 25) {
                    eligibleClients.push(c);
                }
            }

            if (eligibleClients.length === 0) {
                statusEl.textContent = 'ℹ️ Нет подходящих клиентов (прошло меньше 25 дней или нет зарегистрированных Telegram ID).';
                if (btn) btn.disabled = false;
                return;
            }

            statusEl.textContent = `📤 Отправка личных напоминаний ${eligibleClients.length} клиентам...`;
            const shopName = store.settings.shopName || 'Ваш Барбершоп';
            const recipients = eligibleClients.map(c => ({
                chatId: String(c.telegramChatId),
                text: `👋 Здравствуйте, ${c.name}!\n\n💈 В ${shopName} мы заметили, что прошёл уже месяц с вашего последнего визита.\n\n✂️ Пора обновить стрижку и стиль! Будем рады видеть вас снова.\n\n📅 Записаться в 1 клик через наш Mini App!`
            }));
            let sent = 0, failed = 0;
            try {
                const { data } = await apiAuthPost('/api/telegram/wizard', {
                    tenantId: String(window.appDB.tenantId || ''),
                    action: 'sendMonthly',
                    recipients
                });
                sent = Number(data && data.sent) || 0;
                failed = Number(data && data.failed) || 0;
            } catch (_) {
                failed = recipients.length;
            }

            statusEl.textContent = `🎉 Готово! Успешно отправлено: ${sent} клиентам в личку. Ошибок: ${failed}.`;
            if (btn) btn.disabled = false;
        }

        async function tgDisconnect() {
            if (!confirm('Отключить Telegram уведомления?')) return;
            try {
                await apiAuthPost('/api/telegram/wizard', {
                    tenantId: String(window.appDB.tenantId || ''),
                    action: 'disconnect'
                });
            } catch (_) {}
            tgWizardToken = '';
            tgWizardChatId = '';
            document.getElementById('set_tg_token').value = '';
            delete store.settings.telegram_bot_token;
            store.settings.telegram_connected = false;
            store.settings.telegram_chat_id = '';
            await window.appDB.saveSettings(store.settings);
            localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
            
            document.getElementById('tg-step-1').style.display = 'block';
            document.getElementById('tg-step-2').style.display = 'none';
            document.getElementById('tg-step-3').style.display = 'none';
            document.getElementById('tg_bot_token').value = '';
            document.getElementById('tg-status').style.display = 'none';
        }

        function tgRestoreWizardState() {
            const chatId = store.settings.telegram_chat_id || (String(store.settings.telegram_bot_token || '').includes('@@') ? String(store.settings.telegram_bot_token).split('@@')[1] : '');
            if (store.settings.telegram_connected || chatId) {
                tgWizardChatId = String(chatId || '');
                const s1 = document.getElementById('tg-step-1');
                const s2 = document.getElementById('tg-step-2');
                const s3 = document.getElementById('tg-step-3');
                const fc = document.getElementById('tg-found-chatid');
                if (s1) s1.style.display = 'none';
                if (s2) s2.style.display = 'none';
                if (s3) s3.style.display = 'block';
                if (fc) fc.textContent = tgWizardChatId || 'OK';
                tgShowStatus('Telegram подключен и работает! 🎉', 'success');
            }
        }
        // ═══ SMS REMINDER FUNCTIONS ═══
        async function saveSmsSettings(btn) {
            const email = document.getElementById('sms_eskiz_email').value.trim();
            const password = document.getElementById('sms_eskiz_password').value;
            store.settings.sms_eskiz_email = email;
            store.settings.sms_template = document.getElementById('sms_template').value.trim();
            delete store.settings.sms_eskiz_password;
            if (email || password) {
                try {
                    const payload = { tenantId: String(window.appDB.tenantId || ''), eskizEmail: email };
                    if (password) payload.eskizPassword = password;
                    const { data } = await apiAuthPost('/api/secrets/save', payload);
                    if (data && data.ok && data.status) {
                        store.settings.sms_eskiz_configured = Boolean(data.status.eskizConfigured);
                    }
                    document.getElementById('sms_eskiz_password').value = '';
                } catch (_) {}
            }
            await window.appDB.saveSettings(store.settings);
            localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
            if(btn) { let o = btn.innerHTML; btn.innerHTML = '<i data-lucide="check" style="width:18px;height:18px;"></i> Сохранено'; btn.style.background = 'rgba(46,213,115,0.2)'; lucide.createIcons(); setTimeout(() => { btn.innerHTML = o; btn.style.background = ''; lucide.createIcons(); }, 1500); }
        }

        async function sendSmsReminders(btn) {
            const statusEl = document.getElementById('sms-status');
            const template = store.settings.sms_template || 'Hurmatli {name}! Ertaga {time} da {master} bilan uchrashuvingiz bor.';
            const shopName = store.settings.shopName || 'Barbershop';

            if (!store.settings.sms_eskiz_configured && !store.settings.sms_eskiz_email) {
                statusEl.textContent = '❌ Eskiz email va parolni kiriting va saqlang.';
                return;
            }

            if(btn) btn.disabled = true;
            statusEl.textContent = '⏳ Tayyorlanmoqda...';

            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const tomorrowStr = window.BookingLogic ? window.BookingLogic.getLocalIsoDate(tomorrow) : tomorrow.toISOString().split('T')[0];

            const bookings = await window.appDB.getBookings();
            const tomorrowBookings = bookings.filter(b => b && !b.isBreak && b.date === tomorrowStr && b.phone && b.status !== 'cancelled');

            if(tomorrowBookings.length === 0) {
                statusEl.textContent = `✅ ${tomorrowStr} uchun bron yo'q.`;
                if(btn) btn.disabled = false;
                return;
            }

            const messages = tomorrowBookings.map(b => ({
                phone: normalizeEskizPhone(b.phone),
                message: template
                    .replace('{name}', b.name || '')
                    .replace('{phone}', b.phone || '')
                    .replace('{master}', b.masterName || '')
                    .replace('{service}', b.service || '')
                    .replace('{date}', b.date || '')
                    .replace('{time}', b.time || '')
                    .replace('{shop}', shopName)
            })).filter(m => m.phone && m.phone.length >= 11);

            statusEl.textContent = `📤 ${messages.length} ta mijozga SMS yuborilmoqda...`;
            try {
                const { data } = await apiAuthPost('/api/sms/eskiz/send', {
                    tenantId: String(window.appDB.tenantId || ''),
                    messages
                });
                if (!data.ok) {
                    statusEl.textContent = '❌ Eskiz xatosi: ' + (data.error || 'Server error');
                } else {
                    statusEl.textContent = `✅ Yuborildi: ${data.sent || 0} ta. ❌ Xato: ${data.failed || 0} ta.`;
                }
            } catch (e) {
                statusEl.textContent = '❌ Tarmoq xatosi: ' + (e && e.message ? e.message : 'Network error');
            }
            if(btn) btn.disabled = false;
        }

        function normalizeEskizPhone(rawPhone) {
            let phone = String(rawPhone || '').replace(/\D/g, '');
            if (!phone) return '';
            if (phone.startsWith('998') && phone.length === 12) return phone;
            if (phone.startsWith('996') && phone.length === 12) return phone;
            if (phone.startsWith('7') && phone.length === 11) return phone;
            if (phone.startsWith('8') && phone.length === 11) return '7' + phone.slice(1);
            if (phone.startsWith('0') && phone.length === 10) return '996' + phone.slice(1);
            if (phone.length === 9) return '998' + phone; // Eskiz.uz is Uzbekistan's gateway: 9-digit local mobile -> 998...
            return phone;
        }

        async function addDisabledDate() {
            let input = document.getElementById('disable-date-input');
            let val = input ? input.value : '';
            if (!val) return;
            const current = Array.isArray(store.settings && store.settings.disabledDates)
                ? store.settings.disabledDates.slice()
                : (Array.isArray(store.disabledDates) ? store.disabledDates.slice() : []);
            if (!current.includes(val)) {
                current.push(val);
                current.sort();
                store.disabledDates = current;
                store.settings.disabledDates = current;
                await window.appDB.saveSettings(store.settings);
                localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
                renderSettingsTab();
            }
        }
        function removeDisabledDate(val) {
            showCustomConfirm('Удалить дату из списка?', async () => {
                const current = Array.isArray(store.settings && store.settings.disabledDates)
                    ? store.settings.disabledDates
                    : (store.disabledDates || []);
                const next = current.filter(d => d !== val);
                store.disabledDates = next;
                store.settings.disabledDates = next;
                await window.appDB.saveSettings(store.settings);
                localStorage.setItem(window.appDB.tenantId + '_barber_settings', JSON.stringify(store.settings));
                renderSettingsTab();
            });
        }

        // SERVICES (from before)
        function renderServicesEditor() {
            let html = '';
            const activeCurr = window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS';
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            store.services.forEach(s => {
                let dur = s.duration || 60;
                let sCurr = s.currency || activeCurr || 'KGS';
                const ruTitle = (s.strings && s.strings.ru && s.strings.ru.title) || s.name || 'Услуга';
                const ruDesc = (s.strings && s.strings.ru && s.strings.ru.desc) || s.desc || '';
                html += `
                <div class="admin-card" style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h4 style="margin: 0; color: var(--accent);">${esc(ruTitle)}</h4>
                        <button class="btn-danger" style="width: auto; padding: 6px 12px; font-size: 0.8rem;" onclick="deleteService('${esc(s.id)}')">Удалить</button>
                    </div>
                    <div style="display: flex; gap: 15px; margin-bottom: 15px; align-items: flex-end; flex-wrap: wrap;">
                        <div class="form-group" style="margin:0; flex: 2; min-width: 220px;"><label>Название на сайт (RU)</label><input type="text" id="title_ru_${esc(s.id)}" class="form-control" value="${esc(ruTitle)}"></div>
                        <div class="form-group" style="margin:0; flex: 1; min-width: 120px;"><label>Цена</label><input type="number" id="price_${esc(s.id)}" class="form-control" value="${Number(s.price) || 0}"></div>
                        <div class="form-group" style="margin:0; flex: 1; min-width: 130px;">
                            <label>Валюта</label>
                            <select id="curr_${esc(s.id)}" class="form-control" style="appearance:auto; font-weight:700;">
                                <option value="KGS" ${sCurr==='KGS'?'selected':''}>сом (KGS)</option>
                                <option value="UZS" ${sCurr==='UZS'?'selected':''}>сум (UZS)</option>
                                <option value="KZT" ${sCurr==='KZT'?'selected':''}>₸ (KZT)</option>
                                <option value="RUB" ${sCurr==='RUB'?'selected':''}>руб (RUB)</option>
                                <option value="USD" ${sCurr==='USD'?'selected':''}>$ (USD)</option>
                            </select>
                        </div>
                        <div class="form-group" style="margin:0; flex: 1; min-width: 130px;">
                            <label>Длительность (мин)</label>
                            <select id="duration_${esc(s.id)}" class="form-control" style="appearance:auto;">
                                <option value="30" ${dur==30?'selected':''}>30 мин</option>
                                <option value="45" ${dur==45?'selected':''}>45 мин</option>
                                <option value="60" ${dur==60?'selected':''}>1 час</option>
                                <option value="90" ${dur==90?'selected':''}>1.5 часа</option>
                                <option value="120" ${dur==120?'selected':''}>2 часа</option>
                                <option value="180" ${dur==180?'selected':''}>3 часа</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group"><label>Описание снизу (RU)</label><input type="text" id="desc_ru_${esc(s.id)}" class="form-control" value="${esc(ruDesc)}"></div>
                    <button class="btn" style="padding: 10px 20px; font-size: 0.9rem; width: auto;" onclick="saveService('${esc(s.id)}')">💾 Сохранить изменения для "${esc(ruTitle)}"</button>
                </div>`;
            });
            document.getElementById('admin-services-list').innerHTML = html;
        }

        const defaultServiceTemplates = [
            { price: 1500, duration: 60, ru: "Мужская стрижка", en: "Men's Haircut", uz: "Erkaklar soch turmagi", kg: "Эркектердин чач кыркуусу" },
            { price: 1000, duration: 45, ru: "Детская стрижка (до 10 лет)", en: "Kids Haircut (under 10)", uz: "Bolalar soch turmagi (10 yoshgacha)", kg: "Балдар чач кыркуусу (10 жашка чейин)" },
            { price: 800, duration: 30, ru: "Моделирование бороды", en: "Beard Trim & Shape", uz: "Soqol turmagi", kg: "Сакалды моделдөө" },
            { price: 700, duration: 30, ru: "Стрижка под машинку (одна насадка)", en: "Buzz Cut / Clipper Cut", uz: "Mashinkada soch olish", kg: "Машинка менен чач кыркуу" },
            { price: 500, duration: 30, ru: "Укладка (стайлинг)", en: "Hair Styling", uz: "Soch turmaklash", kg: "Чачты стилдештирүү" },
            { price: 1200, duration: 45, ru: "Премиум моделирование бороды", en: "Premium Beard Shaping", uz: "Premium soqol turmagi", kg: "Премиум сакал моделдөө" },
            { price: 1000, duration: 30, ru: "Камуфляж седины", en: "Grey Hair Camouflage", uz: "Oq sochlarni yashirish", kg: "Ак чачтарды жашыруу (Камуфляж)" },
            { price: 300, duration: 15, ru: "Коррекция воском", en: "Waxing", uz: "Mumi bilan tozalash", kg: "Мом менен коррекция" },
            { price: 500, duration: 30, ru: "Черная очищающая маска", en: "Black Peel-off Mask", uz: "Qora tozalovchi niqob", kg: "Кара тазалоочу маска" },
            { price: 1500, duration: 30, ru: "Премиум уход за кожей головы", en: "Premium Scalp Care", uz: "Bosh terisi uchun premium parvarish", kg: "Баш терисине премиум кам көрүү" },
            { price: 1500, duration: 45, ru: "Премиум уход за лицом", en: "Premium Facial Care", uz: "Yuz uchun premium parvarish", kg: "Бетке премиум кам көрүү" },
            { price: 300, duration: 15, ru: "Патчи", en: "Eye Patches", uz: "Ko'z patchlari", kg: "Көз патчтары" },
            { price: 2300, duration: 90, ru: "Папа + Сын", en: "Father + Son Combo", uz: "Ota + Og'il", kg: "Ата + Уул" },
            { price: 2100, duration: 90, ru: "Стрижка + моделирование бороды", en: "Haircut + Beard Trim", uz: "Soch va Soqol turmagi", kg: "Чач кыркуу + сакалды моделдөө" },
            { price: 2500, duration: 90, ru: "Стрижка + премиум моделирование бороды", en: "Haircut + Premium Beard", uz: "Soch + Premium soqol", kg: "Чач кыркуу + премиум сакал" }
        ];

        async function addService() {
            let sId = 's_' + Date.now();
            let templateSelect = document.getElementById('new_service_template');
            let tVal = templateSelect ? templateSelect.value : 'custom';
            
            let newS = {
                id: sId,
                price: 1000,
                currency: window.BarberCurrency ? window.BarberCurrency.getActive() : ((store.settings && store.settings.currency) || 'KGS'),
                duration: 60,
                strings: {
                    ru: { title: "Новая Услуга", desc: "" },
                    en: { title: "New Service", desc: "" },
                    uz: { title: "Yangi Xizmat", desc: "" },
                    kg: { title: "Жаңы Кызмат", desc: "" }
                }
            };

            if (tVal !== 'custom') {
                let tIdx = parseInt(tVal);
                let tmpl = defaultServiceTemplates[tIdx];
                if(tmpl) {
                    newS.price = tmpl.price;
                    newS.duration = tmpl.duration;
                    newS.strings.ru.title = tmpl.ru;
                    newS.strings.en.title = tmpl.en;
                    newS.strings.uz.title = tmpl.uz;
                    newS.strings.kg.title = tmpl.kg;
                }
            }

            store.services.push(newS);
            await window.appDB.saveServices(store.services);
            renderServicesEditor();
            alert(tVal === 'custom' ? 'Услуга создана! Отредактируйте её параметры ниже.' : `Услуга "${newS.strings.ru.title}" успешно добавлена!`);
        }

        async function deleteService(id) {
            showCustomConfirm('Удалить эту услугу навсегда?', async () => {
                store.services = store.services.filter(s => String(s.id) !== String(id));
                await window.appDB.saveServices(store.services);
                renderManualOptions(store.services, store.masters);
                renderServicesEditor();
            });
        }

        async function saveService(id) {
            let s = store.services.find(x => String(x.id) === String(id));
            if(s) {
                s.price = parseFloat(document.getElementById(`price_${id}`).value) || 0;
                const currEl = document.getElementById(`curr_${id}`);
                s.currency = currEl ? currEl.value : (window.BarberCurrency ? window.BarberCurrency.getActive() : 'KGS');
                s.duration = parseInt(document.getElementById(`duration_${id}`).value, 10) || 60;

                let curTitle = document.getElementById(`title_ru_${id}`).value.trim();
                let curDesc = document.getElementById(`desc_ru_${id}`).value.trim();

                if(!s.strings) s.strings = {};
                const oldRuTitle = (s.strings.ru && s.strings.ru.title) || s.name || '';
                const oldRuDesc = (s.strings.ru && s.strings.ru.desc) || '';
                const titleChanged = curTitle && curTitle !== oldRuTitle;
                const descChanged = curDesc !== oldRuDesc;

                if(!s.strings.ru) s.strings.ru = { title: "", desc: "" };
                s.name = curTitle;
                s.strings.ru.title = curTitle;
                s.strings.ru.desc = curDesc;

                // Если владелец переименовал услугу — обновляем все локали, чтобы клиенты на KG/UZ/KZ/EN не видели старое название
                ['en', 'uz', 'kg', 'kz'].forEach(l => {
                    if (!s.strings[l]) s.strings[l] = {};
                    if (titleChanged || !s.strings[l].title || s.strings[l].title === 'New Service' || s.strings[l].title === oldRuTitle) {
                        s.strings[l].title = curTitle;
                    }
                    if (descChanged || !s.strings[l].desc) {
                        s.strings[l].desc = curDesc;
                    }
                });

                await window.appDB.saveServices(store.services);
                renderManualOptions(store.services, store.masters);
                renderServicesEditor();
                showAdminNotice('✅ Услуга сохранена');
            }
        }

        let notificationsEnabled = localStorage.getItem('admin_notifications') === 'true';
        
        // Built-in notification sound using Web Audio API (no external files needed!)
        function playNotifSound() {
            try {
                // Try custom sound first
                const customAudio = new Audio('assets/notification.mp3');
                const playPromise = customAudio.play();
                if (playPromise) {
                    playPromise.catch(() => {
                        // Custom file missing or blocked — use synthesized chime
                        synthesizeChime();
                    });
                }
            } catch(e) {
                synthesizeChime();
            }
        }
        
        function synthesizeChime() {
            try {
                const ctx = new (window.AudioContext || window.webkitAudioContext)();
                
                // First tone (higher pitch)
                const playTone = (freq, startTime, duration) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
                    gain.gain.setValueAtTime(0.3, ctx.currentTime + startTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
                    
                    osc.start(ctx.currentTime + startTime);
                    osc.stop(ctx.currentTime + startTime + duration);
                };
                
                // Pleasant two-tone chime: C6 → E6
                playTone(1047, 0, 0.3);      // C6
                playTone(1319, 0.15, 0.4);    // E6
                // Second chime after pause
                playTone(1047, 0.6, 0.3);     // C6
                playTone(1568, 0.75, 0.5);    // G6
                
            } catch(e) {
                console.log('Audio not supported');
            }
        }
        
        function toggleNotifications() {
            notificationsEnabled = !notificationsEnabled;
            localStorage.setItem('admin_notifications', notificationsEnabled);
            updateNotifButton();
            
            if (notificationsEnabled) {
                // Play test sound to confirm
                playNotifSound();
                
                // Request browser notification permission
                if ("Notification" in window) {
                    Notification.requestPermission();
                }
            }
        }

        function updateNotifButton() {
            const btn = document.getElementById('notif-toggle-btn');
            if (!btn) return;
            btn.removeAttribute('style');
            btn.classList.toggle('is-on', !!notificationsEnabled);
            btn.classList.toggle('is-off', !notificationsEnabled);
            if (notificationsEnabled) {
                btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span>Звук</span>';
            } else {
                btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><line x1="2" y1="2" x2="22" y2="22"/></svg><span>Без звука</span>';
            }
        }

        function playNewBookingAlert(booking) {
            // Play notification sound
            playNotifSound();
            
            // Show visual toast in admin panel
            showBookingToast(booking);
            
            // Browser notification (if permitted)
            if ("Notification" in window && Notification.permission === "granted") {
                try {
                    const name = booking.name || 'Клиент';
                    const service = booking.service || '';
                    new Notification("🔔 Новая запись!", {
                        body: `${name} записался${service ? ' на ' + service : ''}`,
                        icon: "https://cdn-icons-png.flaticon.com/512/3050/3050267.png"
                    });
                } catch(e) {}
            }
        }

        function showBookingToast(booking) {
            // Remove old toast if exists
            const old = document.getElementById('booking-toast');
            if (old) old.remove();
            
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            const name = esc(booking.name || 'Клиент');
            const service = esc(booking.service || '');
            const time = esc(booking.time || '');
            const date = esc(booking.date || '');
            
            const toast = document.createElement('div');
            toast.id = 'booking-toast';
            toast.style.cssText = `
                position: fixed; top: 20px; right: 20px; z-index: 99999;
                background: linear-gradient(135deg, #1a1a2e, #16213e);
                border: 1px solid #2ed573; border-radius: 6px;
                padding: 16px 20px; min-width: 280px; max-width: 380px;
                box-shadow: 0 8px 32px rgba(46,213,115,0.3);
                animation: toastSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                font-family: 'Inter', sans-serif; color: white;
            `;
            toast.innerHTML = `
                <div style="display:flex; align-items:center; gap:10px; margin-bottom: 8px;">
                    <i data-lucide="bell" style="width:20px;height:20px;color:#2ed573;"></i>
                    <strong style="color:#2ed573; font-size: 1rem;">Новое уведомление!</strong>
                    <button onclick="this.parentElement.parentElement.remove()" style="margin-left:auto; background:none; border:none; color:#888; cursor:pointer; font-size:1.2rem;">✕</button>
                </div>
                <div style="font-size:0.9rem; color:#ccc;">
                    <i data-lucide="user" style="width:14px;height:14px;display:inline-block;vertical-align:middle;margin-right:4px;"></i> ${name}<br>
                    ${service ? '<i data-lucide="scissors" style="width:14px;height:14px;display:inline-block;vertical-align:middle;margin-right:4px;"></i> ' + service + '<br>' : ''}
                    ${date ? '<i data-lucide="calendar" style="width:14px;height:14px;display:inline-block;vertical-align:middle;margin-right:4px;"></i> ' + date + (time ? ' в ' + time : '') + '<br>' : ''}
                </div>
            `;
            document.body.appendChild(toast);
            lucide.createIcons();
            
            // Auto-remove after 8 seconds
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.style.animation = 'toastSlideOut 0.3s ease';
                    setTimeout(() => toast.remove(), 300);
                }
            }, 8000);
        }

        // Add toast animations CSS
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                @keyframes toastSlideIn { from { transform: translateX(120%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
                @keyframes toastSlideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(120%); opacity: 0; } }
            `;
            document.head.appendChild(style);
        }

        // --- APGRADE LOGIC ---

        function renderClientsTab() {
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            const BL = window.BookingLogic;
            let bookings = store.bookings || [];
            let clients = {};
            bookings.forEach(b => {
                if (!b || b.isBreak) return;
                let st = b.status || 'pending';
                if (st === 'cancelled') return; // Игнорируем отмененных вообще для визитов

                const rawPhone = String(b.phone || '').trim();
                const normPhone = (BL && BL.normalizePhone && rawPhone) ? BL.normalizePhone(rawPhone) : '';
                const key = normPhone || (rawPhone ? 'raw:' + rawPhone : 'name:' + String(b.name || 'Клиент').trim().toLowerCase());
                if (!clients[key]) clients[key] = { name: b.name || 'Клиент', phone: rawPhone || '—', visits: 0, revenue: 0, lastVisit: b.date || '' };

                clients[key].visits++;
                if (st === 'completed') {
                    clients[key].revenue += toAdminBaseAmount(b.price, b.currency);
                }

                if ((b.date || '') >= (clients[key].lastVisit || '')) {
                    clients[key].lastVisit = b.date || clients[key].lastVisit;
                    if (b.name) clients[key].name = b.name; // обновляем имя на более свежее
                    if (rawPhone) clients[key].phone = rawPhone;
                }
            });
            let arr = Object.values(clients).sort((a,b) => b.revenue - a.revenue);
            document.getElementById('admin-clients-list').innerHTML = arr.map(c => `
                <tr style="border-bottom: 1px solid var(--border);">
                    <td style="padding: 15px; font-weight: 500;">${esc(c.name)}</td>
                    <td style="padding: 15px; color: var(--text-muted);">${esc(c.phone)}</td>
                    <td style="padding: 15px;">${c.visits}</td>
                    <td style="padding: 15px; color: var(--text-muted);">${esc(c.lastVisit)}</td>
                    <td style="padding: 15px; color: var(--accent); font-weight: 600;">${fmtAdminPrice(c.revenue)}</td>
                </tr>
            `).join('');

            const dormCard = document.getElementById('admin-dormant-card');
            const dormList = document.getElementById('admin-dormant-list');
            const dormBadge = document.getElementById('admin-dormant-badge');
            const BMB = window.BarberMobileBridge;
            if (dormCard && dormList && BMB && BMB.findDormantClients) {
                const dormant = BMB.findDormantClients(bookings, 25);
                if (!dormant.length) {
                    dormCard.style.display = 'none';
                } else {
                    const dCtx = (typeof getAdminWhatsAppContext === 'function') ? getAdminWhatsAppContext() : {};
                    dormCard.style.display = '';
                    if (dormBadge) dormBadge.textContent = String(dormant.length);
                    dormList.innerHTML = dormant.slice(0, 10).map(c => `
                        <div class="dormant-row">
                            <div class="dormant-info">
                                <div class="dormant-name">${esc(c.name)}</div>
                                <div class="dormant-sub">${esc(c.phone)} · ${c.daysSince} дн. назад</div>
                            </div>
                            <a class="dormant-wa" href="${esc(BMB.buildDormantReminderWhatsAppUrl(c, dCtx))}" target="_blank" rel="noopener">Напомнить в WA</a>
                        </div>`).join('');
                }
            }
        }

        function exportToCSV() {
            const BL = window.BookingLogic;
            let bookings = (store.bookings || []).filter(b => b && !b.isBreak);
            if(bookings.length === 0) { alert('Нет данных для выгрузки!'); return; }

            const csvCell = (val) => {
                let s = String(val == null ? '' : val).replace(/[\r\n]+/g, ' ').replace(/;/g, ',');
                if (/^[=+\-@]/.test(s)) s = "'" + s;
                return s;
            };
            let csv = '\uFEFF'; // BOM for Excel UTF-8
            csv += 'Дата;Время;Имя клиента;Телефон;Услуга;Цена;Валюта;Мастер;Статус\n';
            bookings.forEach(b => {
                let mName = b.masterName === 'any' ? 'Любой' : (b.masterName || 'Любой');
                csv += `${csvCell(b.date)};${csvCell(b.time)};${csvCell(b.name)};${csvCell(b.phone)};${csvCell(b.service)};${b.price || 0};${csvCell(b.currency || 'KGS')};${csvCell(mName)};${csvCell(b.status || 'pending')}\n`;
            });
            
            let blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            let link = document.createElement("a");
            let url = URL.createObjectURL(blob);
            const todayIso = BL ? BL.getLocalIsoDate() : new Date().toISOString().split('T')[0];
            link.setAttribute("href", url);
            link.setAttribute("download", `barbershop_base_${todayIso}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

        let revenueChartInstance = null;
        let mastersChartInstance = null;

        function renderCharts() {
            const BL = window.BookingLogic;
            let bookings = (store.bookings || []).filter(b => b && !b.isBreak);
            
            // 7 Days Revenue
            let todayObj = new Date();
            let labels7Days = [];
            let data7Days = [];
            const storeBase = (store.settings && store.settings.currency) || 'KGS';
            for (let i=6; i>=0; i--) {
                let d = new Date(todayObj); d.setDate(d.getDate() - i);
                let iso = BL ? BL.getLocalIsoDate(d) : d.toISOString().split('T')[0];
                labels7Days.push(d.toLocaleDateString('ru-RU', {day:'numeric', month:'short'}));
                let dayRev = bookings.filter(b => b.date === iso && b.status === 'completed').reduce((sum, b) => sum + toAdminBaseAmount(b.price, b.currency), 0);
                data7Days.push(dayRev);
            }

            if(revenueChartInstance) revenueChartInstance.destroy();
            let ctxRev = document.getElementById('revenueChart').getContext('2d');
            revenueChartInstance = new Chart(ctxRev, {
                type: 'bar',
                data: { labels: labels7Days, datasets: [{ label: 'Доход Завершено (' + adminCurrSym() + ')', data: data7Days.map(v => window.BarberCurrency ? window.BarberCurrency.convert(v, storeBase) : v), backgroundColor: '#111827', borderRadius: 6 }] },
                options: { responsive: true, scales: { y: { beginAtZero: true, grid: { color: '#e5e7eb' } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } }
            });

            // Master shares
            let mastersRev = {};
            bookings.forEach(b => {
                if (b.status !== 'completed') return; // Только завершенные стрижки!
                let m = b.masterName === 'any' ? 'Без мастера' : (b.masterName || 'Удаленный мастер');
                if(!mastersRev[m]) mastersRev[m] = 0;
                const val = window.BarberCurrency ? window.BarberCurrency.convert(parseFloat(b.price || 0) || 0, b.currency || storeBase) : (parseFloat(b.price || 0) || 0);
                mastersRev[m] += val;
            });
            let mLabels = Object.keys(mastersRev);
            let mData = Object.values(mastersRev);
            
            if(mastersChartInstance) mastersChartInstance.destroy();
            let ctxMast = document.getElementById('mastersChart').getContext('2d');
            mastersChartInstance = new Chart(ctxMast, {
                type: 'doughnut',
                data: { labels: mLabels, datasets: [{ data: mData, backgroundColor: ['#111827', '#2563eb', '#10b981', '#f59e0b', '#ef4444'], borderWidth: 0, hoverOffset: 4 }] },
                options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#374151' } } } }
            });
        }

        function shiftAdminGridDate(deltaDays) {
            const BL = window.BookingLogic;
            const input = document.getElementById('admin-grid-date');
            if (!input) return;
            const base = input.value ? new Date(input.value + 'T12:00:00') : new Date();
            if (isNaN(base.getTime())) return;
            base.setDate(base.getDate() + deltaDays);
            input.value = BL ? BL.getLocalIsoDate(base) : base.toISOString().split('T')[0];
            renderCalendarGrid();
        }

        function setAdminGridToday() {
            const BL = window.BookingLogic;
            const input = document.getElementById('admin-grid-date');
            if (!input) return;
            input.value = BL ? BL.getLocalIsoDate(new Date()) : new Date().toISOString().split('T')[0];
            renderCalendarGrid();
        }

        function renderCalendarGrid() {
            let container = document.getElementById('calendar-grid');
            if (!container) return;
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            const BL = window.BookingLogic;
            let todayObjDate = new Date();
            let todayIso = BL ? BL.getLocalIsoDate(todayObjDate) : todayObjDate.toISOString().split('T')[0];
            const gridDateInput = document.getElementById('admin-grid-date');
            if (gridDateInput && !gridDateInput.value) gridDateInput.value = todayIso;
            const gridDate = (gridDateInput && gridDateInput.value) ? gridDateInput.value : todayIso;
            const viewDateObj = new Date(gridDate + 'T12:00:00');
            let dayOfWeek = isNaN(viewDateObj.getTime()) ? todayObjDate.getDay() : viewDateObj.getDay();

            const gridTitleDateEl = document.getElementById('grid-today-date');
            if (gridTitleDateEl) {
                gridTitleDateEl.innerText = isNaN(viewDateObj.getTime())
                    ? todayObjDate.toLocaleDateString('ru-RU', {day:'numeric', month:'long'})
                    : viewDateObj.toLocaleDateString('ru-RU', {day:'numeric', month:'long', weekday:'short'});
            }

            let settings = store.settings;
            let masters = store.masters;
            let allServices = store.services;
            // В календарь выводим только НЕ отмененные записи на выбранный день
            let bookings = (store.bookings || []).filter(b => b && b.date === gridDate && b.status !== 'cancelled');

            let mastersCopy = [...masters];
            // If any booking is assigned to 'any', add a virtual column for them
            if (bookings.find(b => String(b.masterId) === 'any')) {
                mastersCopy.push({ id: 'any', name: 'Любой мастер', workingDays: [0,1,2,3,4,5,6] });
            }

            let html = '<thead><tr><th class="cal-time-col cal-corner">Время</th>';
            mastersCopy.forEach(m => {
                const initLetter = esc((m.name || 'М').charAt(0).toUpperCase());
                const mPhoto = m.photo || m.avatar || '';
                const ava = mPhoto
                    ? `<img src="${esc(mPhoto)}" alt="" class="cal-m-ava">`
                    : `<span class="cal-m-ava cal-m-ava-txt">${initLetter}</span>`;
                const mCount = bookings.filter(b => String(b.masterId) === String(m.id) && !b.isBreak).length;
                const pauseTag = m.active === false ? '<span class="cal-m-pause">пауза</span>' : `<span class="cal-m-cnt">${mCount}</span>`;
                html += `<th class="cal-master-th"><div class="cal-master-head">${ava}<span class="cal-m-name">${esc(m.name)}</span>${pauseTag}</div></th>`;
            });
            html += '</tr></thead><tbody>';

            // Та же сетка, что видит клиент (поддержка ночных смен 10:00 – 01:00)
            const slotsMeta = BL
                ? BL.buildRawAvailableTimesWithMeta(settings.openTime, settings.closeTime)
                : [];
            const slotOffsets = slotsMeta.map(s => s.minuteOffset);

            // Поддерживаем нестандартные ручные минуты (например 10:15): раскладываем каждую запись в ближайший 30-мин слот-бакет
            const placedBookingIds = new Set();
            const bucketMap = {}; // key: `${slotIdx}::${mKey}` -> array of bookings starting in this 30m bucket
            bookings.forEach(b => {
                const mKey = String(b.masterId);
                let targetIdx = slotsMeta.findIndex(s => s.time === b.time);
                let bStart = (BL && BL.alignTimeToScheduleMinutes)
                    ? BL.alignTimeToScheduleMinutes(b.time, slotOffsets)
                    : -1;
                if (targetIdx === -1 && bStart >= 0 && slotsMeta.length > 0) {
                    targetIdx = slotsMeta.findIndex(s => bStart >= s.minuteOffset && bStart < s.minuteOffset + 30);
                }
                if (targetIdx !== -1) {
                    const bKey = `${targetIdx}::${mKey}`;
                    if (!bucketMap[bKey]) bucketMap[bKey] = [];
                    bucketMap[bKey].push({ booking: b, startMin: bStart >= 0 ? bStart : slotsMeta[targetIdx].minuteOffset });
                }
            });

            // To handle rowspans, track skip counts per master
            let skipCells = {};
            mastersCopy.forEach(m => skipCells[String(m.id)] = 0);

            slotsMeta.forEach((slotObj, slotIdx) => {
                let ts = slotObj.time;
                const isPast = BL ? BL.isSlotInPast(gridDate, slotObj.minuteOffset) : false;
                const isHalfHour = ts.endsWith(':30');
                html += `<tr class="${isHalfHour ? 'cal-row-half' : 'cal-row-hour'}"><td class="cal-time-col${isHalfHour ? ' half' : ''}${isPast ? ' past' : ''}">${esc(ts)}</td>`;

                mastersCopy.forEach(m => {
                    const mKey = String(m.id);
                    let mDays = m.workingDays || [1,2,3,4,5,6,0];
                    let isWorking = mDays.includes(dayOfWeek);

                    if (skipCells[mKey] > 0) {
                        skipCells[mKey]--;
                        return; // Cell covered by rowspan
                    }

                    const bucketItems = bucketMap[`${slotIdx}::${mKey}`] || [];
                    const primary = bucketItems[0] || null;
                    if (primary) {
                        const b = primary.booking;
                        bucketItems.forEach(it => placedBookingIds.add(String(it.booking.id)));
                        let duration = (BL && BL.getBookingDuration) ? BL.getBookingDuration(b, allServices) : (Number(b.duration) || 60);
                        let endMin = primary.startMin + duration;
                        let coveredSlots = Math.ceil((endMin - slotObj.minuteOffset) / 30);
                        let maxRemaining = Math.max(1, slotsMeta.length - slotIdx);
                        let rowSpan = Math.min(maxRemaining, Math.max(1, coveredSlots));

                        skipCells[mKey] = rowSpan - 1;

                        const timeBadge = `<span class="cal-ev-time">${esc(b.time || ts)}</span>`;
                        const priceBadge = b.price ? `<span class="cal-ev-price">${esc(fmtAdminPrice(b.price, b.currency))}</span>` : '';

                        if (b.isBreak) {
                            html += `<td rowspan="${rowSpan}" class="grid-cell-booked timeline-card cal-ev-break"><div class="cal-ev-top"><i data-lucide="coffee" style="width:13px;height:13px;color:#64748b;flex-shrink:0;"></i>${timeBadge}<span class="grid-cell-booked-inner">${esc(b.name || 'Перерыв')}</span></div><div class="grid-cell-booked-sub">${duration} мин</div></td>`;
                        } else {
                            let st = b.status || 'pending';
                            let stClass = 'cal-ev-pending';
                            let icon = '<i data-lucide="clock" style="width:13px;height:13px;color:#2563eb;flex-shrink:0;"></i>';
                            if (st === 'completed') { stClass = 'cal-ev-done'; icon = '<i data-lucide="check-circle-2" style="width:13px;height:13px;color:#16a34a;flex-shrink:0;"></i>'; }
                            else if (st === 'in_progress') { stClass = 'cal-ev-active'; icon = '<i data-lucide="play-circle" style="width:13px;height:13px;color:#0284c7;flex-shrink:0;"></i>'; }
                            const extraCount = bucketItems.length > 1 ? ` <span class="cal-ev-more">+${bucketItems.length - 1}</span>` : '';
                            html += `<td rowspan="${rowSpan}" draggable="true" ondragstart="dragBooking(event, '${esc(b.id)}')" class="grid-cell-booked timeline-card ${stClass}" ondragend="this.classList.remove('dragging')"><div class="cal-ev-top">${icon}${timeBadge}<span class="grid-cell-booked-inner">${esc(b.name)}${extraCount}</span></div><div class="cal-ev-foot"><span class="grid-cell-booked-sub">${esc(b.service)}</span>${priceBadge}</div></td>`;
                        }
                    } else if (!isWorking) {
                        html += `<td class="cal-cell-off">Вых</td>`;
                    } else if (isPast) {
                        html += `<td class="cal-cell-past" title="Время прошло">·</td>`;
                    } else {
                        html += `<td class="grid-cell-empty timeline-cell" onclick="fastBook('${esc(ts)}', '${esc(m.id)}')" ondragover="event.preventDefault()" ondragenter="this.classList.add('drag-over')" ondragleave="this.classList.remove('drag-over')" ondrop="dropBooking(event, '${esc(ts)}', '${esc(m.id)}')"><span class="cal-plus">+</span><span class="cal-hover-t">${esc(ts)}</span></td>`;
                    }
                });

                html += '</tr>';
            });

            // Показываем записи вне текущего диапазона часов работы (чтобы ни одна бронь не пропадала молча)
            const unplaced = bookings.filter(b => !placedBookingIds.has(String(b.id)));
            if (unplaced.length > 0) {
                const colSpan = mastersCopy.length + 1;
                const summary = unplaced.map(b => `${esc(b.time || '?')} · ${esc(b.name || 'Клиент')} (${esc(b.masterName || 'Любой')})`).join(' • ');
                html += `<tr><td colspan="${colSpan}" style="padding:10px 14px; background:rgba(245,158,11,0.1); color:#b45309; font-size:0.82rem; font-weight:700; text-align:left; border-radius:12px;">Записи вне текущих часов: ${summary}</td></tr>`;
            }

            html += '</tbody>';
            container.innerHTML = html;
            if (window.lucide) try { lucide.createIcons(); } catch (_) {}
        }

        // DRAG AND DROP HANDLERS
        function dragBooking(ev, id) {
            ev.dataTransfer.setData('text/plain', id);
            ev.currentTarget.classList.add('dragging');
        }

        async function dropBooking(ev, newTime, newMasterId) {
            ev.preventDefault();
            ev.currentTarget.classList.remove('drag-over');
            let id = ev.dataTransfer.getData('text/plain');
            if(!id) return;

            let booking = (store.bookings || []).find(x => String(x.id) === String(id));
            if(!booking) return;

            if(booking.status === 'completed' || booking.status === 'cancelled') {
                alert('Нельзя переносить завершенные или отмененные записи!');
                return;
            }

            const BL = window.BookingLogic;
            const gridDateInput = document.getElementById('admin-grid-date');
            const targetDate = (gridDateInput && gridDateInput.value) || booking.date || (BL ? BL.getLocalIsoDate() : new Date().toISOString().split('T')[0]);
            const mObj = (store.masters || []).find(m => String(m.id) === String(newMasterId));
            const targetMasterName = mObj ? mObj.name : 'Любой';

            // Validate interval conflict BEFORE overwriting slot
            if (BL && BL.validateNewBooking) {
                const dur = BL.getBookingDuration ? BL.getBookingDuration(booking, store.services) : (Number(booking.duration) || 60);
                const err = BL.validateNewBooking(store.bookings || [], {
                    date: targetDate,
                    time: newTime,
                    masterId: newMasterId,
                    serviceKey: booking.serviceKey,
                    duration: dur,
                    name: booking.name,
                    phone: booking.phone
                }, {
                    masters: store.masters,
                    services: store.services,
                    settings: store.settings,
                    allowPast: true,
                    allowAdminBypass: true,
                    excludeBookingId: booking.id
                });
                if (err) {
                    alert(err === 'SLOT_TAKEN' ? `⚠️ Слот ${newTime} у ${targetMasterName} уже занят!` : err);
                    return;
                }
            }

            let confirmMove = confirm(`Перенести запись клиента ${booking.name} на ${targetDate} в ${newTime} (${targetMasterName})?`);
            if(!confirmMove) return;

            if (window.appDB && window.appDB.mutateBooking) {
                store.bookings = await window.appDB.mutateBooking(booking.id, (cur) => ({
                    ...cur,
                    date: targetDate,
                    time: newTime,
                    masterId: newMasterId,
                    masterName: targetMasterName
                }));
            } else {
                booking.date = targetDate;
                booking.time = newTime;
                booking.masterId = newMasterId;
                booking.masterName = targetMasterName;
                await window.appDB.saveBookings(store.bookings);
            }
            renderCalendarGrid();
        }

        function renderProductsList(products) {
            const list = document.getElementById('admin-products-list');
            if(!list || !products) return;
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            list.innerHTML = '';
            products.forEach(p => {
                list.innerHTML += `<tr style="border-bottom:1px solid var(--border);">
                    <td style="padding:15px; font-weight:500;">${esc(p.name)}</td>
                    <td style="padding:15px; color:var(--text-muted);">${fmtAdminPrice(p.buyPrice, p.currency)}</td>
                    <td style="padding:15px; color:#2ed573;">${fmtAdminPrice(p.sellPrice, p.currency)}</td>
                    <td style="padding:15px;">
                        <div style="display:flex;align-items:center;gap:8px;">
                            <button class="btn-danger" style="padding:4px 10px;" onclick="changeProductCount('${esc(p.id)}',-1)">−</button>
                            <span>${Number(p.count) || 0}</span>
                            <button class="btn" style="padding:4px 10px;width:auto;" onclick="changeProductCount('${esc(p.id)}',1)">+</button>
                        </div>
                    </td>
                    <td style="padding:15px;">
                        <button class="btn-danger" onclick="deleteProduct('${esc(p.id)}')">Удалить</button>
                    </td>
                </tr>`;
            });
        }

        async function addNewProduct() {
            const name = document.getElementById('add_prod_name').value.trim();
            const buy = parseInt(document.getElementById('add_prod_buy').value) || 0;
            const sell = parseInt(document.getElementById('add_prod_sell').value) || 0;
            const cnt = parseInt(document.getElementById('add_prod_cnt').value) || 0;
            if (!name) return alert('Введите название товара!');
            const newP = {
                id: 'p_' + Date.now(),
                name,
                buyPrice: buy,
                sellPrice: sell,
                currency: window.BarberCurrency ? window.BarberCurrency.getActive() : ((store.settings && store.settings.currency) || 'KGS'),
                count: cnt
            };
            store.products.push(newP);
            if (store.settings && store.settings.productsCleared) {
                store.settings.productsCleared = false;
                await window.appDB.saveSettings(store.settings);
            }
            await window.appDB.saveProducts(store.products);
            document.getElementById('add_prod_name').value = '';
            document.getElementById('add_prod_buy').value = '';
            document.getElementById('add_prod_sell').value = '';
            document.getElementById('add_prod_cnt').value = '';
            renderProductsList(store.products);
        }

        async function deleteProduct(id) {
            showCustomConfirm('Удалить товар?', async () => {
                store.products = store.products.filter(p => String(p.id) !== String(id));
                await window.appDB.saveProducts(store.products);
                if (store.products.length === 0) {
                    store.settings.productsCleared = true;
                    await window.appDB.saveSettings(store.settings);
                }
                renderProductsList(store.products);
            });
        }

        function renderSalaries(bookings, masters) {
            const list = document.getElementById('admin-salaries-list');
            if(!list) return;
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            list.innerHTML = '';

            let mRev = {};
            (masters || []).forEach(m => { mRev[String(m.id)] = { total: 0, salary: 0 }; });

            (bookings || []).filter(b => b && !b.isBreak && b.status === 'completed').forEach(b => {
                let mId = (b.masterId === 'any' || b.masterId === undefined || b.masterId === null || b.masterId === '') ? 'any' : String(b.masterId);
                if (mId !== 'any' && mRev[mId]) {
                    let val = toAdminBaseAmount(b.price, b.currency);
                    mRev[mId].total += val;
                    let mObj = (masters || []).find(m => String(m.id) === mId);
                    let share = mObj && mObj.share != null ? (Number(mObj.share) || 0) : 50;
                    mRev[mId].salary += val * (share / 100);
                    if (Array.isArray(b.purchases) && b.purchases.length) {
                        const prodShare = mObj && mObj.productShare != null ? (Number(mObj.productShare) || 0) : 0;
                        b.purchases.forEach(pr => {
                            const pVal = toAdminBaseAmount(pr.sellPrice, pr.currency || b.currency);
                            mRev[mId].total += pVal;
                            mRev[mId].salary += pVal * (prodShare / 100);
                        });
                    }
                }
            });

            let grandTotal = 0, grandSalary = 0;
            (masters || []).forEach(m => {
                const mKey = String(m.id);
                let share = m.share != null ? (Number(m.share) || 0) : 50;
                let total = mRev[mKey] ? mRev[mKey].total : 0;
                let salary = mRev[mKey] ? Math.round(mRev[mKey].salary) : 0;
                let salon = total - salary;
                grandTotal += total; grandSalary += salary;
                list.innerHTML += `<tr>
                    <td style="padding:15px; border-bottom:1px solid var(--border);">${esc(m.name)}</td>
                    <td style="padding:15px; border-bottom:1px solid var(--border); color:var(--text-muted);">${share}%</td>
                    <td style="padding:15px; border-bottom:1px solid var(--border);">${fmtAdminPrice(total)}</td>
                    <td style="padding:15px; border-bottom:1px solid var(--border); color:#2ed573; font-weight:600;">${fmtAdminPrice(salary)}</td>
                    <td style="padding:15px; border-bottom:1px solid var(--border); color:var(--accent); font-weight:600;">${fmtAdminPrice(salon)}</td>
                </tr>`;
            });
            const tfoot = document.getElementById('admin-salaries-total');
            if (tfoot) tfoot.innerHTML = `<tr>
                <td style="padding:15px;" colspan="2">Итого</td>
                <td style="padding:15px;">${fmtAdminPrice(grandTotal)}</td>
                <td style="padding:15px; color:#2ed573;">${fmtAdminPrice(grandSalary)}</td>
                <td style="padding:15px; color:var(--accent);">${fmtAdminPrice(grandTotal - grandSalary)}</td>
            </tr>`;
        }

        function renderAdminReviews(reviews) {
            const list = document.getElementById('admin-reviews-list');
            if(!list || !reviews) return;
            list.innerHTML = '';
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            if(reviews.length === 0) { list.innerHTML = `<p class="empty-state">${adminI18n[currentAdminLang].msg_empty_rev}</p>`; return; }
            reviews.forEach(r => {
                const isVerified = (window.appDB && window.appDB.isReviewVerifiedVisit)
                    ? window.appDB.isReviewVerifiedVisit(r, store.bookings, false)
                    : Boolean(r && r.verifiedVisit);
                const verifiedBadge = isVerified
                    ? `<span style="display:inline-flex;align-items:center;gap:3px;background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:800;">✓ Подтверждённый визит</span>`
                    : '';
                list.innerHTML += `<div class="admin-card" style="margin-bottom:10px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                        <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                            <strong style="color:var(--accent);">${esc(r.clientName || 'Аноним')}</strong>
                            ${verifiedBadge}
                        </div>
                        <small style="color:var(--text-muted);">${esc(r.date || '')}</small>
                    </div>
                    <p style="margin-bottom:8px;font-style:italic;">"${esc(r.comment || '')}"</p>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <small style="color:var(--accent);">${'⭐'.repeat(parseInt(r.rating)||0)} (${esc(r.masterName || '')})</small>
                        <button class="btn-danger" style="padding:4px 10px;" onclick="deleteReview('${esc(r.id)}')">Удалить</button>
                    </div>
                </div>`;
            });
        }

        async function deleteReview(id) {
            showCustomConfirm('Удалить этот отзыв?', async () => {
                store.reviews = store.reviews.filter(r => String(r.id) !== String(id));
                await window.appDB.saveReviews(store.reviews);
                renderAdminReviews(store.reviews);
            });
        }

        function renderManualOptions(services, masters) {
            const mService = document.getElementById('manual_service');
            const mMaster = document.getElementById('manual_master');
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            if(mService && services) {
                mService.innerHTML = '';
                services.forEach(s => {
                    const sTitle = (s.strings && (s.strings[currentAdminLang]?.title || s.strings.ru?.title)) || s.name || 'Услуга';
                    mService.innerHTML += `<option value="${esc(s.id)}">${esc(sTitle)} - ${fmtAdminPrice(s.price, s.currency)}</option>`;
                });
            }
            if(mMaster && masters) {
                const anyStr = currentAdminLang === 'ru' ? 'Любой мастер' : (currentAdminLang === 'en' ? 'Any master' : (currentAdminLang === 'uz' ? 'Istalgan usta' : (currentAdminLang === 'kz' ? 'Кез келген шебер' : 'Каалаган чебер')));
                mMaster.innerHTML = `<option value="any">${anyStr}</option>`;
                masters.forEach(m => mMaster.innerHTML += `<option value="${esc(m.id)}">${esc(m.name)}</option>`);
            }
        }

        const DAY_LABELS = ['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];

        function handleMasterPhotoUpload(inputEl, targetId, previewId) {
            const file = inputEl.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    const MAX = 300;
                    let w = img.width, h = img.height;
                    if (w > h) { if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; } }
                    else       { if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; } }
                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                    const base64 = canvas.toDataURL('image/jpeg', 0.82);
                    const target = document.getElementById(targetId);
                    if (target) target.value = base64;
                    const preview = document.getElementById(previewId);
                    if (preview) { preview.src = base64; preview.style.display = 'block'; }
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        function renderMastersList(masters) {
            const list = document.getElementById('admin-masters-list');
            if (!list || !masters) return;
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            if (masters.length === 0) {
                list.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:20px;">Мастера ещё не добавлены</p>';
                return;
            }
            list.innerHTML = masters.map(m => {
                const isActive = m.active !== false;
                const borderColor = isActive ? 'var(--accent)' : 'var(--border)';
                const safeId = esc(m.id);
                const safeName = esc(m.name || 'Мастер');
                const safeDesc = esc(m.description || '');
                const safePhoto = esc(m.photo || '');
                const ava = m.photo
                    ? `<img src="${safePhoto}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid ${borderColor};flex-shrink:0;">`
                    : `<div style="width:52px;height:52px;border-radius:50%;background:var(--overlay-mid);display:flex;align-items:center;justify-content:center;font-size:1.3rem;font-weight:bold;color:var(--accent);flex-shrink:0;border:2px solid ${borderColor};">${esc((m.name || 'М').charAt(0).toUpperCase())}</div>`;

                const dayPills = DAY_LABELS.map((d, i) => {
                    const on = (m.workingDays || []).includes(i);
                    return `<span style="padding:3px 8px;border-radius:6px;font-size:0.72rem;font-weight:700;background:${on ? '#111827' : '#f3f4f6'};color:${on ? '#ffffff' : '#6b7280'};">${d}</span>`;
                }).join('');

                const statusBadge = isActive
                    ? `<span style="background:rgba(46,213,115,0.15);color:#2ed573;padding:2px 9px;border-radius:10px;font-size:0.72rem;font-weight:600;">● Активен</span>`
                    : `<span style="background:rgba(255,100,100,0.15);color:#ff6464;padding:2px 9px;border-radius:10px;font-size:0.72rem;font-weight:600;">● Пауза</span>`;

                const editDays = DAY_LABELS.map((d, i) => {
                    const on = (m.workingDays || []).includes(i);
                    return `<label style="display:flex;align-items:center;gap:4px;cursor:pointer;font-size:0.85rem;"><input type="checkbox" value="${i}" ${on ? 'checked' : ''} style="accent-color:var(--accent);"> ${d}</label>`;
                }).join('');

                return `
                <div class="card" style="margin-bottom:15px;opacity:${isActive ? '1' : '0.65'};transition:opacity .3s;">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                        <div style="display:flex;align-items:center;gap:14px;flex:1;min-width:0;">
                            ${ava}
                            <div style="min-width:0;">
                                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                                    <h4 style="margin:0;">${safeName}</h4>
                                    ${statusBadge}
                                </div>
                                ${m.description ? `<p style="color:var(--text-muted);font-size:0.82rem;margin:0 0 7px;">${safeDesc}</p>` : ''}
                                <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px;">${dayPills}</div>
                                <small style="color:var(--text-muted);">Услуги: <b style="color:var(--accent)">${Number(m.share) || 0}%</b> &nbsp;|&nbsp; Товары: <b style="color:var(--accent)">${Number(m.productShare) || 0}%</b></small>
                            </div>
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0;">
                            <button class="btn btn-outline" onclick="toggleMasterActive('${safeId}')" style="margin:0;padding:6px 12px;width:auto;font-size:0.8rem;">${isActive ? '⏸ Пауза' : '▶ Активировать'}</button>
                            <button class="btn btn-outline" onclick="toggleMasterEdit('${safeId}')" style="margin:0;padding:6px 12px;width:auto;font-size:0.8rem;">✏ Изменить</button>
                            <button class="btn-danger" onclick="deleteMaster('${safeId}')" style="padding:6px 12px;width:auto;font-size:0.8rem;">Удалить</button>
                        </div>
                    </div>
                    <div id="edit-form-${safeId}" style="display:none;margin-top:15px;padding-top:15px;border-top:1px solid var(--border);">
                        <div class="flex-row" style="margin-bottom:10px;">
                            <div class="form-group" style="margin:0;flex:2;">
                                <label style="display:block;margin-bottom:4px;font-size:0.8rem;color:var(--text-muted);">Имя</label>
                                <input type="text" id="edit_name_${safeId}" class="form-control" value="${safeName}">
                            </div>
                            <div class="form-group" style="margin:0;flex:1;">
                                <label style="display:block;margin-bottom:4px;font-size:0.8rem;color:var(--text-muted);">Доля услуги (%)</label>
                                <input type="number" id="edit_share_${safeId}" class="form-control" value="${Number(m.share) || 0}">
                            </div>
                            <div class="form-group" style="margin:0;flex:1;">
                                <label style="display:block;margin-bottom:4px;font-size:0.8rem;color:var(--text-muted);">Доля товары (%)</label>
                                <input type="number" id="edit_pshare_${safeId}" class="form-control" value="${Number(m.productShare) || 0}">
                            </div>
                        </div>
                        <div class="form-group" style="margin-bottom:10px;">
                            <label style="display:block;margin-bottom:4px;font-size:0.8rem;color:var(--text-muted);">Специализация / описание</label>
                            <input type="text" id="edit_desc_${safeId}" class="form-control" value="${safeDesc}">
                        </div>
                        <div class="form-group" style="margin-bottom:10px;">
                            <label style="display:block;margin-bottom:4px;font-size:0.8rem;color:var(--text-muted);">Фото</label>
                            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                                <input type="text" id="edit_photo_${safeId}" class="form-control" value="${safePhoto}" placeholder="Ссылка (URL)" style="flex:1;min-width:150px;">
                                <label class="btn btn-outline" style="margin:0;padding:8px 14px;width:auto;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;font-size:0.82rem;">
                                    📁 С ПК
                                    <input type="file" accept="image/*" style="display:none;" onchange="handleMasterPhotoUpload(this,'edit_photo_${safeId}','edit_preview_${safeId}')">
                                </label>
                            </div>
                            ${m.photo ? `<img id="edit_preview_${safeId}" src="${esc(safeMediaUrl(m.photo))}" style="margin-top:8px;width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid var(--accent);">` : `<img id="edit_preview_${safeId}" style="display:none;margin-top:8px;width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid var(--accent);">`}
                        </div>
                        <div style="margin-bottom:12px;">
                            <label style="display:block;margin-bottom:8px;font-size:0.8rem;color:var(--text-muted);">Рабочие дни</label>
                            <div style="display:flex;gap:14px;flex-wrap:wrap;" id="edit_days_${safeId}">${editDays}</div>
                        </div>
                        <div style="display:flex;gap:8px;">
                            <button class="btn" onclick="saveMasterEdit('${safeId}')" style="padding:10px 22px;width:auto;font-size:0.85rem;">Сохранить</button>
                            <button class="btn btn-outline" onclick="toggleMasterEdit('${safeId}')" style="margin:0;padding:10px 22px;width:auto;font-size:0.85rem;">Отмена</button>
                        </div>
                    </div>
                </div>`;
            }).join('');
        }

        function toggleMasterEdit(id) {
            const form = document.getElementById('edit-form-' + id);
            if (!form) return;
            form.style.display = form.style.display === 'none' ? 'block' : 'none';
        }

        async function toggleMasterActive(id) {
            const m = store.masters.find(x => String(x.id) === String(id));
            if (!m) return;
            m.active = m.active === false ? true : false;
            await window.appDB.saveMasters(store.masters);
            renderMastersList(store.masters);
            renderCalendarGrid();
        }

        async function saveMasterEdit(id) {
            const m = store.masters.find(x => String(x.id) === String(id));
            if (!m) return;
            const newName = document.getElementById('edit_name_' + id).value.trim();
            if (!newName) return alert('Имя не может быть пустым!');
            m.name = newName;
            m.share = parseInt(document.getElementById('edit_share_' + id).value) || 0;
            m.productShare = parseInt(document.getElementById('edit_pshare_' + id).value) || 0;
            m.description = document.getElementById('edit_desc_' + id).value.trim();
            m.photo = document.getElementById('edit_photo_' + id).value.trim();
            let days = [];
            document.querySelectorAll('#edit_days_' + id + ' input[type="checkbox"]:checked').forEach(el => days.push(parseInt(el.value)));
            if (days.length === 0) days = [1,2,3,4,5,6,0];
            m.workingDays = days;
            await window.appDB.saveMasters(store.masters);
            renderMastersList(store.masters);
            renderManualOptions(store.services, store.masters);
            renderCalendarGrid();
            showAdminNotice('✅ Данные мастера сохранены');
        }

        async function addMaster() {
            const nameEl = document.getElementById('new_master_name');
            const shareEl = document.getElementById('new_master_share');
            const pShareEl = document.getElementById('new_master_product_share');
            const photoEl = document.getElementById('new_master_photo');
            const descEl = document.getElementById('new_master_desc');

            const name = nameEl.value.trim();
            const share = parseInt(shareEl.value || 50);
            const pShare = parseInt(pShareEl.value || 10);
            const photoUrl = photoEl.value.trim();
            const desc = descEl ? descEl.value.trim() : '';

            if (!name) return alert('Введите имя мастера!');

            let days = [];
            document.querySelectorAll('#new_master_days input[type="checkbox"]:checked').forEach(el => days.push(parseInt(el.value)));
            if (days.length === 0) days = [1,2,3,4,5,6,0];

            const m = { id: 'm_' + Date.now(), name, share, productShare: pShare, photo: photoUrl, description: desc, workingDays: days, active: true };
            store.masters.push(m);
            await window.appDB.saveMasters(store.masters);

            nameEl.value = ''; shareEl.value = '50'; pShareEl.value = '10'; photoEl.value = '';
            if (descEl) descEl.value = '';
            const prev = document.getElementById('new_master_preview');
            if (prev) { prev.src = ''; prev.style.display = 'none'; }
            document.querySelectorAll('#new_master_days input[type="checkbox"]').forEach(el => el.checked = true);

            renderMastersList(store.masters);
            renderManualOptions(store.services, store.masters);
        }

        async function deleteMaster(id) {
            showCustomConfirm('Вы уверены, что хотите удалить этого мастера?', async () => {
                store.masters = store.masters.filter(m => String(m.id) !== String(id));
                await window.appDB.saveMasters(store.masters);
                renderMastersList(store.masters);
                renderManualOptions(store.services, store.masters);
                renderCalendarGrid();
            });
        }

        async function setAdminBookingPayment(id, method) {
            const targetId = String(id);
            const pm = ['cash', 'transfer', 'card'].includes(method) ? method : 'cash';
            if (window.appDB && window.appDB.mutateBooking) {
                store.bookings = await window.appDB.mutateBooking(targetId, (b) => ({ ...b, paymentMethod: pm }));
                loadAdminData();
            } else {
                const b = store.bookings.find(x => String(x.id) === targetId);
                if (b) { b.paymentMethod = pm; await window.appDB.saveBookings(store.bookings); loadAdminData(); }
            }
        }
        window.setAdminBookingPayment = setAdminBookingPayment;

        async function updateBookingStatus(id, newStatus) {
            const targetId = String(id);
            if (window.appDB && window.appDB.mutateBooking) {
                store.bookings = await window.appDB.mutateBooking(targetId, (b) => ({ ...b, status: newStatus }));
                loadAdminData();
            } else {
                let b = store.bookings.find(x => String(x.id) === targetId);
                if(b) {
                    b.status = newStatus;
                    await window.appDB.saveBookings(store.bookings);
                    renderCalendarGrid(store.bookings);
                    renderCharts(store.bookings); // Refresh stats
                }
            }
        }

        async function deleteBooking(id) {
            const targetId = String(id);
            showCustomConfirm('Точно удалить запись? Это действие необратимо.', async () => {
                if (window.appDB && window.appDB.mutateBooking) {
                    store.bookings = await window.appDB.mutateBooking(targetId, () => null);
                } else {
                    store.bookings = store.bookings.filter(b => String(b.id) !== targetId);
                    await window.appDB.saveBookings(store.bookings);
                }
                loadAdminData();
            });
        }

        function getAdminWhatsAppContext(langOverride) {
            const st = store.settings || {};
            const langEl = document.getElementById('manual_wa_lang');
            let lang = langOverride || (langEl && langEl.value);
            if (!lang) {
                try { lang = localStorage.getItem('barber_manual_wa_lang') || 'kg'; } catch (e) { lang = 'kg'; }
            }
            const headerName = document.getElementById('header-shop-name') ? document.getElementById('header-shop-name').innerText.replace(/^—\s*|\s*\(ID:.*\)$/g, '').trim() : '';
            const tid = window.appDB ? window.appDB.tenantId : '';
            const bookingUrl = (window.BarberMobileBridge && window.BarberMobileBridge.getUniversalBookLink && tid)
                ? window.BarberMobileBridge.getUniversalBookLink(tid, false)
                : '';
            return {
                lang: lang || 'kg',
                isSolo: false,
                shopName: st.shopName || headerName || 'Барбершоп',
                city: st.city || '',
                address: st.address || '',
                bookingUrl
            };
        }

        function openAdminBookingWhatsApp(bookingId, langOverride) {
            const b = (store.bookings || []).find(x => String(x.id) === String(bookingId));
            if (!b || !window.BarberMobileBridge || !window.BarberMobileBridge.openBookingWhatsAppChat) return;
            const res = window.BarberMobileBridge.openBookingWhatsAppChat(b, getAdminWhatsAppContext(langOverride));
            if (!res.opened) alert('У клиента не указан корректный номер телефона для WhatsApp.');
        }

        function copyAdminBookingTicket(bookingId, langOverride) {
            const b = (store.bookings || []).find(x => String(x.id) === String(bookingId));
            if (!b || !window.BarberMobileBridge || !window.BarberMobileBridge.buildWhatsAppBookingMessage) return;
            const text = window.BarberMobileBridge.buildWhatsAppBookingMessage(b, getAdminWhatsAppContext(langOverride));
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(() => alert('📋 Текст талона скопирован!')).catch(() => alert(text));
            } else {
                alert(text);
            }
        }

        async function addManualBooking() {
            let name = document.getElementById('manual_client_name').value.trim();
            let phone = document.getElementById('manual_client_phone').value.trim();
            let date = document.getElementById('manual_date').value;
            let time = document.getElementById('manual_time').value;
            let servId = document.getElementById('manual_service').value;
            let mastId = document.getElementById('manual_master').value;
            const sendWaEl = document.getElementById('manual_send_wa');
            const shouldOpenWa = !sendWaEl || sendWaEl.checked;
            const waLangEl = document.getElementById('manual_wa_lang');
            const waLang = (waLangEl && waLangEl.value) || 'kg';

            if(!name || !time || !date) return alert('Введите имя, дату и время!');

            let srv = store.services.find(s => String(s.id) === String(servId));
            let srvName = srv
                ? ((srv.strings && (srv.strings[waLang]?.title || srv.strings.ru?.title || srv.strings.kg?.title)) || srv.name || '')
                : '';
            let srvPrice = srv ? srv.price : 0;
            let srvCurrency = (srv && srv.currency) || (store.settings && store.settings.currency) || 'KGS';
            
            let mObj = store.masters.find(m => String(m.id) === String(mastId));
            let mName = mObj ? mObj.name : 'Любой';

            let newBooking = {
                id: 'b_' + Date.now(),
                date: date,
                time: time,
                name: name,
                phone: phone,
                serviceKey: servId,
                service: srvName,
                price: srvPrice,
                currency: srvCurrency,
                duration: srv ? (Number(srv.duration) || 60) : 60,
                masterId: mastId,
                masterName: mName,
                status: 'pending',
                timestamp: new Date().toISOString()
            };

            let savedEntry = newBooking;
            window._adminSuppressedBookingIds = window._adminSuppressedBookingIds || new Set();
            window._adminSuppressedBookingIds.add(String(newBooking.id));
            try {
                const result = await window.appDB.commitNewBooking(newBooking, {
                    masters: store.masters,
                    services: store.services,
                    settings: store.settings,
                    allowPast: true, // админ может внести запись «задним числом» (клиент пришёл без записи)
                    allowAdminBypass: true
                });
                store.bookings = result.items;
                savedEntry = result.entry || newBooking;
            } catch (e) {
                window._adminSuppressedBookingIds.delete(String(newBooking.id));
                alert(e.message || 'Этот слот уже занят или данные некорректны.');
                return;
            }

            // Clear inputs
            document.getElementById('manual_client_name').value = '';
            document.getElementById('manual_client_phone').value = '';

            const waCtx = getAdminWhatsAppContext(waLang);
            const statusBox = document.getElementById('manual-booking-wa-status');
            let waRes = null;
            if (shouldOpenWa && window.BarberMobileBridge && window.BarberMobileBridge.openBookingWhatsAppChat) {
                waRes = window.BarberMobileBridge.openBookingWhatsAppChat({ ...newBooking, id: savedEntry.id }, waCtx);
            }

            if (statusBox) {
                if (waRes && waRes.url) {
                    const safeHref = waRes.url.replace(/"/g, '%22').replace(/'/g, '%27');
                    statusBox.innerHTML = `<div style="padding:12px 14px; border-radius:12px; background:rgba(22,163,74,0.1); border:1px solid rgba(22,163,74,0.35); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;"><span style="color:#15803d; font-weight:700; font-size:0.9rem;">✅ Запись добавлена! Переход в WhatsApp...</span><div style="display:flex; gap:8px;"><a href="${safeHref}" target="_blank" rel="noopener" class="btn" style="width:auto; padding:8px 14px; font-size:0.85rem; background:#16a34a; color:#fff; text-decoration:none;">💬 Открыть WhatsApp</a><button type="button" class="btn btn-outline" style="width:auto; padding:8px 12px; font-size:0.85rem;" onclick="copyAdminBookingTicket('${savedEntry.id}','${waLang}')">📋 Копировать</button></div></div>`;
                    statusBox.style.display = 'block';
                } else {
                    const note = shouldOpenWa ? ' (WhatsApp не открыт — укажите номер телефона клиента)' : '';
                    statusBox.innerHTML = `<div style="padding:10px 14px; border-radius:10px; background:rgba(46,213,115,0.12); color:#15803d; font-weight:700; font-size:0.9rem;">✅ Ручная запись успешно добавлена!${note}</div>`;
                    statusBox.style.display = 'block';
                }
            } else if (!waRes || !waRes.opened) {
                alert('Ручная запись успешно добавлена!');
            }

            loadAdminData();
        }

        function fastBook(time, masterId) {
            const gridDateEl = document.getElementById('admin-grid-date');
            const defaultDate = window.BookingLogic ? window.BookingLogic.getLocalIsoDate() : new Date().toISOString().split('T')[0];
            document.getElementById('manual_date').value = (gridDateEl && gridDateEl.value) || defaultDate;
            document.getElementById('manual_time').value = time;
            document.getElementById('manual_master').value = masterId;
            document.getElementById('manual_client_name').focus();
            // Скроллим до формы (если нужно)
            document.getElementById('manual_client_name').scrollIntoView({behavior: "smooth", block: "center"});
        }

        // Fallback for document load (already handled by initAdmin but explicitly just in case)
        if(typeof initAdmin === 'undefined') document.addEventListener('DOMContentLoaded', () => { changeLanguage(currentLang); loadAdminData(); });


