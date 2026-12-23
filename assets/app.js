const i18n = {
            ru: {
                menu_btn: "← Меню", back_to_map: "К карте барбершопов", mode_online: "Онлайн-запись",
                step_p1: "1. Услуга", step_p2: "2. Мастер", step_p3: "3. Время", step_p4: "4. Бронь",
                title: "Брутальный Барбершоп", subtitle: "Запишись онлайн к лучшим мастерам города за пару кликов.",
                step1_master: "Выберите мастера", step2_service: "Выберите услугу", btn_next: "Далее", btn_back: "Назад", step3_date: "Выберите дату", step3_time: "Выберите время",
                step4_title: "Ваши контакты", label_name: "Ваше имя", placeholder_name: "Иван Иванов", label_phone: "Номер телефона", details: "Детали записи:", btn_submit: "Записаться",
                success_title: "Вы успешно записаны!", success_desc: "Ждем вас в назначенное время.", btn_home: "На главную", widget_title: "Напоминание о записи", widget_cancel: "Отменить мою запись", widget_close: "Скрыть", any_master: "Любой свободный мастер",
                review_title: "Оцените работу мастера", review_placeholder: "Ваш отзыв (необязательно)", review_send: "Отправить отзыв", reviews_public_title: "Отзывы наших клиентов", reviews_empty: "Пока нет отзывов. Будьте первым!", review_success: "✅ Спасибо за ваш отзыв!",
                verified_visit_badge: "✓ Подтверждённый визит", verified_reviews_summary: "подтверждены визитом", verified_you_have_visit: "✓ У вас есть завершённая запись — отзыв получит зелёный бейдж доверия",
                fav_add_title: "Добавить в избранное", fav_saved_title: "В избранном (нажмите чтобы убрать)", fav_toast_added: "❤️ Добавлено в избранное", fav_toast_removed: "Убрано из избранного",
                auth_modal_title_booking: "Быстрый вход", auth_modal_desc_booking: "Войдите, чтобы получать бонусы и сохранять историю ваших записей, или продолжите без регистрации.", auth_modal_title_review: "Вход для отзыва", auth_modal_desc_review: "Войдите через Google — после этого откроется форма отзыва о мастере.", auth_guest_skip: "Пропустить и записаться", review_auth_later: "Позже", review_auth_gate: "Чтобы оставить отзыв о мастере, войдите через Google.", review_auth_btn: "Войти и оставить отзыв",
                stat_masters: "Мастеров", stat_today: "Сегодня", stat_rating: "Рейтинг", stat_total: "Клиентов",
                ai_promo_title: "Интеллектуальный подбор", ai_promo_desc: "Глубокий анализ лица и подбор идеального образа с помощью нейросети",
                chat_header: "Барбер-Ассистент", chat_welcome: "Привет! Я ваш персональный ИИ-ассистент. Отвечу на любые вопросы о стрижках, мастерах и ценах. Как я могу вам помочь?", chat_typing: "Бот печатает...", chat_placeholder: "Спросите что-нибудь...",
                msg_err_fill: "Пожалуйста, заполните все поля корректно.",
                msg_tg_format: "🔥 Новая запись!\\nИмя: {name}\\nТелефон: {phone}\\nУслуга: {service}\\nМастер: {master}\\nДата: {date} в {time}\\nЦена: {price} сом",
                def_review: "Отличная стрижка!",
                day_today: "Сегодня", day_tomorrow: "Завтра", mode_solo: "Личная запись к мастеру",
                step_solo_1: "1. Услуга", step_solo_2: "2. Время", step_solo_3: "3. Бронь",
                tip_day_over: "Рабочий день уже закончился", tip_day_closed: "Выходной / закрытая дата", tip_master_off: "Выходной у мастера",
                no_dates_2w: "Нет доступных дат в ближайшие 2 недели",
                or_upper: "ИЛИ", portfolio_label: "Работы", btn_leave_review: "Оставить отзыв", wa_step2_title: "Отправьте запись в барбершоп"
            },
            en: {
                menu_btn: "← Menu", back_to_map: "Back to map", mode_online: "Online Booking",
                step_p1: "1. Service", step_p2: "2. Barber", step_p3: "3. Time", step_p4: "4. Confirm",
                title: "Brutal Barbershop", subtitle: "Book online with the city's best barbers in a few clicks.",
                step1_master: "Select a Barber", step2_service: "Choose a service", btn_next: "Next", btn_back: "Back", step3_date: "Select a date", step3_time: "Select a time",
                step4_title: "Your contacts", label_name: "Your name", placeholder_name: "John Doe", label_phone: "Phone number", details: "Booking details:", btn_submit: "Book Appointment",
                success_title: "Successfully booked!", success_desc: "We look forward to seeing you at the appointed time.", btn_home: "Back to home", widget_title: "Booking Reminder", widget_cancel: "Cancel my booking", widget_close: "Hide", any_master: "Any available barber",
                review_title: "Rate your Master", review_placeholder: "Your review (optional)", review_send: "Submit Review", reviews_public_title: "Our Client Reviews", reviews_empty: "No reviews yet. Be the first!", review_success: "✅ Thank you for your feedback!",
                verified_visit_badge: "✓ Verified visit", verified_reviews_summary: "verified visits", verified_you_have_visit: "✓ You have a completed visit — your review will show a Verified badge",
                fav_add_title: "Add to Favorites", fav_saved_title: "Saved in Favorites (click to remove)", fav_toast_added: "❤️ Added to Favorites", fav_toast_removed: "Removed from Favorites",
                auth_modal_title_booking: "Quick sign-in", auth_modal_desc_booking: "Sign in for perks and booking history, or continue as a guest.", auth_modal_title_review: "Sign in to review", auth_modal_desc_review: "Sign in with Google — then the review form will open.", auth_guest_skip: "Skip and book", review_auth_later: "Not now", review_auth_gate: "To leave a review about your barber, sign in with Google.", review_auth_btn: "Sign in and review",
                stat_masters: "Masters", stat_today: "Today", stat_rating: "Rating", stat_total: "Clients",
                ai_promo_title: "Smart AI Selection", ai_promo_desc: "Deep facial analysis to find your ideal look using neural networks",
                chat_header: "Barber Assistant", chat_welcome: "Hi! I'm your personal AI Assistant. Ask me anything about haircuts, masters, or pricing. How can I help you?", chat_typing: "Bot is typing...", chat_placeholder: "Ask something...",
                msg_err_fill: "Please fill all fields correctly.",
                msg_tg_format: "🔥 New booking!\\nName: {name}\\nPhone: {phone}\\nService: {service}\\nMaster: {master}\\nDate: {date} at {time}\\nPrice: {price} сом",
                def_review: "The haircut was great!",
                day_today: "Today", day_tomorrow: "Tomorrow", mode_solo: "Direct booking with barber",
                step_solo_1: "1. Service", step_solo_2: "2. Time", step_solo_3: "3. Confirm",
                tip_day_over: "Working day has ended", tip_day_closed: "Day off / closed date", tip_master_off: "Barber's day off",
                no_dates_2w: "No available dates in the next 2 weeks",
                or_upper: "OR", portfolio_label: "Portfolio", btn_leave_review: "Leave a review", wa_step2_title: "Send booking to barbershop"
            },
            uz: {
                menu_btn: "← Menyu", back_to_map: "Xaritaga qaytish", mode_online: "Onlayn yozilish",
                step_p1: "1. Xizmat", step_p2: "2. Usta", step_p3: "3. Vaqt", step_p4: "4. Tasdiq",
                title: "Brutal Barbershop", subtitle: "Shaharning eng yaxshi ustalariga onlayn yoziling.",
                step1_master: "Usta tanlang", step2_service: "Xizmatni tanlang", btn_next: "Keyingi", btn_back: "Orqaga", step3_date: "Sanani tanlang", step3_time: "Vaqtni tanlang",
                step4_title: "Kontaktlaringiz", label_name: "Ismingiz", placeholder_name: "Sardor", label_phone: "Telefon raqami", details: "Yozuv tafsilotlari:", btn_submit: "Yozilish",
                success_title: "Muvaffaqiyatli yozildingiz!", success_desc: "Sizni belgilangan vaqtda kutib qolamiz.", btn_home: "Bosh sahifaga", widget_title: "Eslatma", widget_cancel: "Bekor qilish", widget_close: "Yashirish", any_master: "Istalgan bo'sh usta",
                review_title: "Ustani baholang", review_placeholder: "Fikringiz (ixtiyoriy)", review_send: "Yuborish", reviews_public_title: "Mijozlarimiz fikrlari", reviews_empty: "Hozircha sharhlar yo'q. Birinchi bo'ling!", review_success: "✅ Sharh uchun rahmat!",
                verified_visit_badge: "✓ Tasdiqlangan tashrif", verified_reviews_summary: "tasdiqlangan", verified_you_have_visit: "✓ Sizda yakunlangan tashrif bor — sharhingizda tasdiq belgisi chiqadi",
                fav_add_title: "Saralanganlarga qo'shish", fav_saved_title: "Saralanganlarda", fav_toast_added: "❤️ Saralanganlarga qo'shildi", fav_toast_removed: "Saralanganlardan olib tashlandi",
                auth_modal_title_booking: "Tezkor kirish", auth_modal_desc_booking: "Bonuslar va tarix uchun kiring yoki mehmon sifatida davom eting.", auth_modal_title_review: "Sharh uchun kirish", auth_modal_desc_review: "Google orqali kiring — keyin sharh formasi ochiladi.", auth_guest_skip: "Mehmon sifatida yozilish", review_auth_later: "Keyinroq", review_auth_gate: "Usta haqida sharh qoldirish uchun Google orqali kiring.", review_auth_btn: "Kirish va sharh",
                stat_masters: "Ustalar", stat_today: "Bugun", stat_rating: "Reyting", stat_total: "Mijozlar",
                ai_promo_title: "Aqlli sun'iy intellekt tanlovi", ai_promo_desc: "Sun'iy intellekt yordamida yuzingizni chuqur tahlil qilib, mos obrazni tanlash",
                chat_header: "Barber Yordamchi", chat_welcome: "Salom! Men shaxsiy AI yordamchingizman. Menga soch turmaklari, ustalar va narxlar haqida savol berishingiz mumkin. Qanday yordam bera olaman?", chat_typing: "Bot yozmoqda...", chat_placeholder: "Biror narsa so'rang...",
                msg_err_fill: "Iltimos, barcha maydonlarni to'g'ri to'ldiring.",
                msg_tg_format: "🔥 Yangi yozuv!\\nIsm: {name}\\nTelefon: {phone}\\nXizmat: {service}\\nUsta: {master}\\nSana: {date} soat {time}\\nNarxi: {price} сом",
                def_review: "Soch turmagi ajoyib!",
                day_today: "Bugun", day_tomorrow: "Ertaga", mode_solo: "Ustaga shaxsiy yozilish",
                step_solo_1: "1. Xizmat", step_solo_2: "2. Vaqt", step_solo_3: "3. Tasdiq",
                tip_day_over: "Ish kuni yakunlangan", tip_day_closed: "Dam olish / yopiq sana", tip_master_off: "Ustaning dam olish kuni",
                no_dates_2w: "Yaqin 2 hafta ichida bo'sh sana yo'q",
                or_upper: "YOKI", portfolio_label: "Ishlar", btn_leave_review: "Sharh qoldirish", wa_step2_title: "Yozuvni barbershopga yuboring"
            },
            kg: {
                menu_btn: "← Меню", back_to_map: "Картага кайтуу", mode_online: "Онлайн-жазылуу",
                step_p1: "1. Кызмат", step_p2: "2. Чебер", step_p3: "3. Убакыт", step_p4: "4. Бронь",
                title: "Катаал Чачтарач", subtitle: "Шаардын эң мыкты чеберлерине онлайн жазылыңыз.",
                step1_master: "Чеберди тандаңыз", step2_service: "Кызматты тандаңыз", btn_next: "Кийинки", btn_back: "Артка", step3_date: "Датаны тандаңыз", step3_time: "Убакытты тандаңыз",
                step4_title: "Байланыштарыңыз", label_name: "Атыңыз", placeholder_name: "Азамат", label_phone: "Телефон номери", details: "Жазуунун чоо-жайы:", btn_submit: "Жазылуу",
                success_title: "Ийгиликтүү жазылдыңыз!", success_desc: "Сизди белгиленген убакытта күтөбүз.", btn_home: "Башкы бетке", widget_title: "Эскертүү", widget_cancel: "Жоюу", widget_close: "Жашыруу", any_master: "Каалаган чебер",
                review_title: "Чеберге баа бериңиз", review_placeholder: "Сиздин оюңуз (милдеттүү эмес)", review_send: "Жөнөтүү", reviews_public_title: "Кардарларыбыздын сын-пикирлери", reviews_empty: "Азырынча сын-пикирлер жок. Биринчи болуңуз!", review_success: "✅ Пикириңиз үчүн рахмат!",
                verified_visit_badge: "✓ Тастыкталган баруу", verified_reviews_summary: "тастыкталган", verified_you_have_visit: "✓ Сиздин аяктаган жазууңуз бар — пикириңизде жашыл белги чыгат",
                fav_add_title: "Тандалмаларга кошуу", fav_saved_title: "Тандалмаларда", fav_toast_added: "❤️ Тандалмаларга кошулду", fav_toast_removed: "Тандалмалардан өчүрүлдү",
                auth_modal_title_booking: "Тез кирүү", auth_modal_desc_booking: "Бонустар жана тарых үчүн кириңиз же конок катары улантыңыз.", auth_modal_title_review: "Пикир үчүн кирүү", auth_modal_desc_review: "Google аркылуу кириңиз — андан кийин пикир формасы ачылат.", auth_guest_skip: "Конок катары жазылуу", review_auth_later: "Кийин", review_auth_gate: "Чебер жөнүндө пикир калтыруу үчүн Google аркылуу кириңиз.", review_auth_btn: "Кирүү жана пикир",
                stat_masters: "Чеберлер", stat_today: "Бүгүн", stat_rating: "Рейтинг", stat_total: "Кардарлар",
                ai_promo_title: "Акылдуу ЖИ тандоосу", ai_promo_desc: "Бетти терең анализдөө жана жасалма интеллект менен идеалдуу образды тандоо",
                chat_header: "Чачтарач жардамчысы", chat_welcome: "Салам! Мен сиздин жеке ЖИ жардамчыңызмын. Чач кыркуу, чеберлер жана баалар жөнүндө сураңыз. Кантип жардам бере алам?", chat_typing: "Бот жазып жатат...", chat_placeholder: "Бир нерсе сураңыз...",
                msg_err_fill: "Сураныч, бардык талааларды туура толтуруңуз.",
                msg_tg_format: "🔥 Жаңы жазуу!\\nАты: {name}\\nТелефон: {phone}\\nКызмат: {service}\\nЧебер: {master}\\nДата: {date} саат {time}\\nБаасы: {price} сом",
                def_review: "Чач кыркуу сонун болду!",
                day_today: "Бүгүн", day_tomorrow: "Эртең", mode_solo: "Чеберге жеке жазылуу",
                step_solo_1: "1. Кызмат", step_solo_2: "2. Убакыт", step_solo_3: "3. Бронь",
                tip_day_over: "Иш күнү аяктады", tip_day_closed: "Дем алыш / жабык күн", tip_master_off: "Чебердин дем алышы",
                no_dates_2w: "Жакынкы 2 жумада бош күн жок",
                or_upper: "ЖЕ", portfolio_label: "Иштер", btn_leave_review: "Пикир калтыруу", wa_step2_title: "Жазууну барбершопко жөнөтүңүз"
            },
            kz: {
                menu_btn: "← Мәзір", back_to_map: "Картаға оралу", mode_online: "Онлайн-жазылу",
                step_p1: "1. Қызмет", step_p2: "2. Шебер", step_p3: "3. Уақыт", step_p4: "4. Бронь",
                title: "Барбершоп", subtitle: "Қаланың үздік шеберлеріне бірнеше басу арқылы онлайн жазылыңыз.",
                step1_master: "Шеберді таңдаңыз", step2_service: "Қызметті таңдаңыз", btn_next: "Келесі", btn_back: "Артқа", step3_date: "Күнді таңдаңыз", step3_time: "Уақытты таңдаңыз",
                step4_title: "Байланыс деректеріңіз", label_name: "Атыңыз", placeholder_name: "Ерлан", label_phone: "Телефон нөмірі", details: "Жазылу мәліметтері:", btn_submit: "Жазылу",
                success_title: "Сіз сәтті жазылдыңыз!", success_desc: "Сізді белгіленген уақытта күтеміз.", btn_home: "Басты бетке", widget_title: "Жазылу туралы ескерту", widget_cancel: "Жазылуды болдырмау", widget_close: "Жасыру", any_master: "Кез келген бос шебер",
                review_title: "Шебердің жұмысын бағалаңыз", review_placeholder: "Пікіріңіз (міндетті емес)", review_send: "Пікір жіберу", reviews_public_title: "Клиенттеріміздің пікірлері", reviews_empty: "Әзірге пікірлер жоқ. Бірінші болыңыз!", review_success: "✅ Пікіріңізге рақмет!",
                verified_visit_badge: "✓ Расталған сапар", verified_reviews_summary: "расталған", verified_you_have_visit: "✓ Сізде аяқталған жазылу бар — пікіріңізде жасыл белгі шығады",
                fav_add_title: "Таңдаулыларға қосу", fav_saved_title: "Таңдаулыларда", fav_toast_added: "❤️ Таңдаулыларға қосылды", fav_toast_removed: "Таңдаулылардан алынды",
                auth_modal_title_booking: "Жылдам кіру", auth_modal_desc_booking: "Бонустар мен жазылу тарихын сақтау үшін кіріңіз немесе тіркеусіз жалғастырыңыз.", auth_modal_title_review: "Пікір қалдыру үшін кіру", auth_modal_desc_review: "Google арқылы кіріңіз — содан кейін пікір формасы ашылады.", auth_guest_skip: "Тіркеусіз жазылу", review_auth_later: "Кейінірек", review_auth_gate: "Шебер туралы пікір қалдыру үшін Google арқылы кіріңіз.", review_auth_btn: "Кіру және пікір қалдыру",
                stat_masters: "Шеберлер", stat_today: "Бүгін", stat_rating: "Рейтинг", stat_total: "Клиенттер",
                ai_promo_title: "ЖИ арқылы таңдау", ai_promo_desc: "Жасанды интеллект көмегімен бет пішінін талдау және мінсіз шаш үлгісін таңдау",
                chat_header: "Барбер-Көмекші", chat_welcome: "Сәлем! Мен сіздің жеке ЖИ-көмекшіңізбін. Шаш үлгілері, шеберлер мен бағалар туралы кез келген сұраққа жауап беремін!", chat_typing: "Бот жазуда...", chat_placeholder: "Бірдеңе сұраңыз...",
                msg_err_fill: "Барлық өрістерді дұрыс толтырыңыз.",
                msg_tg_format: "🔥 Жаңа жазылу!\\nАты: {name}\\nТелефон: {phone}\\nҚызмет: {service}\\nШебер: {master}\\nКүні: {date} сағат {time}\\nБағасы: {price} сом",
                def_review: "Шаш қию өте керемет болды!",
                day_today: "Бүгін", day_tomorrow: "Ертең", mode_solo: "Шеберге жеке жазылу",
                step_solo_1: "1. Қызмет", step_solo_2: "2. Уақыт", step_solo_3: "3. Бронь",
                tip_day_over: "Жұмыс күні аяқталды", tip_day_closed: "Демалыс / жабық күн", tip_master_off: "Шебердің демалысы",
                no_dates_2w: "Алдағы 2 аптада бос күн жоқ",
                or_upper: "НЕМЕСЕ", portfolio_label: "Жұмыстар", btn_leave_review: "Пікір қалдыру", wa_step2_title: "Жазылуды барбершопқа жіберіңіз"
            }
        };

        const locales = { ru: 'ru-RU', en: 'en-US', uz: 'uz-Latn-UZ', kg: 'ky-KG', kz: 'kk-KZ' };
        let currentLang = (window.BarberLang && window.BarberLang.resolveInitial)
            ? window.BarberLang.resolveInitial()
            : (localStorage.getItem('barber_lang') || localStorage.getItem('adminLang') || 'ru');
        if (window.BM_I18N_INDEX_EXTRA) Object.assign(i18n, window.BM_I18N_INDEX_EXTRA);
        if (!i18n[currentLang]) currentLang = 'ru';

        function changeLanguage(lang, isUserInitiated) {
            if (!i18n[lang]) lang = 'ru';
            currentLang = lang;
            if (window.BarberLang && window.BarberLang.save) {
                window.BarberLang.save(lang);
            } else {
                localStorage.setItem('barber_lang', lang);
                localStorage.setItem('adminLang', lang);
            }
            if (window.BarberCurrency) window.BarberCurrency.syncByLang(lang);
            const langSel = document.getElementById('lang-select');
            if (langSel) langSel.value = lang;
            document.querySelectorAll('[data-i18n]').forEach(el => { const key = el.getAttribute('data-i18n'); if (i18n[lang] && i18n[lang][key]) el.innerText = i18n[lang][key]; });
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const key = el.getAttribute('data-i18n-placeholder'); if (i18n[lang] && i18n[lang][key]) el.placeholder = i18n[lang][key]; });
            if (typeof applySettings === 'function') applySettings(store.settings);
            if(currentStep === 1) renderServicesUI();
            if(currentStep === 2) renderMastersUI();
            if(currentStep === 3) renderDates();
            if(currentStep === 4) updateSummary();
            loadMyBookings();
            if (typeof renderPublicReviews === 'function') renderPublicReviews();
            const authOv = document.getElementById('auth-modal-overlay');
            if (authOv && authOv.style.display === 'flex') applyAuthModalConfig(authModalMode);
            if (isUserInitiated && window.BarberLang && window.BarberLang.showToast) {
                window.BarberLang.showToast(lang);
            }
        }
        if (window.BarberLang && window.BarberLang.listenCrossTab) {
            window.BarberLang.listenCrossTab((l) => changeLanguage(l, false));
        }

        function fmtPrice(amount, baseCurr) {
            const base = baseCurr || (store.settings && store.settings.currency) || 'KGS';
            return window.BarberCurrency ? window.BarberCurrency.format(amount, base) : (amount + ' сом');
        }

        function changeCurrency(code) {
            if (window.BarberCurrency) window.BarberCurrency.setActive(code, true);
            if (currentStep === 1) renderServicesUI();
            if (currentStep === 4) updateSummary();
            loadMyBookings();
        }

        // DB Fetchers & Store (Firebase Architecture)
        const DB_BOOKINGS = 'barber_bookings';
        const DB_MY_HISTORY = 'barber_my_history'; // client-specific, remains in localStorage
        const DB_REVIEWS = 'barber_reviews';
        const DB_DISABLED_DATES = 'barber_disabled_dates';

        // ВАЖНО: дефолты 1-в-1 совпадают с admin.js, чтобы клиент видел ровно то же, что и владелец в админке
        const defaultServices = [
            { id: 'haircut', price: 1500, duration: 60, strings: { ru: { title: "Мужская стрижка", desc: "Мытье головы, стрижка, укладка" }, en: { title: "Men's Haircut", desc: "Hair wash, haircut, styling" }, uz: { title: "Erkaklar soch turmagi", desc: "Soch yuvish, soch kesish, turmaklash" }, kg: { title: "Эркектердин чач кыркуусу", desc: "Чач жуу, чач кыркуу, жасалгалоо" }, kz: { title: "Ерлер шаш қиюы", desc: "Бас жуу, шаш қию, сәндеу" } } },
            { id: 'beard', price: 1000, duration: 30, strings: { ru: { title: "Оформление бороды", desc: "Распаривание, коррекция формы, масло" }, en: { title: "Beard Styling", desc: "Steaming, shaping, oil" }, uz: { title: "Soqol olish", desc: "Bug'lash, shakl berish, yog'" }, kg: { title: "Сакал коюу", desc: "Буулоо, форма берүү, май" }, kz: { title: "Сақал сәндеу", desc: "Булау, пішінін түзету, май" } } }
        ];
        const defaultMasters = [
            { id: 'm1', name: 'Мастер Алексей', share: 50, productShare: 10, workingDays: [1,2,3,4,5,6,0] },
            { id: 'm2', name: 'Мастер Иван', share: 50, productShare: 10, workingDays: [1,2,3,4,5,6,0] }
        ];
        const defaultSettings = { openTime: '10:00', closeTime: '21:00' };

        function getServiceStrings(s, lang) {
            if (s && s.strings && typeof s.strings === 'object') {
                const tr = s.strings[lang] || s.strings.ru || Object.values(s.strings)[0];
                if (tr && tr.title) {
                    return {
                        title: tr.title,
                        desc: tr.desc || 'Профессиональная работа мастера',
                        ruTitle: (s.strings.ru && s.strings.ru.title) ? s.strings.ru.title : tr.title
                    };
                }
            }
            const title = (s && (s.name || s.title)) ? (s.name || s.title) : 'Услуга';
            const desc = (s && (s.desc || s.description)) ? (s.desc || s.description) : 'Профессиональная работа мастера';
            return { title, desc, ruTitle: title };
        }

        const store = {
            bookings: [], reviews: [], disabledDates: [],
            services: defaultServices, masters: defaultMasters, settings: defaultSettings
        };

        // ═══ INTERACTIVE LEAFLET MAP & BOTTOM SHEET (YANDEX GO / AIRBNB STYLE) ═══
        function getCatalogBarbershopInfo() {
            const tenantId = window.appDB ? String(window.appDB.tenantId) : '';
            const customMap = (window.BarberMobileBridge && window.BarberMobileBridge.getCustomLocationsLocal)
                ? window.BarberMobileBridge.getCustomLocationsLocal()
                : {};
            if (customMap && customMap[tenantId]) {
                return customMap[tenantId];
            }
            if (Array.isArray(window.BARBERSHOPS_DATA)) {
                const found = window.BARBERSHOPS_DATA.find(s => String(s.id) === tenantId);
                if (found) return found;
            }
            try {
                const globalTenants = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]');
                if (Array.isArray(globalTenants)) {
                    const bound = globalTenants.find(t => String(t.id) === tenantId);
                    if (bound) {
                        if (bound.catalogId) {
                            if (customMap && customMap[bound.catalogId]) return customMap[bound.catalogId];
                            if (Array.isArray(window.BARBERSHOPS_DATA)) {
                                const foundByCat = window.BARBERSHOPS_DATA.find(s => String(s.id) === String(bound.catalogId));
                                if (foundByCat) return foundByCat;
                            }
                        }
                        if (bound.shopName) {
                            return {
                                id: tenantId,
                                name: bound.shopName,
                                city: 'Бишкек',
                                address: '',
                                phone: bound.email !== '—' ? (bound.email || '') : '',
                                lat: bound.customLat || 42.8746,
                                lon: bound.customLon || 74.5698,
                                rating: 5.0
                            };
                        }
                    }
                }
            } catch (e) {}
            return null;
        }

        function isSoloBookingMode() {
            const params = new URLSearchParams(window.location.search);
            if (params.get('solo') === '1' || Boolean(store.settings && (store.settings.soloMode || store.settings.isSoloMaster))) return true;
            try {
                const tid = window.appDB ? String(window.appDB.tenantId) : '';
                const tenants = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]');
                if (tid && Array.isArray(tenants) && tenants.some(t => String(t.id) === tid && t.role === 'master')) {
                    return true;
                }
            } catch (e) {}
            return false;
        }

        function getDB(key) { 
            if (key === DB_BOOKINGS) return store.bookings;
            if (key === DB_REVIEWS) return store.reviews;
            if (key === 'barber_disabled_dates') {
                return Array.isArray(store.settings && store.settings.disabledDates)
                    ? store.settings.disabledDates
                    : (store.disabledDates || []);
            }
            if (key === DB_MY_HISTORY) return JSON.parse(localStorage.getItem(key)) || [];
            return [];
        }
        function saveDB(key, data) { 
            if (key === DB_MY_HISTORY) localStorage.setItem(key, JSON.stringify(data));
        }
        function getServices() { return store.services; }
        function getMasters() {
            if (isSoloBookingMode()) {
                const s = store.settings || {};
                const urlShopName = new URLSearchParams(window.location.search).get('shopName');
                const catInfo = typeof getCatalogBarbershopInfo === 'function' ? getCatalogBarbershopInfo() : null;
                const soloName = s.soloMasterName || s.shopName || urlShopName || (catInfo && catInfo.name) || ('Топ-Мастер #' + (window.appDB ? window.appDB.tenantId : '1'));
                const dayMap = { 'ВС': 0, 'ПН': 1, 'ВТ': 2, 'СР': 3, 'ЧТ': 4, 'ПТ': 5, 'СБ': 6 };
                let resolvedDays = [1, 2, 3, 4, 5, 6, 0];
                if (Array.isArray(s.workingDays)) {
                    resolvedDays = s.workingDays;
                } else if (Array.isArray(s.soloWorkDays)) {
                    resolvedDays = s.soloWorkDays.map(d => dayMap[d]).filter(v => v !== undefined);
                }
                const isActive = s.soloMasterActive !== undefined ? Boolean(s.soloMasterActive) : (s.active !== false);
                const firstMaster = Array.isArray(store.masters) && store.masters[0] ? store.masters[0] : null;
                return [{
                    id: window.appDB ? String(window.appDB.tenantId) : 'solo_1',
                    name: soloName,
                    photo: s.soloMasterPhoto || (firstMaster && firstMaster.photo) || '',
                    description: s.soloMasterSpec || 'Частный мастер • Индивидуальная запись',
                    workingDays: resolvedDays,
                    active: isActive
                }];
            }
            return store.masters;
        }
        function getSettings() {
            const st = store.settings || {};
            return {
                ...st,
                openTime: st.openTime || st.soloWorkStart || '10:00',
                closeTime: st.closeTime || st.soloWorkEnd || '21:00'
            };
        }

        let currentStep = 1;
        let rescheduleBookingId = null;
        let _repeatApplied = false;
        let _portfolioPhotos = [];
        let _portfolioLbIndex = 0;
        let bookingData = { id: null, masterId: null, masterName: null, serviceKey: null, serviceRuName: null, price: null, duration: 60, date: null, time: null, name: '', phone: '', timestamp: null };
        let bookingFinalizeInProgress = false;

        function renderLiveStats() {
            const masters = getMasters().filter(m => m.active !== false);
            const bookings = getDB(DB_BOOKINGS).filter(b => b.status !== 'cancelled');
            const reviews = getDB(DB_REVIEWS);
            const todayIso = window.BookingLogic ? window.BookingLogic.getLocalIsoDate() : new Date().toISOString().split('T')[0];
            const todayCount = bookings.filter(b => b.date === todayIso).length;
            const totalClients = [...new Set(bookings.map(b => b.phone).filter(Boolean))].length || bookings.length;
            let avgRating = '5.0';
            if (reviews.length > 0) {
                const sum = reviews.reduce((a, r) => a + parseInt(r.rating || 5), 0);
                avgRating = (sum / reviews.length).toFixed(1);
            } else {
                const catShop = getCatalogBarbershopInfo();
                if (catShop && catShop.rating) avgRating = Number(catShop.rating).toFixed(1);
            }
            const elMasters = document.getElementById('stat-masters');
            const elToday = document.getElementById('stat-today');
            const elRating = document.getElementById('stat-rating');
            const elTotal = document.getElementById('stat-total');
            if (elMasters) elMasters.textContent = masters.length;
            if (elToday) elToday.textContent = todayCount;
            if (elRating) elRating.textContent = avgRating;
            if (elTotal) elTotal.textContent = totalClients || bookings.length || '0';

            // Don't show dead-looking "0 Сегодня · 0 Клиентов" counters on fresh salons
            const statsWrap = document.getElementById('live-stats-wrap');
            const hideBySetting = Boolean(store.settings && store.settings.design && store.settings.design.hideStats);
            if (statsWrap) {
                const hasRealActivity = todayCount > 0 || totalClients > 0 || reviews.length > 0;
                statsWrap.style.display = (!hideBySetting && hasRealActivity) ? '' : 'none';
            }
        }

        function formatTenantTitle(tid) {
            if (!tid) return 'Барбершоп';
            return String(tid)
                .replace(/^kg-2gis-\d+$/i, 'Барбершоп')
                .replace(/[_-]+/g, ' ')
                .replace(/\b\w/g, c => c.toUpperCase());
        }

        function applySettings(settings) {
            const st = settings || store.settings || {};
            const urlParams = new URLSearchParams(window.location.search);
            const urlShopName = urlParams.get('shopName');
            const catShop = getCatalogBarbershopInfo();
            const solo = isSoloBookingMode();

            if (window.BarberCurrency) {
                const tid = window.appDB ? String(window.appDB.tenantId) : '';
                if (!window._currencyInitializedForTenant || window._currencyInitializedForTenant !== tid) {
                    window._currencyInitializedForTenant = tid;
                    window.BarberCurrency.autoSelectByCountry(catShop || tid, st.city || (catShop && catShop.city));
                } else {
                    window.BarberCurrency.syncSelects(window.BarberCurrency.getActive());
                }
            }

            const badgeTextEl = document.getElementById('booking-mode-badge-text');
            const avatarLetterEl = document.getElementById('shop-avatar-letter');
            const avatarImgEl = document.getElementById('shop-avatar-img');
            const step2Pill = document.getElementById('step-ind-2');
            const step1Pill = document.getElementById('step-ind-1');
            const step3Pill = document.getElementById('step-ind-3');
            const step4Pill = document.getElementById('step-ind-4');
            const aiWrap = document.getElementById('ai-promo-wrap');

            const applyHeaderAvatar = (photoUrl, fallbackTitle) => {
                const letter = ((fallbackTitle || '').trim().charAt(0) || 'B').toUpperCase();
                if (avatarLetterEl) {
                    avatarLetterEl.textContent = letter;
                    avatarLetterEl.style.display = photoUrl ? 'none' : '';
                }
                if (avatarImgEl) {
                    if (photoUrl) {
                        avatarImgEl.src = photoUrl;
                        avatarImgEl.style.display = 'block';
                    } else {
                        avatarImgEl.style.display = 'none';
                        avatarImgEl.removeAttribute('src');
                    }
                }
            };

            if (solo) {
                const soloName = st.soloMasterName || (st.shopName && st.shopName !== 'Брутальный Барбершоп' ? st.shopName : null) || urlShopName || ('Топ-Мастер #' + (window.appDB ? window.appDB.tenantId : '1'));
                const soloSpec = st.soloMasterSpec || 'Частный мастер • Запись напрямую без ожидания';
                const firstMaster = Array.isArray(store.masters) && store.masters[0] ? store.masters[0] : null;
                const soloPhoto = st.soloMasterPhoto || (firstMaster && firstMaster.photo) || (catShop && (catShop.avatar || catShop.photo)) || '';

                const Lcur = i18n[currentLang] || i18n.ru;
                if (badgeTextEl) badgeTextEl.textContent = Lcur.mode_solo || 'Личная запись к мастеру';
                applyHeaderAvatar(soloPhoto, soloName);
                document.title = soloName + ' — Онлайн-запись';
                document.querySelectorAll('[data-i18n="title"]').forEach(el => { el.textContent = soloName; });
                document.querySelectorAll('[data-i18n="subtitle"]').forEach(el => {
                    const rawAddr = String(st.address || '').trim();
                    const isPlaceholderAddr = !rawAddr || rawAddr === 'Адрес указан на карте' || rawAddr === 'Точка с карты Super Admin';
                    const locText = isPlaceholderAddr ? String(st.city || '').trim() : [st.city, rawAddr].filter(Boolean).join(', ');
                    const cleanSpec = String(soloSpec || '').replace(/\s*•\s*/g, ', ').trim();
                    const hoursText = `${st.openTime || '10:00'}–${st.closeTime || '21:00'}`;
                    el.textContent = [locText, cleanSpec, hoursText].filter(Boolean).join(' · ');
                });

                if (step2Pill) step2Pill.style.display = 'none';
                if (step1Pill) step1Pill.textContent = Lcur.step_solo_1 || '1. Услуга';
                if (step3Pill) step3Pill.textContent = Lcur.step_solo_2 || '2. Время';
                if (step4Pill) step4Pill.textContent = Lcur.step_solo_3 || '3. Бронь';
                if (aiWrap) aiWrap.style.display = 'none';

                window._currentShopFavMeta = {
                    id: (catShop && catShop.id) ? String(catShop.id) : (window.appDB ? String(window.appDB.tenantId) : ''),
                    targetId: window.appDB ? String(window.appDB.tenantId) : '',
                    tenantId: window.appDB ? String(window.appDB.tenantId) : '',
                    name: soloName,
                    title: soloName,
                    kind: soloSpec || 'Соло-мастер',
                    city: st.city || (catShop && catShop.city) || 'Бишкек',
                    address: st.address || (catShop && catShop.address) || '',
                    avatar: soloPhoto || '',
                    isSolo: true,
                    rating: Number((catShop && catShop.rating) || 5.0),
                    reviews: Number((catShop && catShop.reviews) || (Array.isArray(store.reviews) ? store.reviews.length : 0))
                };
                if (window.BarberMobileBridge && window.BarberMobileBridge.setDynamicManifest && window.appDB && window.appDB.tenantId) {
                    window.BarberMobileBridge.setDynamicManifest({ role: 'shop', id: String(window.appDB.tenantId), solo: true, name: soloName });
                }
            } else {
                const customName = (window.appDB && window.appDB.tenantId === 'shine_barbershop') ? 'Shine Barbershop' : null;
                const savedName = (st.shopName && st.shopName !== 'Брутальный Барбершоп') ? st.shopName : null;
                const effectiveName = savedName || urlShopName || (catShop && catShop.name) || customName || formatTenantTitle(window.appDB && window.appDB.tenantId);
                const shopPhoto = st.shopLogo || (catShop && (catShop.avatar || catShop.photo)) || '';

                if (badgeTextEl) badgeTextEl.textContent = '● Онлайн-запись';
                applyHeaderAvatar(shopPhoto, effectiveName);
                document.title = effectiveName + ' — Онлайн-запись';
                document.querySelectorAll('[data-i18n="title"]').forEach(el => { el.textContent = effectiveName; });

                if (catShop && (catShop.address || catShop.city)) {
                    const addrParts = [];
                    const rawAddr = String(catShop.address || '').trim();
                    const rawCity = String(catShop.city || '').trim();
                    if (rawCity && rawAddr) {
                        const hasCity = rawAddr.toLowerCase().includes(rawCity.toLowerCase());
                        addrParts.push(hasCity ? rawAddr : `${rawCity}, ${rawAddr}`);
                    } else if (rawAddr) addrParts.push(rawAddr);
                    else if (rawCity) addrParts.push(rawCity);
                    // Часы работы берём из настроек админки (приоритет), а не из старого каталога карты
                    if (st.openTime && st.closeTime) addrParts.push(`${st.openTime}–${st.closeTime === '24:00' ? '00:00' : st.closeTime}`);
                    else if (catShop.hours) addrParts.push(catShop.hours);
                    if (catShop.phone) addrParts.push(catShop.phone);
                    document.querySelectorAll('[data-i18n="subtitle"]').forEach(el => {
                        el.textContent = addrParts.join(' · ');
                    });
                } else if (st.address) {
                    document.querySelectorAll('[data-i18n="subtitle"]').forEach(el => {
                        el.textContent = `${st.address} · ${st.openTime || '10:00'}–${st.closeTime || '21:00'}`;
                    });
                }

                const phoneInp = document.getElementById('client-phone');
                if (phoneInp) {
                    const isUzCity = (catShop && (catShop.country === 'Узбекистан' || ['Ташкент', 'Самарканд', 'Бухара', 'Фергана', 'Андижан', 'Наманган'].includes(catShop.city))) ||
                        ['Ташкент', 'Самарканд', 'Бухара'].includes(st.city || '');
                    const isKzCity = (catShop && (catShop.country === 'Казахстан' || ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе'].includes(catShop.city))) ||
                        ['Алматы', 'Астана', 'Шымкент'].includes(st.city || '');
                    phoneInp.placeholder = isUzCity ? '+998 (90) 123-45-67' : (isKzCity ? '+7 (701) 123-45-67' : '+996 (555) 00-00-00');
                }

                window._currentShopFavMeta = {
                    id: (catShop && catShop.id) ? String(catShop.id) : (window.appDB ? String(window.appDB.tenantId) : ''),
                    targetId: window.appDB ? String(window.appDB.tenantId) : '',
                    tenantId: window.appDB ? String(window.appDB.tenantId) : '',
                    name: effectiveName,
                    title: effectiveName,
                    kind: 'Барбершоп',
                    city: st.city || (catShop && catShop.city) || 'Бишкек',
                    address: st.address || (catShop && catShop.address) || '',
                    avatar: shopPhoto || '',
                    isSolo: false,
                    rating: Number((catShop && catShop.rating) || 5.0),
                    reviews: Number((catShop && catShop.reviews) || (Array.isArray(store.reviews) ? store.reviews.length : 0))
                };
                if (window.BarberMobileBridge && window.BarberMobileBridge.setDynamicManifest && window.appDB && window.appDB.tenantId) {
                    window.BarberMobileBridge.setDynamicManifest({ role: 'shop', id: String(window.appDB.tenantId), solo: false, name: effectiveName });
                }

                if (step2Pill) step2Pill.style.display = '';
                if (step1Pill) step1Pill.textContent = '1. Услуга';
                if (step2Pill) step2Pill.textContent = '2. Мастер';
                if (step3Pill) step3Pill.textContent = '3. Время';
                if (step4Pill) step4Pill.textContent = '4. Бронь';
            }

            if (typeof renderFavoritesUI === 'function') renderFavoritesUI();

            if (st && st.design) {
                const des = st.design;
                if (des.accentColor && des.accentColor.toLowerCase() !== '#ffffff' && des.accentColor.toLowerCase() !== '#fff') {
                    document.documentElement.style.setProperty('--burgundy', des.accentColor);
                    document.documentElement.style.setProperty('--accent', des.accentColor);
                    document.documentElement.style.setProperty('--accent-brand', des.accentColor);
                    document.documentElement.style.setProperty('--burgundy-soft', des.accentColor + '14');
                    document.documentElement.style.setProperty('--burgundy-line', des.accentColor + '33');
                }
                let stEl = document.getElementById('live-stats-wrap');
                if (stEl && des.hideStats) stEl.style.display = 'none';
                if (!solo && aiWrap) aiWrap.style.display = des.hideAi ? 'none' : '';
                let revEl = document.getElementById('public-reviews');
                if (revEl) revEl.style.display = des.hideReviews ? 'none' : '';
            }
            if (typeof renderLiveStats === 'function') renderLiveStats();
            if (typeof renderPortfolioShowcase === 'function') renderPortfolioShowcase(st);
        }

        function renderPortfolioShowcase(st) {
            const wrap = document.getElementById('portfolio-showcase-wrap');
            const strip = document.getElementById('portfolio-strip');
            const cnt = document.getElementById('portfolio-count-pill');
            if (!wrap || !strip) return;
            const list = (st && Array.isArray(st.portfolio)) ? st.portfolio.filter(p => p && p.url).slice(0, 8) : [];
            _portfolioPhotos = list;
            if (!list.length) { wrap.style.display = 'none'; return; }
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            if (cnt) cnt.textContent = String(list.length);
            strip.innerHTML = list.map((p, idx) => `<button type="button" class="portfolio-thumb" onclick="openPortfolioLightbox(${idx})"><img src="${esc(p.url)}" alt="Работа ${idx + 1}" loading="lazy"></button>`).join('');
            wrap.style.display = '';
        }

        window.openPortfolioLightbox = function (idx) {
            if (!_portfolioPhotos.length) return;
            _portfolioLbIndex = ((idx % _portfolioPhotos.length) + _portfolioPhotos.length) % _portfolioPhotos.length;
            const lb = document.getElementById('portfolio-lightbox');
            const img = document.getElementById('portfolio-lb-img');
            if (img) img.src = _portfolioPhotos[_portfolioLbIndex].url;
            if (lb) lb.style.display = 'flex';
        };
        window.stepPortfolioLightbox = function (delta) {
            if (!_portfolioPhotos.length) return;
            window.openPortfolioLightbox(_portfolioLbIndex + delta);
        };
        window.closePortfolioLightbox = function () {
            const lb = document.getElementById('portfolio-lightbox');
            if (lb) lb.style.display = 'none';
        };

        function tryApplyRepeatUrlParams() {
            if (_repeatApplied) return;
            const params = new URLSearchParams(window.location.search);
            const repSrv = (params.get('repeatService') || '').trim();
            if (!repSrv) return;
            const srvs = getServices();
            if (!srvs || !srvs.length) return;
            const low = repSrv.toLowerCase();
            const match = srvs.find(s => String(s.id) === repSrv
                || String(s.name || '').toLowerCase() === low
                || String((s.strings && s.strings.ru && s.strings.ru.title) || '').toLowerCase() === low);
            if (!match) return;
            _repeatApplied = true;
            const t = getServiceStrings(match, currentLang);
            bookingData.serviceKey = match.id;
            bookingData.price = match.price;
            bookingData.currency = match.currency || (getSettings().currency) || 'KGS';
            bookingData.serviceRuName = t.ruTitle;
            bookingData.duration = match.duration || 45;

            const repMaster = (params.get('repeatMaster') || '').trim();
            if (isSoloBookingMode()) {
                Object.assign(bookingData, resolveSoloFallbackMaster());
            } else {
                const masters = getMasters().filter(m => m && m.active !== false);
                const mMatch = repMaster ? masters.find(m => String(m.id) === repMaster || String(m.name || '').toLowerCase() === repMaster.toLowerCase()) : null;
                bookingData.masterId = mMatch ? mMatch.id : 'any';
                bookingData.masterName = mMatch ? mMatch.name : 'Любой мастер';
            }
            nextStep(3);
        }

        async function initApp() {
            // 1. МГНОВЕННЫЙ РЕНДЕР ИЗ КЭША (_cache ИЛИ localStorage — 0 мс задержки!)
            let hasCachedSettings = false;
            let hasCachedServices = false;
            try {
                const readCache = (type) => (window.appDB && window.appDB.getCachedSync)
                    ? window.appDB.getCachedSync(type, null)
                    : JSON.parse(localStorage.getItem(window.appDB.tenantId + '_' + type + '_cache') || localStorage.getItem(window.appDB.tenantId + '_' + type) || 'null');
                const cachedServices = readCache('barber_services');
                if (Array.isArray(cachedServices) && cachedServices.length) { store.services = cachedServices; hasCachedServices = true; }
                const cachedMasters = readCache('barber_masters');
                if (Array.isArray(cachedMasters) && cachedMasters.length) { store.masters = cachedMasters; }
                const cachedSettings = readCache('barber_settings');
                if (cachedSettings && typeof cachedSettings === 'object' && !Array.isArray(cachedSettings) && Object.keys(cachedSettings).length) {
                    store.settings = cachedSettings;
                    hasCachedSettings = true;
                }
                const cachedBookings = readCache('barber_bookings');
                if (Array.isArray(cachedBookings) && cachedBookings.length) store.bookings = cachedBookings;
                const cachedReviews = readCache('barber_reviews');
                if (Array.isArray(cachedReviews) && cachedReviews.length) store.reviews = cachedReviews;
            } catch(e) {}

            // Восстановление имени и телефона клиента из памяти браузера для быстрых повторных записей
            try {
                const savedName = localStorage.getItem('barber_client_name');
                const savedPhone = localStorage.getItem('barber_client_phone');
                const nameEl = document.getElementById('client-name');
                const phoneEl = document.getElementById('client-phone');
                if (nameEl && !nameEl.value && savedName) nameEl.value = savedName;
                if (phoneEl && !phoneEl.value && savedPhone) phoneEl.value = savedPhone;
                if (typeof validateForm === 'function') validateForm();
            } catch(e) {}

            // Рендерим сразу (если кэша ещё нет — показываем мягкий Apple-скелетон на услугах вместо ложных дефолтных цен)
            changeLanguage(currentLang);
            applySettings(store.settings);
            const isFirstUncachedLoad = !hasCachedSettings && !hasCachedServices;
            if (isFirstUncachedLoad) {
                document.body.classList.add('profile-hydrating');
                const srvBox = document.getElementById('services-container');
                if (srvBox) {
                    srvBox.innerHTML = '<div class="sk-card"></div><div class="sk-card"></div><div class="sk-card"></div>';
                }
            } else {
                renderServicesUI();
            }
            renderMastersUI();
            renderLiveStats();
            tryApplyRepeatUrlParams();
            if (window.lucide) lucide.createIcons();

            // Re-apply catalog metadata once deferred barbershops_*.js scripts finish loading
            window.addEventListener('load', () => {
                applySettings(store.settings);
                if (window.lucide) lucide.createIcons();
            }, { once: true });

            // 2. БЫСТРАЯ ПАРАЛЛЕЛЬНАЯ СИНХРОНИЗАЦИЯ С БАЗОЙ
            const clearHydrating = () => {
                if (document.body.classList.contains('profile-hydrating')) {
                    document.body.classList.remove('profile-hydrating');
                    if (currentStep === 1) renderServicesUI();
                }
            };
            const initialSyncPromise = (window.appDB.initPromise || Promise.resolve())
                .then(() => Promise.all([
                    window.appDB.getSettings().then(st => { if(st && Object.keys(st).length) { store.settings = st; } applySettings(store.settings); }),
                    window.appDB.getServices().then(s => { if(s && s.length) { store.services = s; } document.body.classList.remove('profile-hydrating'); if(currentStep===1) renderServicesUI(); }),
                    window.appDB.getMasters().then(m => { if(m && m.length) { store.masters = m; if(currentStep===2) renderMastersUI(); } }),
                    window.appDB.getBookings().then(b => { if(b && b.length) store.bookings = b; }),
                    window.appDB.getReviews().then(r => { if(r && r.length) { store.reviews = r; renderPublicReviews(); } })
                ]))
                .then(() => {
                    clearHydrating();
                    applySettings(store.settings);
                    renderLiveStats();
                    renderPublicReviews();
                    if (currentStep === 1) renderServicesUI();
                    if (currentStep === 2) renderMastersUI();
                    tryApplyRepeatUrlParams();
                    if (window.lucide) lucide.createIcons();
                })
                .catch(err => {
                    clearHydrating();
                    console.warn('Background sync error:', err);
                });

            // Подписка на обновления в реальном времени
            window.appDB.subscribe('barber_bookings', data => { store.bookings = data || []; renderLiveStats(); renderPublicReviews(); loadMyBookings(); if(currentStep===3 && bookingData.date) renderTimes(); });
            window.appDB.subscribe('barber_reviews', data => { store.reviews = data || []; renderLiveStats(); renderPublicReviews(); });
            window.appDB.subscribe('barber_masters', data => { if(data && data.length) { store.masters = data; renderLiveStats(); if(currentStep===2) renderMastersUI(); if(currentStep===3) renderDates(); } });
            window.appDB.subscribe('barber_services', data => { if(data && data.length) store.services = data; if(currentStep===1) renderServicesUI(); });
            window.appDB.subscribe('barber_settings', data => {
                if(data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length) {
                    store.settings = data;
                }
                applySettings(store.settings);
                // Админ изменил часы работы — мгновенно перестраиваем календарь и слоты
                if (currentStep === 3) renderDates();
            });

            // Каждую минуту обновляем слоты: прошедшее время автоматически исчезает
            setInterval(() => {
                if (currentStep !== 3) return;
                const prevTime = bookingData.time;
                renderDates(); // пересчитывает доступные даты (сегодня может закончиться)
                if (bookingData.date && prevTime) {
                    bookingData.time = prevTime;
                    renderTimes(); // если выбранное время уже прошло — оно сбросится, кнопка заблокируется
                }
            }, 60000);

            initFirebaseAuthListener();
            await handleGoogleRedirectResult(initialSyncPromise);
        }

        document.addEventListener("DOMContentLoaded", initApp);

        // MASTERS (STEP 2)
        function renderMastersUI() {
            const list = document.getElementById('masters-container');
            if (!list) return;
            list.innerHTML = '';
            let masters = [...getMasters().filter(m => m.active !== false), { id: 'any', name: i18n[currentLang]['any_master'], isAny: true }];

            masters.forEach((m, idx) => {
                let card = document.createElement('div'); card.className = "service-card master-card-ui";
                if (String(bookingData.masterId) === String(m.id)) card.classList.add('selected');
                card.onclick = () => {
                    bookingData.masterId = m.id; bookingData.masterName = m.isAny ? 'Любой мастер' : m.name;
                    bookingData.time = null; // Сбрасываем выбранный слот времени при смене мастера
                    document.querySelectorAll('#step-2 .service-card').forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                    document.getElementById('btn-next-2').disabled = false;
                };
                
                let statsHtml = '';
                if (!m.isAny) {
                    let rating = getAverageRating(m.id);
                    statsHtml = `<div style="font-size:0.82rem; color:var(--text-main); font-weight:700; margin-top:4px;"><span style="color:#fbbf24;">★</span> ${rating.avg} <span style="color:var(--text-muted); font-weight:500; font-size:0.75rem;">(${rating.count})</span></div>`;
                }

                const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
                let avaHtml = '';
                const photoSrc = m.photo || m.avatar;
                if (m.isAny) {
                    avaHtml = `<div class="master-ava" style="width:48px;height:48px;border-radius:14px;background:var(--navy-soft);border:1.5px dashed var(--navy-line);display:flex;align-items:center;justify-content:center;color:var(--navy);flex-shrink:0;"><i data-lucide="users" style="width:20px;height:20px;"></i></div>`;
                } else if (photoSrc) {
                    avaHtml = `<img class="master-ava" src="${esc(photoSrc)}" style="width:48px;height:48px;border-radius:14px;object-fit:cover;border:1.5px solid var(--navy-line);flex-shrink:0;">`;
                } else {
                    avaHtml = `<div class="master-ava" style="width:48px;height:48px;border-radius:14px;background:#0c192c;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.1rem;color:#ffffff;flex-shrink:0;">${esc((m.name || 'М').charAt(0))}</div>`;
                }

                card.innerHTML = `<div class="master-card-inner" style="display:flex; align-items:center; gap:14px; flex:1;">
                    ${avaHtml}
                    <div><h3 style="margin:0; color:var(--text-main);">${esc(m.name)}</h3>${(m.description || m.bio) ? `<p style="color:var(--text-muted);font-size:0.8rem;margin:3px 0 0;">${esc(m.description || m.bio)}</p>` : ''}${statsHtml}</div>
                </div>`;
                list.appendChild(card);
            });
            // если мастер уже выбран (возврат назад) — разблокируем кнопку
            if (bookingData.masterId) document.getElementById('btn-next-2').disabled = false;
            if(window.lucide) lucide.createIcons();
        }

        function getAverageRating(masterId) {
            let reviews = getDB(DB_REVIEWS);
            let mRev = reviews.filter(r => r && String(r.masterId) === String(masterId));
            if (mRev.length === 0) return { avg: "5.0", count: 0 };
            let sum = mRev.reduce((a, b) => a + (parseInt(b.rating, 10) || 5), 0);
            return { avg: (sum / mRev.length).toFixed(1), count: mRev.length };
        }

        // SERVICES (STEP 1)
        function renderServicesUI() {
            const list = document.getElementById('services-container');
            if (!list) return;
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            list.innerHTML = '';
            getServices().forEach(s => {
                let t = getServiceStrings(s, currentLang);
                let card = document.createElement('div'); card.className = "service-card";
                if (String(bookingData.serviceKey) === String(s.id)) card.classList.add('selected');
                let durText = (s.duration || 45) + " мин";
                card.onclick = () => {
                    bookingData.serviceKey = s.id; bookingData.price = s.price; bookingData.currency = s.currency || (getSettings().currency) || 'KGS'; bookingData.serviceRuName = t.ruTitle; bookingData.duration = s.duration || 45;
                    bookingData.time = null; // Сбрасываем выбранный слот времени при смене услуги
                    document.querySelectorAll('#step-1 .service-card').forEach(c => c.classList.remove('selected')); card.classList.add('selected');
                    document.getElementById('btn-next-1').disabled = false;
                };
                card.innerHTML = `<div class="service-info"><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p></div><div style="text-align:right; flex-shrink:0;"><div class="service-price">${fmtPrice(s.price, s.currency)}</div><div style="font-size:0.8rem; color:var(--text-muted); margin-top:6px; display:inline-flex; align-items:center; gap:4px; justify-content:flex-end;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${durText}</div></div>`;
                list.appendChild(card);
            });
            // если услуга уже выбрана (возврат назад) — разблокируем кнопку
            if (bookingData.serviceKey) document.getElementById('btn-next-1').disabled = false;
        }

        // DATES & TIMES (STEP 3)
        function renderDates() {
            const container = document.getElementById('dates-container'); container.innerHTML = '';
            const today = new Date(); const disabledDates = getDB(DB_DISABLED_DATES);
            let masters = getMasters();
            let selMaster = masters.find(m => String(m.id) === String(bookingData.masterId));
            const allMastersPaused = masters.length > 0 && masters.every(m => m && m.active === false);
            if ((selMaster && selMaster.active === false) || (bookingData.masterId === 'any' && allMastersPaused)) {
                container.innerHTML = `<div style="grid-column:1/-1; padding:18px; text-align:center; background:rgba(243,156,18,0.1); border:1px solid rgba(243,156,18,0.35); border-radius:14px; color:#b45309; font-weight:700; font-size:0.9rem;">Онлайн-запись временно приостановлена</div>`;
                const tp = document.getElementById('time-picker');
                if (tp) tp.style.display = 'none';
                const btn3 = document.getElementById('btn-next-3');
                if (btn3) btn3.disabled = true;
                return;
            }
            let mDays = selMaster ? (selMaster.workingDays || [1,2,3,4,5,6,0]) : [1,2,3,4,5,6,0];
            const BL = window.BookingLogic;
            const settingsNow = getSettings();
            const todayIso = BL.getLocalIsoDate(today);
            const slotsMetaToday = BL.buildRawAvailableTimesWithMeta(settingsNow.openTime, settingsNow.closeTime);
            const todayHasFutureSlots = slotsMetaToday.some(s => !BL.isSlotInPast(todayIso, s.minuteOffset));
            let firstAvailableCard = null;
            let firstAvailableIso = null;
            let selectedStillValid = false;

            for(let i=0; i<14; i++) {
                let d = new Date(today); d.setDate(d.getDate() + i);
                let isoDate = BL.getLocalIsoDate(d);
                
                let dayOfWeek = d.getDay();
                const workingForAny = masters.filter(m => m && m.active !== false && (Array.isArray(m.workingDays) ? m.workingDays : [1,2,3,4,5,6,0]).includes(dayOfWeek));
                let masterNotWorking = bookingData.masterId === 'any'
                    ? (masters.length > 0 && workingForAny.length === 0)
                    : !mDays.includes(dayOfWeek);
                let todayIsOver = (i === 0 && !todayHasFutureSlots);
                let isClosedBySalon = disabledDates.includes(isoDate);
                let isDateDisabled = isClosedBySalon || masterNotWorking || todayIsOver;
                
                let card = document.createElement('div'); card.className = `date-card ${isDateDisabled ? 'disabled' : ''}`;
                const Ldate = i18n[currentLang] || i18n.ru;
                const dayLabel = i === 0 ? (Ldate.day_today || 'Сегодня') : (i === 1 ? (Ldate.day_tomorrow || 'Завтра') : d.toLocaleDateString(locales[currentLang] || 'ru-RU', { weekday: 'short' }));
                card.innerHTML = `<div class="day">${dayLabel}</div><div class="num">${d.getDate()}</div>`;
                if (todayIsOver) card.title = Ldate.tip_day_over || 'Рабочий день уже закончился';
                else if (isClosedBySalon) card.title = Ldate.tip_day_closed || 'Выходной / закрытая дата';
                else if (masterNotWorking) card.title = Ldate.tip_master_off || 'Выходной у мастера';
                
                if (!isDateDisabled) {
                    card.onclick = () => selectDate(isoDate, card);
                    if (!firstAvailableCard) { firstAvailableCard = card; firstAvailableIso = isoDate; }
                }
                container.appendChild(card);
                if (bookingData.date === isoDate && !isDateDisabled) { selectedStillValid = true; selectDate(isoDate, card); }
            }

            // Если дата не была выбрана или стала недоступной — авто-выбираем первую доступную
            if (!selectedStillValid) {
                if (firstAvailableCard && firstAvailableIso) {
                    selectDate(firstAvailableIso, firstAvailableCard);
                } else {
                    bookingData.date = null; bookingData.time = null;
                    const tp = document.getElementById('time-picker');
                    if (tp) tp.style.display = 'none';
                    const btn3 = document.getElementById('btn-next-3');
                    if (btn3) btn3.disabled = true;
                    container.insertAdjacentHTML('beforeend', `<div style="grid-column:1/-1; padding:14px; text-align:center; color:var(--text-muted); font-size:0.88rem;">${(i18n[currentLang] || i18n.ru).no_dates_2w || 'Нет доступных дат в ближайшие 2 недели'}</div>`);
                }
            }
        }

        function selectDate(isoDate, element) {
            bookingData.date = isoDate; bookingData.time = null;
            document.querySelectorAll('.date-card').forEach(c => c.classList.remove('selected'));
            element.classList.add('selected');
            document.getElementById('btn-next-3').disabled = true;
            renderTimes();
        }

        function renderTimes() {
            const container = document.getElementById('times-container'); container.innerHTML = '';
            document.getElementById('time-picker').style.display = 'block';
            if (!bookingData.date) return;

            const BL = window.BookingLogic;
            const settings = getSettings();
            const allServices = getServices();
            const durInMinutes = bookingData.duration || 60;

            // Единая сетка слотов (поддержка ночных смен, например 10:00 – 01:00)
            const slotsMeta = BL.buildRawAvailableTimesWithMeta(settings.openTime, settings.closeTime);
            const rawAvailableTimes = slotsMeta.map(s => s.time);
            const allBookings = store.bookings.filter(b => b.status !== 'cancelled');
            const bookedMap = BL.buildBookedMapForDate(allBookings, bookingData.date, rawAvailableTimes, allServices);

            // Для «Любой мастер» учитываем только активных мастеров, работающих в этот день недели
            const dow = new Date(bookingData.date + 'T12:00:00').getDay();
            const allMasters = getMasters();
            const workingMasters = allMasters.filter(m => m && m.active !== false && (Array.isArray(m.workingDays) ? m.workingDays : [1,2,3,4,5,6,0]).includes(dow));
            if (bookingData.masterId === 'any' && allMasters.length > 0 && workingMasters.length === 0) {
                container.innerHTML = `<div style="grid-column:1/-1; padding:14px; text-align:center; color:var(--text-muted); font-size:0.88rem;">В этот день нет работающих мастеров. Выберите другую дату.</div>`;
                const btn3 = document.getElementById('btn-next-3');
                if (btn3) btn3.disabled = true;
                return;
            }
            const numMasters = Math.max(1, workingMasters.length);

            let availableCount = 0;
            const periodLabels = {
                ru: { morning: 'Утро', day: 'День', evening: 'Вечер' },
                kg: { morning: 'Эртең менен', day: 'Күндүз', evening: 'Кечинде' },
                uz: { morning: 'Ertalab', day: 'Kunduzi', evening: 'Kechqurun' },
                kz: { morning: 'Таңертең', day: 'Күндіз', evening: 'Кешке' },
                en: { morning: 'Morning', day: 'Afternoon', evening: 'Evening' }
            };
            const pMap = periodLabels[currentLang] || periodLabels.ru;
            const groups = { morning: [], day: [], evening: [] };

            slotsMeta.forEach(slotObj => {
                const time = slotObj.time;
                const isPast = BL.isSlotInPast(bookingData.date, slotObj.minuteOffset);
                const isBlocked = BL.slotIntervalBlocked(bookedMap, rawAvailableTimes, time, bookingData.masterId, numMasters, durInMinutes);
                const disabled = isPast || isBlocked;

                // Прошедшее время сегодня не показываем вообще — клиент видит только актуальные слоты
                if (isPast) {
                    if (bookingData.time === time) bookingData.time = null;
                    return;
                }

                // Ночные слоты (00:00, 00:30 -> minuteOffset >= 1440) остаются в группе «Вечер», а не прыгают в «Утро»
                const periodKey = slotObj.minuteOffset < 12 * 60 ? 'morning' : (slotObj.minuteOffset < 17 * 60 ? 'day' : 'evening');
                groups[periodKey].push({ time, disabled, isBlocked });
            });

            ['morning', 'day', 'evening'].forEach(key => {
                const list = groups[key];
                if (!list.length) return;
                const lbl = document.createElement('div');
                lbl.className = 'time-period-label';
                lbl.textContent = pMap[key];
                container.appendChild(lbl);

                list.forEach(({ time, disabled, isBlocked }) => {
                    let slot = document.createElement('div');
                    slot.className = `time-slot ${disabled ? 'disabled' : ''}`;
                    slot.innerText = time;
                    if (isBlocked) slot.title = 'Занято';
                    if (!disabled) {
                        availableCount++;
                        slot.onclick = () => {
                            bookingData.time = time;
                            document.querySelectorAll('.time-slot').forEach(c => c.classList.remove('selected'));
                            slot.classList.add('selected');
                            document.getElementById('btn-next-3').disabled = false;
                        };
                    }
                    if (bookingData.time === time && !disabled) slot.classList.add('selected');
                    else if (bookingData.time === time && disabled) bookingData.time = null;
                    container.appendChild(slot);
                });
            });

            if (availableCount === 0) {
                container.innerHTML = `<div style="grid-column:1/-1; padding:16px; text-align:center; background:var(--bg-main); border:1px dashed var(--border); border-radius:12px; color:var(--text-muted); font-size:0.88rem; font-weight:600;">На этот день свободного времени нет — выберите другую дату</div>`;
            }
            document.getElementById('btn-next-3').disabled = !bookingData.time;
        }

        // STEPPER CONTROL (With Solo-Master Mode Support & iOS 27 Directional Slide Animations)
        function nextStep(step) {
            triggerHaptic('light');
            const prevStep = currentStep;

            if (isSoloBookingMode() && step === 2) {
                if (currentStep === 1) {
                    const soloM = getMasters()[0] || { id: window.appDB ? String(window.appDB.tenantId) : 'solo_1', name: (store.settings && store.settings.soloMasterName) || 'Топ-Мастер' };
                    bookingData.masterId = soloM.id;
                    bookingData.masterName = soloM.name;
                    step = 3;
                } else if (currentStep === 3) {
                    step = 1;
                }
            }

            const dirClass = step >= prevStep ? 'slide-in-right' : 'slide-in-left';
            document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active', 'slide-in-right', 'slide-in-left'));
            const nextEl = document.getElementById(`step-${step}`);
            if (nextEl) {
                void nextEl.offsetWidth;
                nextEl.classList.add('active', dirClass);
            }
            document.querySelectorAll('.step').forEach(el => {
                let s = parseInt(el.dataset.step);
                el.classList.remove('active', 'completed');
                if (s < step) el.classList.add('completed');
                if (s === step) el.classList.add('active');
            });
            currentStep = step;

            // Telegram WebApp Native BackButton Sync
            if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.BackButton) {
                if (step > 1) {
                    window.Telegram.WebApp.BackButton.show();
                } else {
                    window.Telegram.WebApp.BackButton.hide();
                }
            }

            if(step === 1) renderServicesUI();
            if(step === 2) renderMastersUI();
            if(step === 3) renderDates();
            if(step === 4) updateSummary();
        }

        // iOS-style horizontal swipe-right gesture to return to previous booking step
        (function initBookingSwipeBack() {
            let sx = 0, sy = 0, tracking = false;
            document.addEventListener('touchstart', (e) => {
                if (!e.touches || e.touches.length !== 1) return;
                if (e.target.closest('.dates-scroll, input, textarea, select')) return;
                sx = e.touches[0].clientX;
                sy = e.touches[0].clientY;
                tracking = true;
            }, { passive: true });
            document.addEventListener('touchend', (e) => {
                if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
                tracking = false;
                const dx = e.changedTouches[0].clientX - sx;
                const dy = Math.abs(e.changedTouches[0].clientY - sy);
                if (dx > 76 && dy < 44 && currentStep > 1 && currentStep <= 4) {
                    const prev = (isSoloBookingMode() && currentStep === 3) ? 1 : (currentStep - 1);
                    nextStep(prev);
                }
            }, { passive: true });
        })();

        function updateSummary() {
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            let srv = getServices().find(x => String(x.id) === String(bookingData.serviceKey));
            let t = srv ? getServiceStrings(srv, currentLang) : { title: bookingData.serviceRuName || '' };
            let mName = bookingData.masterId === 'any' ? i18n[currentLang]['any_master'] : bookingData.masterName;
            
            document.getElementById('summary-master').innerHTML = `<i data-lucide="user" style="width:14px;height:14px;"></i> ${esc(mName)}`;
            document.getElementById('summary-service').innerHTML = `<i data-lucide="scissors" style="width:14px;height:14px;"></i> ${esc(t.title)} — ${fmtPrice(bookingData.price, srv && srv.currency)}`;
            let dObj = new Date((bookingData.date || '').includes('T') ? bookingData.date : (bookingData.date + 'T12:00:00'));
            document.getElementById('summary-datetime').innerHTML = `<i data-lucide="calendar" style="width:14px;height:14px;"></i> ${esc(dObj.toLocaleDateString('ru-RU'))} в ${esc(bookingData.time)}`;

            if (window.lucide) lucide.createIcons();
            validateForm();
        }

        let activeUserAuth = null;
        /** 'booking' — вход перед записью; 'review' — вход после записи; 'public_review' — вход со списка отзывов */
        let authModalMode = 'booking';
        const GOOGLE_REDIRECT_STATE_KEY = 'barber_google_redirect_state';

        function applyGoogleUserToAuthState(user) {
            if (!user) return null;
            activeUserAuth = {
                type: 'google',
                uid: user.uid,
                name: user.displayName || (user.email ? user.email.split('@')[0] : 'Клиент'),
                email: user.email || ''
            };
            if (window.appDB && window.appDB.syncClientFavorites) {
                window.appDB.syncClientFavorites(user).then(() => {
                    if (typeof renderFavoritesUI === 'function') renderFavoritesUI();
                }).catch(() => {});
            }
            return activeUserAuth;
        }

        function showFavoriteToast(msg) {
            let el = document.getElementById('bm-client-fav-toast');
            if (!el) {
                el = document.createElement('div');
                el.id = 'bm-client-fav-toast';
                el.style.cssText = 'position:fixed;left:50%;top:18px;transform:translate(-50%,-16px);z-index:9999;background:#0c192c;color:#fff;padding:9px 16px;border-radius:999px;font-size:13px;font-weight:700;opacity:0;pointer-events:none;transition:all .22s ease;box-shadow:0 8px 24px rgba(12,25,44,.25);';
                document.body.appendChild(el);
            }
            el.textContent = msg;
            el.style.opacity = '1';
            el.style.transform = 'translate(-50%, 0)';
            clearTimeout(el._t);
            el._t = setTimeout(() => {
                el.style.opacity = '0';
                el.style.transform = 'translate(-50%, -16px)';
            }, 2200);
        }

        function renderFavoritesUI() {
            if (!window.appDB || !window.appDB.getClientFavoritesLocal) return;
            const L = i18n[currentLang] || i18n.ru;
            const list = window.appDB.getClientFavoritesLocal();
            const headerLink = document.getElementById('header-fav-link');
            const headerCnt = document.getElementById('header-fav-count');
            if (headerLink && headerCnt) {
                headerCnt.textContent = String(list.length);
                headerLink.style.display = list.length > 0 ? 'inline-flex' : 'none';
            }
            const btn = document.getElementById('shop-favorite-btn');
            const svg = document.getElementById('shop-favorite-svg');
            const meta = window._currentShopFavMeta;
            if (btn && svg && meta) {
                const isFav = window.appDB.isClientFavorite(meta, list);
                btn.classList.toggle('active', isFav);
                btn.title = isFav ? (L.fav_saved_title || 'В избранном') : (L.fav_add_title || 'В избранное');
                btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
                svg.setAttribute('fill', isFav ? 'currentColor' : 'none');
            }
        }

        async function toggleCurrentShopFavorite() {
            if (!window.appDB || !window.appDB.toggleClientFavorite || !window._currentShopFavMeta) return;
            const L = i18n[currentLang] || i18n.ru;
            const res = await window.appDB.toggleClientFavorite(window._currentShopFavMeta);
            triggerHaptic('selection');
            renderFavoritesUI();
            showFavoriteToast(res.added ? (L.fav_toast_added || '❤️ Добавлено в избранное') : (L.fav_toast_removed || 'Убрано из избранного'));
        }

        if (typeof window.addEventListener === 'function') {
            window.addEventListener('barber-favorites-changed', () => {
                renderFavoritesUI();
            });
        }

        function resolveSoloFallbackMaster() {
            const m0 = (typeof getMasters === 'function' && getMasters()[0]) || null;
            if (m0) return { masterId: String(m0.id), masterName: m0.name };
            const tid = window.appDB ? String(window.appDB.tenantId) : 'solo_1';
            const fallbackName = (store.settings && (store.settings.soloMasterName || store.settings.shopName)) || 'Мастер';
            return { masterId: tid, masterName: fallbackName };
        }

        function persistRedirectState(stepType, snapshotObj) {
            const payload = JSON.stringify({
                step: stepType,
                snapshot: snapshotObj || null,
                ts: Date.now()
            });
            try { sessionStorage.setItem('pendingBookingStep', stepType); } catch (e) {}
            try { localStorage.setItem(GOOGLE_REDIRECT_STATE_KEY, payload); } catch (e) {}
            if (stepType === 'google_redirect_review') {
                try { sessionStorage.setItem('review_snapshot', JSON.stringify(snapshotObj || {})); } catch (e) {}
            } else if (stepType === 'google_redirect') {
                try { sessionStorage.setItem('pendingBooking', JSON.stringify(snapshotObj || {})); } catch (e) {}
            }
        }

        function readRedirectState() {
            try {
                const raw = localStorage.getItem(GOOGLE_REDIRECT_STATE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && parsed.step && (!parsed.ts || (Date.now() - parsed.ts) < 15 * 60 * 1000)) {
                        return parsed;
                    }
                }
            } catch (e) {}
            try {
                const legacyStep = sessionStorage.getItem('pendingBookingStep');
                if (!legacyStep) return null;
                let snap = null;
                if (legacyStep === 'google_redirect_review') {
                    const sRaw = sessionStorage.getItem('review_snapshot');
                    snap = sRaw ? JSON.parse(sRaw) : null;
                } else if (legacyStep === 'google_redirect') {
                    const bRaw = sessionStorage.getItem('pendingBooking');
                    snap = bRaw ? JSON.parse(bRaw) : null;
                }
                return { step: legacyStep, snapshot: snap };
            } catch (e) {}
            return null;
        }

        function clearRedirectState() {
            ['pendingBookingStep', 'pendingBooking', 'review_snapshot'].forEach(k => {
                try { sessionStorage.removeItem(k); } catch (e) {}
            });
            try { localStorage.removeItem(GOOGLE_REDIRECT_STATE_KEY); } catch (e) {}
        }

        async function initFirebaseAuthListener() {
            if (!window.appDB) return;
            try {
                if (window.appDB.initPromise) await window.appDB.initPromise;
                if (!window.appDB.useFirebase || !window.appDB.app) return;
                const { getAuth, onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js');
                const auth = getAuth(window.appDB.app);
                if (auth.currentUser && !activeUserAuth) {
                    applyGoogleUserToAuthState(auth.currentUser);
                }
                onAuthStateChanged(auth, (user) => {
                    if (user) {
                        applyGoogleUserToAuthState(user);
                    }
                });
            } catch (e) {}
        }

        function applyAuthModalConfig(mode) {
            authModalMode = mode;
            const L = i18n[currentLang] || i18n.ru;
            const titleEl = document.getElementById('auth-modal-title');
            const descEl = document.getElementById('auth-modal-desc');
            const guestBtn = document.getElementById('auth-modal-guest-btn');
            if (!titleEl || !descEl || !guestBtn) return;
            if (mode === 'review' || mode === 'public_review') {
                titleEl.innerText = L.auth_modal_title_review;
                descEl.innerText = L.auth_modal_desc_review;
                guestBtn.innerText = L.review_auth_later;
            } else {
                titleEl.innerText = L.auth_modal_title_booking;
                descEl.innerText = L.auth_modal_desc_booking;
                guestBtn.innerText = L.auth_guest_skip;
            }
        }

        function saveReviewSnapshotForRedirect() {
            const fallbackMaster = isSoloBookingMode() ? resolveSoloFallbackMaster() : null;
            return {
                masterId: bookingData.masterId || (fallbackMaster ? fallbackMaster.masterId : null),
                masterName: bookingData.masterName || (fallbackMaster ? fallbackMaster.masterName : null),
                serviceKey: bookingData.serviceKey,
                serviceRuName: bookingData.serviceRuName,
                name: bookingData.name,
                phone: bookingData.phone,
                id: bookingData.id,
                date: bookingData.date,
                time: bookingData.time,
                price: bookingData.price
            };
        }

        function renderReviewAuthGate() {
            const box = document.getElementById('review-form-box');
            if (!box) return;
            box.style.display = 'block';
            const L = i18n[currentLang] || i18n.ru;
            box.innerHTML = `<p style="color:var(--text-muted); margin-bottom:16px; line-height:1.5;">${L.review_auth_gate}</p>
                <button type="button" class="btn" style="margin-top:0; width:100%;" onclick="openAuthModalForReview()">${L.review_auth_btn}</button>`;
            if (window.lucide) lucide.createIcons();
        }

        function showFullReviewForm() {
            const box = document.getElementById('review-form-box');
            if (!box) return;
            box.style.display = 'block';
            const L = i18n[currentLang] || i18n.ru;
            const hintHtml = getCompletedVisitHintHtml(bookingData.masterId);
            box.innerHTML = `<h3 style="margin-bottom: 12px; font-size:1.1rem;" data-i18n="review_title"></h3>
                ${hintHtml}
                <div style="display: flex; gap: 10px; margin-bottom: 15px;" id="rating-stars">
                    <span onclick="setRating(1)" style="font-size: 2rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setRating(2)" style="font-size: 2rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setRating(3)" style="font-size: 2rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setRating(4)" style="font-size: 2rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setRating(5)" style="font-size: 2rem; cursor: pointer; color: var(--accent);">★</span>
                </div>
                <input type="hidden" id="review-rating-val" value="5">
                <textarea id="review-text" class="form-control" style="height: 100px; margin-bottom: 15px;" data-i18n-placeholder="review_placeholder"></textarea>
                <button type="button" class="btn" style="margin-top:0;" data-i18n="review_send" onclick="submitReview()"></button>`;
            box.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (L[key]) el.innerText = L[key];
            });
            box.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const key = el.getAttribute('data-i18n-placeholder');
                if (L[key]) el.placeholder = L[key];
            });
            setRating(5);
            if (window.lucide) lucide.createIcons();
        }

        function navigateToSuccessReviewOnly() {
            document.getElementById('stepper').style.display = 'none';
            document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
            const stepOk = document.getElementById('step-success');
            if (stepOk) stepOk.classList.add('active');
            if (activeUserAuth) {
                showFullReviewForm();
            } else {
                renderReviewAuthGate();
            }
            if (window.lucide) lucide.createIcons();
        }

        function openAuthModalForReview() {
            if (!window.appDB || !window.appDB.useFirebase) {
                alert((i18n[currentLang] || i18n.ru).auth_modal_desc_review + ' (Firebase недоступен.)');
                return;
            }
            if (activeUserAuth) {
                showFullReviewForm();
                return;
            }
            applyAuthModalConfig('review');
            document.getElementById('auth-modal-overlay').style.display = 'flex';
            initModalTelegramWidget();
            if (window.lucide) lucide.createIcons();
        }

        function askForAuth() {
            if (activeUserAuth) {
                finalizeBooking(); return;
            }
            applyAuthModalConfig('booking');
            document.getElementById('auth-modal-overlay').style.display = 'flex';
            initModalTelegramWidget();
            lucide.createIcons();
        }

        function continueAsGuest() {
            if (authModalMode === 'review' || authModalMode === 'public_review') {
                document.getElementById('auth-modal-overlay').style.display = 'none';
                applyAuthModalConfig('booking');
                return;
            }
            document.getElementById('auth-modal-overlay').style.display = 'none';
            finalizeBooking();
        }

        function completePostAuthAction(mode) {
            document.getElementById('auth-modal-overlay').style.display = 'none';
            applyAuthModalConfig('booking');
            if (mode === 'review') {
                showFullReviewForm();
            } else if (mode === 'public_review') {
                showPublicReviewComposerForm();
            } else {
                finalizeBooking();
            }
        }

        async function loginWithGoogle() {
            try {
                if (window.appDB && window.appDB.initPromise) {
                    await window.appDB.initPromise;
                }
                if (!window.appDB || !window.appDB.useFirebase || !window.appDB.app) {
                    if (authModalMode === 'review' || authModalMode === 'public_review') {
                        document.getElementById('auth-modal-overlay').style.display = 'none';
                        applyAuthModalConfig('booking');
                        alert('SaaS Firebase отключен — войти для отзыва нельзя.');
                    } else {
                        alert('SaaS Firebase отключен, авторизация симулируется локально.');
                        continueAsGuest();
                    }
                    return;
                }
                const { getAuth, signInWithPopup, signInWithRedirect, GoogleAuthProvider } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js');
                const auth = getAuth(window.appDB.app);
                const provider = new GoogleAuthProvider();
                const currentMode = authModalMode;

                // Всегда пробуем signInWithPopup первым (и на телефоне, и в узком окне < 768px):
                // cross-origin signInWithRedirect теряет сессию на стороннем домене и выбрасывает на 1-й шаг.
                const result = await signInWithPopup(auth, provider);
                applyGoogleUserToAuthState(result.user);
                completePostAuthAction(currentMode);
            } catch(e) {
                console.error("Google Auth error", e);
                if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
                    try {
                        const { getAuth, signInWithRedirect, GoogleAuthProvider } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js');
                        const auth = getAuth(window.appDB.app);
                        if (authModalMode === 'review') {
                            persistRedirectState('google_redirect_review', saveReviewSnapshotForRedirect());
                        } else if (authModalMode === 'public_review') {
                            persistRedirectState('google_redirect_public_review', {});
                        } else {
                            persistRedirectState('google_redirect', { ...bookingData });
                        }
                        await signInWithRedirect(auth, new GoogleAuthProvider());
                    } catch(e2) {
                        alert('Ошибка авторизации: ' + (e2.message || 'попробуйте открыть сайт в браузере.'));
                    }
                } else if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') {
                    // Пользователь сам закрыл окно входа — остаёмся на том же экране без сброса записи
                } else {
                    alert('Ошибка: ' + (e.message || 'Неизвестная ошибка авторизации'));
                }
            }
        }

        // Handle Google redirect result on page load (fallback when browser blocks popups)
        async function handleGoogleRedirectResult(initialSyncPromise) {
            if (!window.appDB) return;
            const redirectState = readRedirectState();
            if (!redirectState || !redirectState.step) return;

            try {
                if (window.appDB.initPromise) await window.appDB.initPromise;
            } catch (e) {}
            if (!window.appDB.app) return;

            let signedUser = null;
            try {
                const { getAuth, getRedirectResult } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js');
                const auth = getAuth(window.appDB.app);
                const result = await getRedirectResult(auth);
                signedUser = (result && result.user) ? result.user : auth.currentUser;
            } catch (e) {
                console.warn('Redirect result error:', e);
            }

            if (initialSyncPromise) {
                try { await initialSyncPromise; } catch (e) {}
            }

            const { step, snapshot } = redirectState;
            clearRedirectState();

            if (signedUser) {
                applyGoogleUserToAuthState(signedUser);
                if (step === 'google_redirect_review') {
                    if (snapshot && typeof snapshot === 'object') Object.assign(bookingData, snapshot);
                    if (isSoloBookingMode() && (!bookingData.masterId || bookingData.masterId === 'any')) {
                        Object.assign(bookingData, resolveSoloFallbackMaster());
                    }
                    navigateToSuccessReviewOnly();
                    return;
                }
                if (step === 'google_redirect_public_review') {
                    showPublicReviewComposerForm();
                    const pubEl = document.getElementById('public-reviews');
                    if (pubEl && pubEl.scrollIntoView) pubEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    return;
                }
                if (step === 'google_redirect') {
                    if (snapshot && typeof snapshot === 'object') Object.assign(bookingData, snapshot);
                    if (isSoloBookingMode() && (!bookingData.masterId || bookingData.masterId === 'any')) {
                        Object.assign(bookingData, resolveSoloFallbackMaster());
                    }
                    if (bookingData.name) document.getElementById('client-name').value = bookingData.name;
                    if (bookingData.phone) document.getElementById('client-phone').value = bookingData.phone;
                    if (bookingData.serviceKey && bookingData.date && bookingData.time) {
                        finalizeBooking();
                    }
                    return;
                }
            } else {
                // Если браузер заблокировал redirect-сессию — не выбрасываем клиента в пустоту на Шаг 1
                if (step === 'google_redirect_review') {
                    if (snapshot && typeof snapshot === 'object') Object.assign(bookingData, snapshot);
                    navigateToSuccessReviewOnly();
                    alert('Не удалось завершить возврат из Google. Нажмите «Войти и оставить отзыв» ещё раз или откройте в браузере (Chrome/Safari).');
                } else if (step === 'google_redirect' && snapshot && snapshot.serviceKey && snapshot.date && snapshot.time) {
                    Object.assign(bookingData, snapshot);
                    if (bookingData.name) document.getElementById('client-name').value = bookingData.name;
                    if (bookingData.phone) document.getElementById('client-phone').value = bookingData.phone;
                    nextStep(4);
                    alert('Вход через Google не завершился в этом окне. Нажмите «Записаться» и выберите «Продолжить с Google» ещё раз (либо «Пропустить и записаться»).');
                }
            }
        }

        function initModalTelegramWidget() {
            const container = document.getElementById('modal-telegram-widget');
            const block = document.getElementById('modal-tg-block');
            const botName = localStorage.getItem('telegram_bot_name') || '';
            container.innerHTML = '';
            if (!botName) { block.style.display = 'none'; return; }

            block.style.display = 'block';
            const script = document.createElement('script');
            script.async = true; script.src = "https://telegram.org/js/telegram-widget.js?22";
            script.setAttribute("data-telegram-login", botName); script.setAttribute("data-size", "large");
            script.setAttribute("data-onauth", "onTelegramAuthModal(user)"); script.setAttribute("data-request-access", "write");
            container.appendChild(script);
        }

        window.onTelegramAuthModal = function(user) {
            activeUserAuth = { type: 'telegram', uid: user.id, name: user.first_name };
            completePostAuthAction(authModalMode);
        };


        function validateForm() {
            bookingData.name = document.getElementById('client-name').value;
            bookingData.phone = document.getElementById('client-phone').value;
            const phoneDigits = bookingData.phone.replace(/\D/g, '');
            document.getElementById('btn-submit').disabled = !(bookingData.name.trim().length >= 2 && phoneDigits.length >= 7);
        }

        async function finalizeBooking() {
            if (bookingFinalizeInProgress) return;
            bookingFinalizeInProgress = true;
            const btnSubmit = document.getElementById('btn-submit');
            if (btnSubmit) btnSubmit.disabled = true;

            // Защита от спам-ботов / флуда (пауза минимум 15 секунд между бронированиями с устройства)
            const lastBookingTime = parseInt(localStorage.getItem('barber_last_booking_time') || '0', 10);
            const now = Date.now();
            if (!rescheduleBookingId && now - lastBookingTime < 15000) {
                const waitSec = Math.ceil((15000 - (now - lastBookingTime)) / 1000);
                alert(`Пожалуйста, подождите ${waitSec} сек. перед созданием следующей записи.`);
                bookingFinalizeInProgress = false;
                if (btnSubmit) validateForm();
                return;
            }

            // В соло-режиме всегда привязываем бронь к самому соло-мастеру (даже после reload)
            if (isSoloBookingMode() && (!bookingData.masterId || bookingData.masterId === 'any')) {
                Object.assign(bookingData, resolveSoloFallbackMaster());
            }

            let committedEntry = null;
            if (rescheduleBookingId) {
                const targetId = String(rescheduleBookingId);
                const candidate = {
                    date: bookingData.date,
                    time: bookingData.time,
                    masterId: bookingData.masterId,
                    masterName: bookingData.masterName,
                    serviceKey: bookingData.serviceKey,
                    duration: Number(bookingData.duration) || 60,
                    name: bookingData.name,
                    phone: bookingData.phone
                };
                if (window.BookingLogic && window.BookingLogic.validateNewBooking) {
                    const errMsg = window.BookingLogic.validateNewBooking(store.bookings || [], candidate, {
                        masters: getMasters(),
                        services: getServices(),
                        settings: getSettings(),
                        excludeBookingId: targetId
                    });
                    if (errMsg) {
                        alert(errMsg === 'SLOT_TAKEN' ? 'Это время уже занято. Выберите другое.' : errMsg);
                        bookingFinalizeInProgress = false;
                        if (btnSubmit) validateForm();
                        return;
                    }
                }
                try {
                    if (window.appDB && window.appDB.mutateBooking) {
                        store.bookings = await window.appDB.mutateBooking(targetId, (cur) => {
                            committedEntry = {
                                ...cur,
                                date: bookingData.date,
                                time: bookingData.time,
                                masterId: bookingData.masterId,
                                masterName: bookingData.masterName,
                                rescheduledAt: new Date().toISOString()
                            };
                            return committedEntry;
                        });
                    } else {
                        const existing = (store.bookings || []).find(x => String(x.id) === targetId);
                        if (existing) {
                            existing.date = bookingData.date;
                            existing.time = bookingData.time;
                            existing.masterId = bookingData.masterId;
                            existing.masterName = bookingData.masterName;
                            existing.rescheduledAt = new Date().toISOString();
                            committedEntry = existing;
                            await window.appDB.saveBookings(store.bookings);
                        }
                    }
                } catch (err) {
                    alert(err.message || 'Не удалось перенести запись. Попробуйте другое время.');
                    bookingFinalizeInProgress = false;
                    if (btnSubmit) validateForm();
                    return;
                }
                if (!committedEntry) {
                    committedEntry = { id: targetId, ...candidate, service: bookingData.serviceRuName, price: bookingData.price, currency: bookingData.currency };
                }
                bookingData.id = targetId;
                rescheduleBookingId = null;
                const rBanner = document.getElementById('reschedule-mode-banner');
                if (rBanner) rBanner.style.display = 'none';
            } else {
                let myHistory = getDB(DB_MY_HISTORY);

                bookingData.id = Date.now().toString();
                bookingData.timestamp = new Date().toISOString();
                if (activeUserAuth) {
                    bookingData.authUid = activeUserAuth.uid;
                    bookingData.authType = activeUserAuth.type;
                }

                let dbEntry = {
                    id: bookingData.id, masterId: bookingData.masterId, masterName: bookingData.masterName,
                    service: bookingData.serviceRuName, serviceKey: bookingData.serviceKey, price: bookingData.price,
                    currency: bookingData.currency || (getSettings().currency) || 'KGS',
                    duration: Number(bookingData.duration) || 60,
                    date: bookingData.date, time: bookingData.time, name: bookingData.name, phone: bookingData.phone, timestamp: bookingData.timestamp,
                    authUid: bookingData.authUid || null, authType: bookingData.authType || 'guest',
                    telegramChatId: (window.telegramUser && window.telegramUser.id) ? window.telegramUser.id : null,
                    telegramUsername: (window.telegramUser && window.telegramUser.username) ? window.telegramUser.username : null,
                    status: 'confirmed'
                };

                committedEntry = dbEntry;
                try {
                    const result = await window.appDB.commitNewBooking(dbEntry, {
                        masters: getMasters(),
                        services: getServices(),
                        settings: getSettings()
                    });
                    store.bookings = result.items;
                    committedEntry = result.entry || result.items.find(x => String(x.id) === String(dbEntry.id)) || dbEntry;
                    localStorage.setItem('barber_last_booking_time', Date.now().toString());
                } catch (err) {
                    alert(err.message || 'Не удалось записаться. Выберите другое время.');
                    bookingFinalizeInProgress = false;
                    if (btnSubmit) validateForm();
                    return;
                }

                myHistory.push(bookingData.id); saveDB(DB_MY_HISTORY, myHistory);
            }

            try {
                const stNowSave = getSettings();
                const recents = JSON.parse(localStorage.getItem('my_recent_bookings') || '[]');
                const summaryRec = {
                    id: String(committedEntry.id || bookingData.id || ''),
                    tenantId: String((window.appDB && window.appDB.tenantId) || ''),
                    shopName: (stNowSave && (stNowSave.shopName || stNowSave.soloMasterName)) || 'Барбершоп',
                    serviceName: bookingData.serviceRuName || committedEntry.service || '',
                    serviceKey: bookingData.serviceKey || committedEntry.serviceKey || '',
                    masterId: bookingData.masterId || committedEntry.masterId || '',
                    masterName: bookingData.masterName || '',
                    price: bookingData.price || 0,
                    currency: bookingData.currency || (stNowSave && stNowSave.currency) || 'KGS',
                    isSolo: isSoloBookingMode(),
                    date: bookingData.date || '',
                    time: bookingData.time || '',
                    createdAt: Date.now()
                };
                const filteredRec = (Array.isArray(recents) ? recents : []).filter(r => r && String(r.id) !== String(summaryRec.id));
                filteredRec.unshift(summaryRec);
                localStorage.setItem('my_recent_bookings', JSON.stringify(filteredRec.slice(0, 12)));
            } catch (e) {}

            if (bookingData.name) {
                try { localStorage.setItem('barber_client_name', bookingData.name); } catch(e) {}
            }
            if (bookingData.phone) {
                try { localStorage.setItem('barber_client_phone', bookingData.phone); } catch(e) {}
            }

            // Trigger success vibration
            triggerHaptic('success');

            // Send notification to Telegram bot & Push (Firestore + ntfy background push + delayed reminder)
            sendTelegramPush(committedEntry);
            if (window.BarberMobileBridge) {
                const stNow = getSettings();
                if (window.BarberMobileBridge.sendBookingPushNotification) {
                    window.BarberMobileBridge.sendBookingPushNotification(window.appDB.tenantId, committedEntry, stNow).catch(() => {});
                }
                if (window.BarberMobileBridge.scheduleSoloMasterReminder) {
                    window.BarberMobileBridge.scheduleSoloMasterReminder(window.appDB.tenantId, committedEntry, stNow).catch(() => {});
                }
            }

            // Hide BackButton in Telegram Mini App on success screen
            if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.BackButton) {
                window.Telegram.WebApp.BackButton.hide();
            }

            // Отзыв: «любой мастер» — без отзыва; гость — кнопка входа, потом форма; уже вошёл — сразу форма
            if (bookingData.masterId === 'any') {
                document.getElementById('review-form-box').style.display = 'none';
            } else if (!activeUserAuth) {
                renderReviewAuthGate();
            } else {
                showFullReviewForm();
            }

            // Обновляем текст экрана успеха в зависимости от статуса (обычная или групповая бронь)
            const successTitleEl = document.querySelector('#step-success [data-i18n="success_title"]');
            const successDescEl = document.querySelector('#step-success [data-i18n="success_desc"]');
            const L = i18n[currentLang] || i18n.ru;
            if (committedEntry.isGroupBooking || committedEntry.status === 'pending_confirmation') {
                if (successTitleEl) successTitleEl.innerText = '👥 Групповая заявка принята!';
                if (successDescEl) successDescEl.innerText = `Вы забронировали ${committedEntry.groupIndex || '3-4'}-е место на этот номер. Администратор свяжется с вами по телефону для подтверждения.`;
            } else {
                if (successTitleEl) successTitleEl.innerText = L.success_title;
                if (successDescEl) successDescEl.innerText = L.success_desc;
            }

            // WhatsApp Bridge for Catalog Barbershops (мост для заведений из справочника)
            const waBridgeBox = document.getElementById('catalog-wa-bridge-box');
            if (waBridgeBox) {
                const catShop = typeof getCatalogBarbershopInfo === 'function' ? getCatalogBarbershopInfo() : null;
                const globalTenants = JSON.parse(localStorage.getItem('global_saas_tenants') || '[]');
                const isBound = catShop && Array.isArray(globalTenants) && globalTenants.some(t =>
                    (t.catalogId && String(t.catalogId) === String(catShop.id)) ||
                    (String(t.id) === String(catShop.id))
                );

                if (catShop && !isBound) {
                    waBridgeBox.style.display = 'block';
                    if (successTitleEl) successTitleEl.innerText = '📋 Заявка сформирована!';
                    if (successDescEl) successDescEl.innerText = 'Остался 1 шаг: перешлите заявку в барбершоп для подтверждения времени.';

                    const digits = (catShop.phone || '').replace(/\D/g, '');
                    const srv = bookingData.serviceRuName || bookingData.service || 'Мужская стрижка';
                    const prc = bookingData.price ? ` (${fmtPrice(bookingData.price, bookingData.currency)})` : '';
                    const mStr = (bookingData.masterName && bookingData.masterName !== 'Любой мастер') ? `\n💈 Мастер: ${bookingData.masterName}` : '';
                    const waText = 
                        `Здравствуйте! Хочу записаться к вам через сервис BarberMap:\n\n` +
                        `✂️ Услуга: ${srv}${prc}${mStr}\n` +
                        `📅 Дата: ${bookingData.date}\n` +
                        `⏰ Время: ${bookingData.time}\n` +
                        `👤 Клиент: ${bookingData.name}\n` +
                        `📱 Телефон: ${bookingData.phone}\n\n` +
                        `Подтвердите, пожалуйста, запись!`;

                    let waDigits = digits;
                    if (waDigits.startsWith('0') && waDigits.length === 10) {
                        waDigits = '996' + waDigits.slice(1);
                    } else if (waDigits.startsWith('87') && waDigits.length === 11) {
                        waDigits = '7' + waDigits.slice(1);
                    } else if (waDigits.length === 9) {
                        const isUz = (catShop.country === 'Узбекистан') || ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана', 'Нукус', 'Ургенч', 'Карши', 'Термез', 'Навои', 'Коканд', 'Джизак'].includes(catShop.city);
                        const isKz = (catShop.country === 'Казахстан') || ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе', 'Тараз', 'Павлодар'].includes(catShop.city);
                        waDigits = (isUz ? '998' : (isKz ? '7' : '996')) + waDigits;
                    }

                    let waLink = `https://wa.me/?text=${encodeURIComponent(waText)}`;
                    if (catShop.whatsapp && catShop.whatsapp.includes('wa.me/')) {
                        const base = catShop.whatsapp.split('?')[0];
                        waLink = `${base}?text=${encodeURIComponent(waText)}`;
                    } else if (waDigits.length >= 10) {
                        waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`;
                    }
                    const btnWa = document.getElementById('btn-wa-confirm-send');
                    if (btnWa) btnWa.href = waLink;

                    const btnCall = document.getElementById('btn-call-confirm-shop');
                    const phoneSpan = document.getElementById('wa-bridge-phone');
                    if (btnCall) {
                        if (catShop.phone) {
                            btnCall.href = `tel:${catShop.phone}`;
                            btnCall.style.display = 'flex';
                            if (phoneSpan) phoneSpan.textContent = catShop.phone;
                        } else {
                            btnCall.style.display = 'none';
                        }
                    }

                    const btnMap = document.getElementById('btn-map-confirm-shop');
                    if (btnMap) {
                        const mapUrl = catShop.link || (catShop.lat && catShop.lon ? `https://yandex.ru/maps/?text=${encodeURIComponent(catShop.name + ' ' + (catShop.city || ''))}&ll=${catShop.lon},${catShop.lat}&z=17` : `https://2gis.kg/search/${encodeURIComponent(catShop.name)}`);
                        btnMap.href = mapUrl;
                        btnMap.style.display = !catShop.phone ? 'flex' : 'none';
                    }
                } else {
                    waBridgeBox.style.display = 'none';
                }
            }

            document.getElementById('stepper').style.display = 'none';
            document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
            document.getElementById('step-success').classList.add('active');
            loadMyBookings();
            renderLiveStats();
            bookingFinalizeInProgress = false;
        }

        // MY HISTORY LOGIC (МУЛЬТИ-ЗАПИСЬ И ПОВТОРНЫЕ БРОНИ)
        function loadMyBookings() {
            const widget = document.getElementById('my-booking-widget');
            const detailsBox = document.getElementById('my-booking-details');
            if (!widget || !detailsBox) return;

            const myHist = getDB(DB_MY_HISTORY);
            if (!myHist || myHist.length === 0) {
                widget.style.display = 'none';
                return;
            }

            const allBookings = store.bookings || [];
            const todayIso = window.BookingLogic ? window.BookingLogic.getLocalIsoDate() : new Date().toISOString().split('T')[0];

            // Находим ВСЕ активные предстоящие/сегодняшние записи клиента (без отменённых и уже завершённых)
            const activeBookings = [];
            const seenIds = new Set();
            for (let i = myHist.length - 1; i >= 0; i--) {
                const bId = String(myHist[i]);
                if (seenIds.has(bId)) continue;
                seenIds.add(bId);
                const b = allBookings.find(x => String(x.id) === bId);
                if (b && b.status !== 'cancelled' && b.status !== 'completed' && b.date >= todayIso) {
                    activeBookings.push(b);
                }
            }

            if (activeBookings.length === 0) {
                widget.style.display = 'none';
                return;
            }

            // Сортируем хронологически (ближайшие записи сверху)
            activeBookings.sort((a, b) => (a.date + ' ' + (a.time || '')).localeCompare(b.date + ' ' + (b.time || '')));

            const L = i18n[currentLang] || i18n.ru;
            const cancelWord = L.widget_cancel || 'Отменить';
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');

            let itemsHtml = activeBookings.map(b => {
                const dObj = new Date((b.date || '').includes('T') ? b.date : (b.date + 'T12:00:00'));
                const dateStr = dObj.toLocaleDateString(locales[currentLang] || 'ru-RU', { day: 'numeric', month: 'long', weekday: 'short' });
                const masterStr = (b.masterId === 'any' || !b.masterName) ? (L.any_master || 'Любой мастер') : b.masterName;
                const serviceStr = b.service || (b.serviceRuName || 'Стрижка');
                const priceStr = b.price ? fmtPrice(b.price, b.currency) : '';

                let statusBadge = '';
                if (b.status === 'pending_confirmation') {
                    statusBadge = `<span class="reminder-status-pill pending"><span class="dot"></span>Ожидает</span>`;
                } else if (b.status === 'confirmed') {
                    statusBadge = `<span class="reminder-status-pill confirmed"><span class="dot"></span>Подтверждена</span>`;
                }

                return `
                    <div class="my-booking-item reminder-ticket-row">
                        <div class="reminder-ticket-top">
                            <div class="reminder-datetime">
                                <span class="reminder-date-txt">${esc(dateStr)}</span>
                                <span class="reminder-time-pill">${esc(b.time)}</span>
                            </div>
                            ${statusBadge}
                        </div>
                        <div class="reminder-meta-row">
                            <span class="reminder-meta-chip">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>
                                <span>${esc(serviceStr)}</span>
                            </span>
                            ${priceStr ? `<span class="reminder-price-chip">${esc(priceStr)}</span>` : ''}
                            <span class="reminder-meta-chip">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                <span>${esc(masterStr)}</span>
                            </span>
                        </div>
                        <div class="reminder-ticket-foot">
                            <span class="reminder-client-lbl">${b.name ? esc(b.name) : ''}</span>
                            <div class="reminder-actions">
                                <button type="button" class="reminder-reschedule-btn" onclick="startRescheduleBooking('${esc(b.id)}')">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                                    <span>Перенести</span>
                                </button>
                                <button type="button" class="reminder-cancel-btn" onclick="cancelMyBooking('${esc(b.id)}')">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                                    <span>${esc(cancelWord)}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            detailsBox.innerHTML = itemsHtml;
            widget.style.display = 'block';
            if (window.lucide) lucide.createIcons();
        }

        window.startRescheduleBooking = function (bookingId) {
            const b = (store.bookings || []).find(x => String(x.id) === String(bookingId));
            if (!b) return;
            if (b.status === 'completed' || b.status === 'cancelled') {
                alert('Завершённую или отменённую запись нельзя перенести.');
                return;
            }
            rescheduleBookingId = String(b.id);
            const srv = getServices().find(x => String(x.id) === String(b.serviceKey)) || null;
            bookingData.serviceKey = b.serviceKey || (srv && srv.id) || null;
            bookingData.serviceRuName = b.service || (srv && srv.name) || 'Стрижка';
            bookingData.price = b.price || (srv && srv.price) || 0;
            bookingData.currency = b.currency || (srv && srv.currency) || (getSettings().currency) || 'KGS';
            bookingData.duration = Number(b.duration) || (srv && srv.duration) || 60;
            bookingData.masterId = b.masterId || 'any';
            bookingData.masterName = b.masterName || 'Любой мастер';
            bookingData.name = b.name || '';
            bookingData.phone = b.phone || '';
            bookingData.date = null;
            bookingData.time = null;

            const nameEl = document.getElementById('client-name');
            const phoneEl = document.getElementById('client-phone');
            if (nameEl && bookingData.name) nameEl.value = bookingData.name;
            if (phoneEl && bookingData.phone) phoneEl.value = bookingData.phone;
            if (typeof validateForm === 'function') validateForm();

            const banner = document.getElementById('reschedule-mode-banner');
            const esc = (v) => window.escapeHTML ? window.escapeHTML(String(v || '')) : String(v || '');
            if (banner) {
                banner.innerHTML = `<span>Перенос записи · было: ${esc(b.date)} в ${esc(b.time)}</span><button type="button" onclick="cancelRescheduleMode()">Отмена</button>`;
                banner.style.display = 'flex';
            }
            nextStep(3);
            const stepBox = document.getElementById('step-3');
            if (stepBox && stepBox.scrollIntoView) stepBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        window.cancelRescheduleMode = function () {
            rescheduleBookingId = null;
            const banner = document.getElementById('reschedule-mode-banner');
            if (banner) banner.style.display = 'none';
        };

        async function cancelMyBooking(bookingId) {
            let id = bookingId;
            if (!id && window.event && window.event.target) {
                id = window.event.target.getAttribute('data-id');
            }
            if (!id) return;

            const existingTarget = (store.bookings || []).find(x => String(x.id) === String(id));
            if (existingTarget && existingTarget.status === 'completed') {
                alert('Эта запись уже завершена и не может быть отменена.');
                loadMyBookings();
                return;
            }

            const confirmMsg = currentLang === 'kg' ? 'Бул жазууну чын эле жокко чыгаргыңыз келеби?'
                             : currentLang === 'uz' ? 'Haqiqatan ham bu yozuvni bekor qilmoqchimisiz?'
                             : currentLang === 'en' ? 'Are you sure you want to cancel this booking?'
                             : 'Вы уверены, что хотите отменить эту запись?';

            const ok = window.GlisseDialog
                ? await window.GlisseDialog.confirm({
                    title: currentLang === 'kg' ? 'Жазууну жокко чыгаруу?' : currentLang === 'uz' ? 'Yozuvni bekor qilish?' : currentLang === 'en' ? 'Cancel booking?' : 'Отменить запись?',
                    description: confirmMsg,
                    cancelText: currentLang === 'kg' ? 'Артка' : currentLang === 'uz' ? 'Orqaga' : currentLang === 'en' ? 'Keep' : 'Оставить',
                    confirmText: currentLang === 'kg' ? 'Жокко чыгаруу' : currentLang === 'uz' ? 'Bekor qilish' : currentLang === 'en' ? 'Cancel booking' : 'Отменить',
                    destructive: true
                })
                : confirm(confirmMsg);
            if (!ok) return;

            // 1. Атомарно помечаем 'cancelled' через транзакцию, освобождая временной слот без перезаписи чужих записей
            let cancelledEntry = null;
            if (window.appDB && window.appDB.mutateBooking) {
                store.bookings = await window.appDB.mutateBooking(id, (cur) => {
                    if (cur && cur.status === 'completed') return cur;
                    cancelledEntry = { ...cur, status: 'cancelled' };
                    return cancelledEntry;
                });
            } else {
                store.bookings = store.bookings.map(x => {
                    if (String(x.id) === String(id)) {
                        if (x.status === 'completed') return x;
                        cancelledEntry = { ...x, status: 'cancelled' };
                        return cancelledEntry;
                    }
                    return x;
                });
                if (cancelledEntry) await window.appDB.saveBookings(store.bookings);
            }

            if (cancelledEntry) {
                sendTelegramPush(cancelledEntry, true);
                if (window.BarberMobileBridge) {
                    const stNow = getSettings();
                    if (window.BarberMobileBridge.sendBookingPushNotification) {
                        window.BarberMobileBridge.sendBookingPushNotification(window.appDB.tenantId, cancelledEntry, stNow).catch(() => {});
                    }
                    if (window.BarberMobileBridge.cancelSoloMasterReminder) {
                        window.BarberMobileBridge.cancelSoloMasterReminder(window.appDB.tenantId, cancelledEntry, stNow).catch(() => {});
                    }
                }
            }

            // 2. Удаляем из истории браузера данного клиента (и из my_recent_bookings главного меню)
            let h = getDB(DB_MY_HISTORY).filter(x => String(x) !== String(id));
            saveDB(DB_MY_HISTORY, h);
            try {
                const recents = JSON.parse(localStorage.getItem('my_recent_bookings') || '[]');
                if (Array.isArray(recents)) {
                    const nextRec = recents.filter(r => r && String(r.id) !== String(id));
                    localStorage.setItem('my_recent_bookings', JSON.stringify(nextRec));
                }
            } catch (e) {}

            // 3. Мгновенно обновляем интерфейс
            loadMyBookings();
            renderLiveStats();
            if (currentStep === 3 && bookingData.date) {
                renderTimes();
            }
        }

        function startAnotherBooking() {
            bookingData.id = null;
            bookingData.serviceKey = null;
            bookingData.serviceRuName = null;
            bookingData.price = null;
            bookingData.duration = 60;
            bookingData.date = null;
            bookingData.time = null;

            // Имя и телефон сохраняются для повторных записей (удобно для клиента и записи друзей)
            const savedName = localStorage.getItem('barber_client_name') || '';
            const savedPhone = localStorage.getItem('barber_client_phone') || '';
            const nameEl = document.getElementById('client-name');
            const phoneEl = document.getElementById('client-phone');
            if (nameEl) nameEl.value = savedName;
            if (phoneEl) phoneEl.value = savedPhone;
            bookingData.name = savedName;
            bookingData.phone = savedPhone;

            // Снимаем выделение со старых карточек
            document.querySelectorAll('.service-card').forEach(c => c.classList.remove('selected'));
            document.querySelectorAll('.date-card').forEach(c => c.classList.remove('selected'));
            document.querySelectorAll('.time-slot').forEach(c => c.classList.remove('selected'));

            const btn1 = document.getElementById('btn-next-1');
            const btn2 = document.getElementById('btn-next-2');
            const btn3 = document.getElementById('btn-next-3');
            if (btn1) btn1.disabled = true;
            if (btn2) btn2.disabled = true;
            if (btn3) btn3.disabled = true;

            const stepperEl = document.getElementById('stepper');
            if (stepperEl) stepperEl.style.display = 'flex';

            loadMyBookings();
            nextStep(1);

            const scrollBox = document.getElementById('sheet-scroll-container') || window;
            if (scrollBox.scrollTo) scrollBox.scrollTo({ top: 0, behavior: 'smooth' });
        }

        window.startAnotherBooking = startAnotherBooking;
        window.cancelMyBooking = cancelMyBooking;

        // REVIEWS LOGIC
        let currentRating = 5;
        let publicRating = 5;
        function applyStarPicker(selector, val) {
            document.querySelectorAll(selector).forEach((s, i) => {
                s.innerText = i < val ? '★' : '☆';
                s.style.color = i < val ? 'var(--accent)' : 'var(--text-muted)';
            });
        }
        function setRating(val) {
            currentRating = val;
            applyStarPicker('#rating-stars span', val);
        }

        function setPublicRating(val) {
            publicRating = val;
            applyStarPicker('#public-rating-stars span', val);
        }

        function getCompletedVisitHintHtml(masterId) {
            if (!window.appDB || !window.appDB.findCompletedBookingForReview) return '';
            const rawPhone = (bookingData && bookingData.phone) || localStorage.getItem('barber_client_phone') || '';
            const phoneSig = window.appDB.hashPhoneSig ? window.appDB.hashPhoneSig(rawPhone) : '';
            const uid = (activeUserAuth && activeUserAuth.uid) ? String(activeUserAuth.uid) : '';
            const hit = window.appDB.findCompletedBookingForReview(store.bookings || [], {
                bookingId: bookingData && bookingData.id,
                authUid: uid,
                phoneDigits: rawPhone,
                phoneSig,
                masterId,
                isSolo: isSoloBookingMode()
            });
            if (!hit) return '';
            const L = i18n[currentLang] || i18n.ru;
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            return `<div style="margin-bottom:10px;padding:7px 10px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:0.78rem;font-weight:700;">${esc(L.verified_you_have_visit || '✓ У вас есть завершённая запись — отзыв получит зелёный бейдж')}</div>`;
        }

        async function saveReviewRecord(masterId, masterName, rating, comment) {
            const existing = (window.appDB && window.appDB.getReviews)
                ? ((await window.appDB.getReviews()) || store.reviews || [])
                : (store.reviews || []);
            const merged = Array.isArray(existing) ? existing.slice() : [];
            let displayName = bookingData.name || 'Клиент';
            if (activeUserAuth) {
                displayName = activeUserAuth.name || activeUserAuth.email || displayName;
            }
            const rawPhone = (bookingData && bookingData.phone) || localStorage.getItem('barber_client_phone') || '';
            const phoneSig = (window.appDB && window.appDB.hashPhoneSig) ? window.appDB.hashPhoneSig(rawPhone) : '';
            const uid = (activeUserAuth && activeUserAuth.uid) ? String(activeUserAuth.uid) : '';
            const bookingsNow = Array.isArray(store.bookings) && store.bookings.length
                ? store.bookings
                : ((window.appDB && window.appDB.getBookings) ? (await window.appDB.getBookings().catch(() => [])) : []);
            if (Array.isArray(bookingsNow) && bookingsNow.length && (!Array.isArray(store.bookings) || !store.bookings.length)) {
                store.bookings = bookingsNow;
            }
            const matchedCompleted = (window.appDB && window.appDB.findCompletedBookingForReview)
                ? window.appDB.findCompletedBookingForReview(bookingsNow, {
                    bookingId: bookingData && bookingData.id,
                    authUid: uid,
                    phoneDigits: rawPhone,
                    phoneSig,
                    masterId: String(masterId),
                    isSolo: isSoloBookingMode()
                })
                : null;

            merged.push({
                id: Date.now().toString(),
                masterId: String(masterId),
                masterName: masterName || 'Мастер',
                clientName: displayName,
                authUid: uid,
                phoneSig: phoneSig,
                verifiedBookingId: matchedCompleted ? String(matchedCompleted.id) : '',
                verifiedVisit: Boolean(matchedCompleted),
                rating: Number(rating) || 5,
                comment: String(comment || '').trim(),
                date: window.BookingLogic ? window.BookingLogic.getLocalIsoDate() : new Date().toISOString().split('T')[0]
            });
            store.reviews = merged;
            await window.appDB.saveReviews(store.reviews);
            renderLiveStats();
            renderPublicReviews();
        }

        async function submitReview() {
            let targetMasterId = bookingData.masterId;
            let targetMasterName = bookingData.masterName;
            if (isSoloBookingMode() && (!targetMasterId || targetMasterId === 'any')) {
                const soloM = resolveSoloFallbackMaster();
                targetMasterId = soloM.masterId;
                targetMasterName = soloM.masterName;
            }
            if (!targetMasterId || targetMasterId === 'any') { alert('Выберите мастера для отзыва'); return; }
            if (!activeUserAuth) {
                alert((i18n[currentLang] || i18n.ru).review_auth_gate);
                openAuthModalForReview();
                return;
            }
            const textEl = document.getElementById('review-text');
            const text = textEl ? textEl.value.trim() : '';
            try {
                await saveReviewRecord(targetMasterId, targetMasterName, currentRating, text);
                document.getElementById('review-form-box').innerHTML = `<div style="text-align:center; padding: 20px; color: var(--success); font-weight:600;">${i18n[currentLang]['review_success']}</div>`;
            } catch (err) {
                alert('Не удалось сохранить отзыв: ' + (err.message || 'попробуйте ещё раз'));
            }
        }

        function showPublicReviewComposerForm() {
            const wrap = document.getElementById('public-review-composer');
            if (!wrap) return;
            const L = i18n[currentLang] || i18n.ru;
            const solo = isSoloBookingMode();
            const masters = getMasters().filter(m => m && m.active !== false);
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            let masterSelectHtml = '';
            if (!solo && masters.length > 1) {
                const opts = masters.map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
                masterSelectHtml = `<div style="margin-bottom:12px;">
                    <label style="display:block; font-size:0.82rem; font-weight:700; color:var(--text-muted); margin-bottom:6px;">Мастер</label>
                    <select id="public-review-master" class="form-control">${opts}</select>
                </div>`;
            }
            wrap.style.display = 'block';
            const hintHtml = getCompletedVisitHintHtml(solo ? resolveSoloFallbackMaster().masterId : '');
            wrap.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="margin:0; font-size:1rem; font-weight:700;">${esc(L.review_title || 'Оцените работу мастера')}</h3>
                    <button type="button" onclick="document.getElementById('public-review-composer').style.display='none'" style="background:none; border:none; font-size:1.2rem; color:var(--text-muted); cursor:pointer;">✕</button>
                </div>
                ${hintHtml}
                ${masterSelectHtml}
                <div style="display: flex; gap: 10px; margin-bottom: 12px;" id="public-rating-stars">
                    <span onclick="setPublicRating(1)" style="font-size: 1.9rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setPublicRating(2)" style="font-size: 1.9rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setPublicRating(3)" style="font-size: 1.9rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setPublicRating(4)" style="font-size: 1.9rem; cursor: pointer; color: var(--accent);">★</span>
                    <span onclick="setPublicRating(5)" style="font-size: 1.9rem; cursor: pointer; color: var(--accent);">★</span>
                </div>
                <textarea id="public-review-text" class="form-control" style="height: 86px; margin-bottom: 12px;" placeholder="${esc(L.review_placeholder || 'Ваш отзыв (необязательно)')}"></textarea>
                <button type="button" class="btn" style="margin-top:0;" onclick="submitPublicReview()">${esc(L.review_send || 'Отправить отзыв')}</button>`;
            setPublicRating(5);
        }

        function openPublicReviewComposer() {
            if (!window.appDB || !window.appDB.useFirebase) {
                alert((i18n[currentLang] || i18n.ru).auth_modal_desc_review + ' (Firebase недоступен.)');
                return;
            }
            if (activeUserAuth) {
                showPublicReviewComposerForm();
                return;
            }
            applyAuthModalConfig('public_review');
            document.getElementById('auth-modal-overlay').style.display = 'flex';
            initModalTelegramWidget();
            if (window.lucide) lucide.createIcons();
        }

        async function submitPublicReview() {
            if (!activeUserAuth) {
                openPublicReviewComposer();
                return;
            }
            let masterId = '';
            let masterName = '';
            if (isSoloBookingMode()) {
                const soloM = resolveSoloFallbackMaster();
                masterId = soloM.masterId;
                masterName = soloM.masterName;
            } else {
                const sel = document.getElementById('public-review-master');
                const masters = getMasters().filter(m => m && m.active !== false);
                if (sel && sel.value) {
                    const picked = masters.find(m => String(m.id) === String(sel.value));
                    masterId = String(sel.value);
                    masterName = picked ? picked.name : 'Мастер';
                } else if (masters[0]) {
                    masterId = String(masters[0].id);
                    masterName = masters[0].name;
                } else {
                    const soloM = resolveSoloFallbackMaster();
                    masterId = soloM.masterId;
                    masterName = soloM.masterName;
                }
            }
            const textEl = document.getElementById('public-review-text');
            const comment = textEl ? textEl.value.trim() : '';
            try {
                await saveReviewRecord(masterId, masterName, publicRating, comment);
                const wrap = document.getElementById('public-review-composer');
                if (wrap) {
                    wrap.innerHTML = `<div style="text-align:center; padding: 16px; color: var(--success); font-weight:700;">${i18n[currentLang]['review_success']}</div>`;
                }
            } catch (err) {
                alert('Не удалось сохранить отзыв: ' + (err.message || 'попробуйте ещё раз'));
            }
        }

                // TELEGRAM / PUSH NOTIFICATION SYSTEM (Server-side Cloudflare Worker — no tokens in browser)
        async function sendTelegramPush(entry, isCancelled) {
            const tenantId = (window.appDB && window.appDB.tenantId) ? String(window.appDB.tenantId) : '';
            if (!tenantId) return;
            try {
                await fetch('/api/notify/booking', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        tenantId,
                        isCancelled: Boolean(isCancelled),
                        sendNtfy: false,
                        entry: {
                            name: entry && entry.name || 'Не указано',
                            phone: entry && entry.phone || 'Не указан',
                            service: entry && entry.service || 'Стрижка',
                            masterName: entry && entry.masterName || 'Любой',
                            date: entry && entry.date || '',
                            time: entry && entry.time || '',
                            priceText: fmtPrice((entry && entry.price) || 0, entry && entry.currency),
                            isGroupBooking: Boolean(entry && entry.isGroupBooking),
                            groupIndex: entry && entry.groupIndex || '',
                            status: entry && entry.status || ''
                        }
                    })
                });
            } catch (e) { console.error("Notify error", e); }
        }

        function renderPublicReviews() {
            let reviews = Array.isArray(store.reviews) ? store.reviews : [];
            let container = document.getElementById('reviews-list');
            if (!container) return;
            container.innerHTML = '';
            const esc = (s) => window.escapeHTML ? window.escapeHTML(String(s || '')) : String(s || '');
            const L = i18n[currentLang] || i18n.ru;
            const verifiedBadgeText = L.verified_visit_badge || '✓ Подтверждённый визит';
            const solo = isSoloBookingMode();

            const checkVerified = (r) => (window.appDB && window.appDB.isReviewVerifiedVisit)
                ? window.appDB.isReviewVerifiedVisit(r, store.bookings, solo)
                : Boolean(r && r.verifiedVisit);

            const totalVerifiedCount = reviews.filter(checkVerified).length;
            const summaryPill = document.getElementById('reviews-verified-count-pill');
            if (summaryPill) {
                if (totalVerifiedCount > 0) {
                    summaryPill.textContent = `✓ ${totalVerifiedCount} ${L.verified_reviews_summary || 'подтверждены визитом'}`;
                    summaryPill.style.display = 'inline-flex';
                } else {
                    summaryPill.style.display = 'none';
                }
            }

            // Show last 8 reviews
            reviews.slice(-8).reverse().forEach(r => {
                const rat = Math.min(5, Math.max(1, parseInt(r.rating, 10) || 5));
                const isVerified = checkVerified(r);
                const verifiedHtml = isVerified
                    ? `<span class="verified-visit-badge" title="${esc(verifiedBadgeText)}">${esc(verifiedBadgeText)}</span>`
                    : '';
                let card = document.createElement('div');
                card.style = "background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 20px; animation: fadeIn 0.4s ease;";
                card.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:10px;">
                        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; min-width:0;">
                            <strong style="color:var(--accent);">${esc(r.clientName || 'Клиент')}</strong>
                            ${verifiedHtml}
                        </div>
                        <div style="color:var(--accent); font-size:0.9rem; flex-shrink:0;">${'★'.repeat(rat)}${'☆'.repeat(5-rat)}</div>
                    </div>
                    <div style="font-size:0.85rem; color:var(--text-muted); margin-bottom:12px;">Мастер: ${esc(r.masterName || 'Мастер')}</div>
                    <p style="font-size:0.9rem; line-height:1.6; font-style: italic;">"${esc(r.comment || (L.def_review || 'Стрижка была отличной!'))}"</p>
                    <div style="font-size:0.75rem; color:var(--text-muted); margin-top:15px;">${esc(r.date || '')}</div>
                `;
                container.appendChild(card);
            });

            if (reviews.length === 0) {
                container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; color:var(--text-muted); padding: 40px;">${L.reviews_empty}</div>`;
            }
        }
        
        // Initial reviews render
        renderPublicReviews();

        // AI CHATBOT LOGIC
        let chatOpen = false;
        function toggleChat() {
            chatOpen = !chatOpen;
            const win = document.getElementById('ai-chat-window');
            win.style.display = chatOpen ? 'flex' : 'none';
            if(chatOpen) {
                document.getElementById('chat-input').focus();
                document.getElementById('chat-badge').style.display = 'none';
            }
        }

        function buildSmartLocalSalonReply(userText, masters, services, settings) {
            const q = (userText || '').toLowerCase();
            const lang = currentLang || 'ru';
            const srvList = services.slice(0, 6).map(s => {
                const st = getServiceStrings(s, lang);
                const title = st.title || st.ruTitle || s.name || 'Услуга';
                return `${title} — ${fmtPrice(s.price, s.currency)}`;
            }).join('; ');
            const masterNames = masters.map(m => m.name).join(', ') || 'Топ-барберы';
            const hours = `${settings.openTime || '10:00'} – ${settings.closeTime || '22:00'}`;

            if (/цен|прайс|скольк|стоит|price|cost|narx|qancha|баа|канча|баға|қанша/.test(q)) {
                if (lang === 'en') return `💈 Our current prices: ${srvList}. Select any service above to book online!`;
                if (lang === 'uz') return `💈 Xizmatlarimiz narxlari: ${srvList}. Yuqoridagi forma orqali onlayn yozilishingiz mumkin!`;
                if (lang === 'kg') return `💈 Биздин баалар: ${srvList}. Жогорудагы форма аркылуу онлайн жазылсаңыз болот!`;
                if (lang === 'kz') return `💈 Қызмет бағалары: ${srvList}. Жоғарыдағы форма арқылы онлайн жазыла аласыз!`;
                return `💈 Актуальный прайс салона: ${srvList}. Выберите нужную услугу прямо в форме выше!`;
            }
            if (/мастер|барбер|кто|master|barber|usta|чебер|шебер/.test(q)) {
                if (lang === 'en') return `✂️ Our masters: ${masterNames}. Working hours: ${hours}. You can pick a specific master or "Any free master" in Step 1.`;
                if (lang === 'uz') return `✂️ Bizning ustalar: ${masterNames}. Ish vaqti: ${hours}. 1-qadamda o'zingizga ma'qul ustani tanlashingiz mumkin.`;
                if (lang === 'kg') return `✂️ Биздин чеберлер: ${masterNames}. Иштөө убактысы: ${hours}. 1-кадамдан каалаган чеберди тандаңыз.`;
                if (lang === 'kz') return `✂️ Біздің шеберлер: ${masterNames}. Жұмыс уақыты: ${hours}. 1-қадамда қалаған шеберді таңдай аласыз.`;
                return `✂️ В нашем салоне работают мастера: ${masterNames}. График работы: ${hours}. Выберите мастера на Шаге 1!`;
            }
            if (/врем|график|час|когда|открыт|работа|hour|open|time|vaqt|soat|убакыт|саат|уақыт|сағат/.test(q)) {
                if (lang === 'en') return `🕒 We are open daily from ${hours}. Free time slots for today and upcoming days are shown in Step 3.`;
                if (lang === 'uz') return `🕒 Biz har kuni soat ${hours} gacha ishlaymiz. Bo'sh vaqtlarni 3-qadamda ko'rishingiz mumkin.`;
                if (lang === 'kg') return `🕒 Биз күн сайын саат ${hours} чейин иштейбиз. Бош убакыттарды 3-кадамдан тандай аласыз.`;
                if (lang === 'kz') return `🕒 Біз күн сайын сағат ${hours} дейін жұмыс істейміз. Бос уақыттарды 3-қадамнан көре аласыз.`;
                return `🕒 Мы работаем ежедневно с ${hours}. Все свободные окошки на сегодня и ближайшие дни доступны на Шаге 3.`;
            }
            if (/стил|лиц|стрижк|подойд|ии|ai|style|face|soch|чач|шаш/.test(q)) {
                if (lang === 'en') return `🧬 Try our 3D AI Face Mesh scanner ("AI Haircut Matcher" button at the top) — it scans 478 facial points and recommends 4 ideal haircuts!`;
                if (lang === 'uz') return `🧬 Yuqoridagi "AI soch tanlash" tugmasini bosing — Google 3D Face Mesh yuzingizning 478 nuqtasini o'lchab, 4 ta ideal turmakni tanlab beradi!`;
                if (lang === 'kg') return `🧬 Жогорудагы "ЖИ чач тандоо" баскычын басыңыз — Google 3D Face Mesh жүзүңүздүн 478 чекитин ченеп, 4 идеалдуу чач кыркууну сунуштайт!`;
                if (lang === 'kz') return `🧬 Жоғарыдағы "ЖИ шаш таңдау" батырмасын басыңыз — Google 3D Face Mesh 478 нүктені өлшеп, 4 мінсіз шаш үлгісін таңдап береді!`;
                return `🧬 Попробуйте наш 3D-сканер лица (кнопка «ИИ-подбор стрижки» сверху) — Google MediaPipe отсканирует 478 точек лица и подберёт 4 идеальные стрижки!`;
            }
            if (lang === 'en') return `💈 Welcome! Open hours: ${hours}. Masters: ${masterNames}. Popular services: ${srvList}. How can I help you book?`;
            if (lang === 'uz') return `💈 Xush kelibsiz! Ish vaqti: ${hours}. Ustalar: ${masterNames}. Xizmatlar: ${srvList}. Sizga qanday yordam bera olaman?`;
            if (lang === 'kg') return `💈 Кош келиңиз! Иштөө убактысы: ${hours}. Чеберлер: ${masterNames}. Кызматтар: ${srvList}. Кандай жардам бере алам?`;
            if (lang === 'kz') return `💈 Қош келдіңіз! Жұмыс уақыты: ${hours}. Шеберлер: ${masterNames}. Қызметтер: ${srvList}. Сізге қалай көмектесе аламын?`;
            return `💈 Здравствуйте! Мы работаем с ${hours}. Мастера: ${masterNames}. Услуги: ${srvList}. Подсказать по записи или подобрать стрижку?`;
        }

        async function sendMessage() {
            const input = document.getElementById('chat-input');
            const text = input.value.trim();
            if(!text) return;

            addMessage('user', text);
            input.value = '';
            showTyping(true);

            const masters = getMasters();
            const services = getServices();
            const settings = getSettings();
            
            const contextPrompt = `Ты — экспертный и дружелюбный администратор барбершопа. Твоя задача — помогать клиентам.
Данные салона в реальном времени:
- Мастера: ${masters.map(m => m.name).join(', ')}
- Услуги: ${services.map(s => `${getServiceStrings(s, 'ru').ruTitle} (${fmtPrice(s.price, s.currency)})`).join(', ')}
- Время работы: с ${settings.openTime} до ${settings.closeTime}.

Правила:
1. Если клиент спрашивает цену — давай ее из списка выше.
2. Если спрашивают мастера — рекомендуй кого-то из списка.
3. Отвечай кратко (2-3 предложения), стильно и профессионально.
4. Если клиент хочет записаться — скажи, что он может сделать это прямо сейчас через форму на этой странице.
5. Отвечай на языке клиента.`;

            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 5500);
                const response = await fetch('https://text.pollinations.ai/openai', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    signal: controller.signal,
                    body: JSON.stringify({
                        model: 'openai',
                        messages: [
                            { role: 'system', content: contextPrompt },
                            { role: 'user', content: text }
                        ]
                    })
                });
                clearTimeout(timer);

                if (response.ok) {
                    const data = await response.json();
                    const reply = data.choices?.[0]?.message?.content;
                    if (reply && reply.trim()) {
                        addMessage('bot', reply.trim());
                        showTyping(false);
                        return;
                    }
                }
            } catch (e) {
                // Silent fallback to built-in Smart Salon AI Engine
            }

            const smartReply = buildSmartLocalSalonReply(text, masters, services, settings);
            addMessage('bot', smartReply);
            showTyping(false);
        }

        function addMessage(sender, text) {
            const container = document.getElementById('chat-messages');
            const msg = document.createElement('div');
            msg.className = `msg ${sender}`;
            msg.textContent = text;
            container.appendChild(msg);
            container.scrollTop = container.scrollHeight;
        }

        function showTyping(show) {
            document.getElementById('chat-typing').style.display = show ? 'block' : 'none';
            document.getElementById('chat-send').disabled = show;
        }

        // Show badge after 5 seconds to get attention
        setTimeout(() => {
            if(!chatOpen) document.getElementById('chat-badge').style.display = 'flex';
        }, 5000);


