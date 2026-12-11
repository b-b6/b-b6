/**
 * Единая логика сетки слотов (шаг 30 мин), ночных смен и отключения прошедшего времени.
 */
(function BookingLogic(global) {
    const STEP_MIN = 30;

    function getLocalIsoDate(d = new Date()) {
        const yr = d.getFullYear();
        const mo = String(d.getMonth() + 1).padStart(2, '0');
        const da = String(d.getDate()).padStart(2, '0');
        return `${yr}-${mo}-${da}`;
    }

    function parseTimeToMinutes(timeStr, defaultMins) {
        if (!timeStr || typeof timeStr !== 'string') return defaultMins;
        const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
        if (!m) return defaultMins;
        const hh = parseInt(m[1], 10);
        const mm = parseInt(m[2], 10);
        if (isNaN(hh) || isNaN(mm) || hh < 0 || hh > 24 || mm < 0 || mm > 59) return defaultMins;
        return hh * 60 + mm;
    }

    function buildRawAvailableTimesWithMeta(openTime, closeTime) {
        let openMins = parseTimeToMinutes(openTime, 10 * 60);
        let closeMins = parseTimeToMinutes(closeTime, 21 * 60);

        openMins = Math.floor(openMins / STEP_MIN) * STEP_MIN;
        closeMins = Math.round(closeMins / STEP_MIN) * STEP_MIN;

        if (closeMins <= openMins) {
            // Если указано закрытие ночью (00:00 – 04:00), считаем это переходом через полночь (+24ч)
            if (closeMins <= 4 * 60) {
                closeMins += 24 * 60;
            } else {
                closeMins = Math.max(openMins + 60, 21 * 60);
            }
        }

        const slots = [];
        for (let m = openMins; m < closeMins; m += STEP_MIN) {
            const wrapped = m % (24 * 60);
            const hh = String(Math.floor(wrapped / 60)).padStart(2, '0');
            const mm = String(wrapped % 60).padStart(2, '0');
            slots.push({
                time: `${hh}:${mm}`,
                minuteOffset: m
            });
        }
        return slots;
    }

    function buildRawAvailableTimes(openTime, closeTime) {
        return buildRawAvailableTimesWithMeta(openTime, closeTime).map(s => s.time);
    }

    function isSlotInPast(isoDate, slotMinuteOffset, nowDate = new Date()) {
        if (!isoDate) return false;
        const todayIso = getLocalIsoDate(nowDate);
        if (isoDate < todayIso) return true;
        if (isoDate > todayIso) return false;
        const nowMins = nowDate.getHours() * 60 + nowDate.getMinutes();
        return slotMinuteOffset <= nowMins;
    }

    function serviceDuration(serviceKey, allServices, explicitDuration) {
        const exp = Number(explicitDuration);
        if (isFinite(exp) && exp > 0) return exp;
        const list = Array.isArray(allServices) ? allServices : [];
        const bSrv = list.find(s => String(s.id) === String(serviceKey));
        return bSrv && bSrv.duration ? Number(bSrv.duration) : 60;
    }

    function getBookingDuration(b, allServices) {
        if (!b) return 60;
        const exp = Number(b.duration);
        if (isFinite(exp) && exp > 0) return exp;
        if (b.isBreak) return 30;
        const services = Array.isArray(allServices) ? allServices : [];
        if (b.serviceKey !== undefined && b.serviceKey !== null && b.serviceKey !== '') {
            const byId = services.find(s => String(s.id) === String(b.serviceKey));
            if (byId && byId.duration) return Number(byId.duration);
        }
        if (b.service) {
            const byTitle = services.find(s =>
                (s.strings && s.strings.ru && s.strings.ru.title === b.service) ||
                (s.name && s.name === b.service)
            );
            if (byTitle && byTitle.duration) return Number(byTitle.duration);
        }
        return 60;
    }

    function resolveScheduleMinuteOffsets(rawAvailableTimes) {
        const list = Array.isArray(rawAvailableTimes) ? rawAvailableTimes : [];
        if (!list.length) return [];
        const firstMin = parseTimeToMinutes(list[0], 10 * 60);
        const offsets = [];
        let prevMin = firstMin - STEP_MIN;
        for (let i = 0; i < list.length; i++) {
            let m = parseTimeToMinutes(list[i], prevMin + STEP_MIN);
            while (m <= prevMin) m += 24 * 60;
            offsets.push(m);
            prevMin = m;
        }
        return offsets;
    }

    function alignTimeToScheduleMinutes(timeStr, slotOffsets) {
        let mins = parseTimeToMinutes(timeStr, -1);
        if (mins < 0) return -1;
        if (Array.isArray(slotOffsets) && slotOffsets.length > 0) {
            const first = slotOffsets[0];
            const last = slotOffsets[slotOffsets.length - 1];
            if (last >= 24 * 60 && mins < first && mins <= 6 * 60) {
                mins += 24 * 60;
            }
        }
        return mins;
    }

    /**
     * Карта занятости по дате (поддержка длительности, перерывов и ручных нестандартных минут вроде 10:15).
     */
    function buildBookedMapForDate(existingBookings, date, rawAvailableTimes, allServices) {
        const bookedMap = {};
        const list = Array.isArray(existingBookings) ? existingBookings : [];
        const services = Array.isArray(allServices) ? allServices : [];
        const times = Array.isArray(rawAvailableTimes) ? rawAvailableTimes : [];
        const slotOffsets = resolveScheduleMinuteOffsets(times);

        list
            .filter(b => b && b.status !== 'cancelled' && b.date === date)
            .forEach(b => {
                const sDur = getBookingDuration(b, services);
                const bStart = alignTimeToScheduleMinutes(b.time, slotOffsets);
                if (bStart >= 0 && slotOffsets.length > 0) {
                    const bEnd = bStart + sDur;
                    let matchedAny = false;
                    for (let i = 0; i < slotOffsets.length; i++) {
                        const sStart = slotOffsets[i];
                        const sEnd = sStart + STEP_MIN;
                        if (bStart < sEnd && bEnd > sStart) {
                            const bkTime = times[i];
                            if (!bookedMap[bkTime]) bookedMap[bkTime] = [];
                            bookedMap[bkTime].push(b.masterId);
                            matchedAny = true;
                        }
                    }
                    if (matchedAny) return;
                }
                // Fallback for exact label if custom non-grid slotOffsets failed
                const tIdx = times.indexOf(b.time);
                if (tIdx === -1) return;
                const bSlots = Math.max(1, Math.ceil(sDur / STEP_MIN));
                for (let k = 0; k < bSlots; k++) {
                    if (tIdx + k < times.length) {
                        const bkTime = times[tIdx + k];
                        if (!bookedMap[bkTime]) bookedMap[bkTime] = [];
                        bookedMap[bkTime].push(b.masterId);
                    }
                }
            });
        return bookedMap;
    }

    /**
     * true = слот с этой стартовой меткой занят (как disabled в UI).
     */
    function slotIntervalBlocked(bookedMap, rawAvailableTimes, timeStart, masterId, numMasters, durMinutes) {
        const blocksNeeded = Math.max(1, Math.ceil((durMinutes || 60) / STEP_MIN));
        const index = rawAvailableTimes.indexOf(timeStart);
        if (index === -1 || index + blocksNeeded > rawAvailableTimes.length) return true;

        const targetMasterStr = String(masterId);
        for (let k = 0; k < blocksNeeded; k++) {
            const checkTime = rawAvailableTimes[index + k];
            const slotsBooked = bookedMap[checkTime] || [];
            const hasAny = slotsBooked.some(id => String(id) === 'any');
            if (targetMasterStr === 'any') {
                if (slotsBooked.length >= numMasters || hasAny) return true;
            } else {
                if (slotsBooked.some(id => String(id) === targetMasterStr) || hasAny) return true;
            }
        }
        return false;
    }

    function normalizePhone(phone) {
        if (!phone || typeof phone !== 'string') return '';
        const digits = phone.replace(/\D/g, '');
        if (digits.length >= 9) {
            return digits.slice(-9); // берём значащие 9 цифр, исключая различия префиксов +996, 0555 и 996555
        }
        return digits;
    }

    function normalizeName(name) {
        if (!name || typeof name !== 'string') return '';
        return name.trim().toLowerCase().replace(/\s+/g, ' ');
    }

    function intervalsOverlap(startA, durA, startB, durB) {
        const endA = startA + (durA || 60);
        const endB = startB + (durB || 60);
        return Math.max(startA, startB) < Math.min(endA, endB);
    }

    function getActiveBookingsForPhone(existingItems, phone, nowDate = new Date()) {
        const normPhone = normalizePhone(phone);
        if (!normPhone) return [];
        const todayIso = getLocalIsoDate(nowDate);
        const list = Array.isArray(existingItems) ? existingItems : [];
        return list.filter(b => {
            if (b.status === 'cancelled') return false;
            if (!b.date || b.date < todayIso) return false;
            return normalizePhone(b.phone) === normPhone;
        });
    }

    /**
     * @param {Array} existingItems — все записи (в т.ч. cancelled — отфильтруем)
     * @param {object} candidate — { date, time, masterId, serviceKey, name, phone }
     * @param {object} ctx — { masters, services, settings, allowPast, allowAdminBypass }
     * @returns {string|null} — null если ок, иначе код ошибки
     */
    function validateNewBooking(existingItems, candidate, ctx) {
        const masters = ctx.masters || [];
        const services = ctx.services || [];
        const settings = ctx.settings || { openTime: '10:00', closeTime: '21:00' };

        if (!candidate || !candidate.date || !candidate.time || !candidate.masterId) {
            return 'INVALID_BOOKING_PAYLOAD';
        }

        const dur = getBookingDuration(candidate, services);
        const slotsMeta = buildRawAvailableTimesWithMeta(settings.openTime, settings.closeTime);
        const rawAvailableTimes = slotsMeta.map(s => s.time);
        const slotOffsets = slotsMeta.map(s => s.minuteOffset);
        const excludeId = ctx.excludeBookingId ? String(ctx.excludeBookingId) : '';
        const candStartMins = alignTimeToScheduleMinutes(candidate.time, slotOffsets);
        if (candStartMins < 0) return 'INVALID_BOOKING_PAYLOAD';

        if (!ctx.allowPast) {
            const foundSlot = slotsMeta.find(s => s.time === candidate.time);
            const checkOffset = foundSlot ? foundSlot.minuteOffset : candStartMins;
            if (isSlotInPast(candidate.date, checkOffset)) {
                return '⏰ Это время уже прошло. Пожалуйста, выберите актуальное время.';
            }
        }

        const dow = new Date(candidate.date + 'T12:00:00').getDay();
        const activeWorkingMasters = masters.filter(m => m && m.active !== false && (Array.isArray(m.workingDays) ? m.workingDays : [1,2,3,4,5,6,0]).includes(dow));
        const activeAllMasters = masters.filter(m => m && m.active !== false);

        // Проверка закрытых дат, паузы мастера и его рабочих дней (для онлайн-записи клиентов)
        if (!ctx.allowAdminBypass && !candidate.isBreak) {
            if (Array.isArray(settings.disabledDates) && settings.disabledDates.includes(candidate.date)) {
                return '📅 Эта дата закрыта для записи. Выберите другой день.';
            }
            if (masters.length > 0) {
                if (String(candidate.masterId) === 'any') {
                    if (activeAllMasters.length === 0) {
                        return '⏸ Онлайн-запись временно приостановлена.';
                    }
                    if (activeWorkingMasters.length === 0) {
                        return '📅 В выбранный день нет работающих мастеров. Выберите другую дату.';
                    }
                } else {
                    const targetMaster = masters.find(m => m && String(m.id) === String(candidate.masterId));
                    if (targetMaster) {
                        if (targetMaster.active === false) {
                            return '⏸ Мастер временно приостановил приём записей.';
                        }
                        const mDays = Array.isArray(targetMaster.workingDays) ? targetMaster.workingDays : [1,2,3,4,5,6,0];
                        if (!mDays.includes(dow)) {
                            return '📅 У выбранного мастера выходной в этот день. Выберите другую дату.';
                        }
                    }
                }
            }
        }

        const existing = (existingItems || []).filter(b =>
            b && b.status !== 'cancelled' && (!excludeId || String(b.id) !== excludeId)
        );

        // 3. Защита от спама и лимиты по номеру телефона (если не ручной ввод админа и не перерыв)
        if (!ctx.allowAdminBypass && !candidate.isBreak && candidate.phone && normalizePhone(candidate.phone)) {
            const activeForPhone = getActiveBookingsForPhone(existing.filter(b => !b.isBreak), candidate.phone);

            // Квота: максимум 4 активные записи на один номер
            if (activeForPhone.length >= 4) {
                return '⚠️ На этот номер телефона уже оформлено 4 активные записи (максимум для онлайн-бронирования). Для записи большего количества людей свяжитесь с администратором напрямую.';
            }

            // Запрет наложения времени для одного и того же человека
            const candNormName = normalizeName(candidate.name);

            const hasDoubleBooking = activeForPhone.some(b => {
                if (b.date !== candidate.date) return false;
                const bStartMins = alignTimeToScheduleMinutes(b.time, slotOffsets);
                const bDur = getBookingDuration(b, services);
                const overlaps = intervalsOverlap(candStartMins, dur, bStartMins, bDur);
                if (!overlaps) return false;

                // Если имена совпадают — это один и тот же человек (дубль)
                // Если имена разные (например, отец и сын: «Азамат» и «Тимур») — разрешаем!
                const bNormName = normalizeName(b.name);
                if (!candNormName || !bNormName) return true;
                return candNormName === bNormName;
            });

            if (hasDoubleBooking) {
                return '⚠️ На этот номер и имя уже есть запись на пересекающееся время. Если вы записываете другого человека (друга или сына), укажите его имя в поле «Ваше имя».';
            }
        }

        const numMasters = Math.max(1, activeWorkingMasters.length || activeAllMasters.length || masters.length);

        // Для ручных записей и переносов админа допускаем нестандартные минуты (напр. 10:15), но СТРОГО проверяем наложение интервалов!
        const isOnGrid = rawAvailableTimes.indexOf(candidate.time) !== -1;

        if (!isOnGrid && !ctx.allowAdminBypass) {
            return 'SLOT_TAKEN';
        }

        if (ctx.allowAdminBypass && !isOnGrid) {
            const targetMasterStr = String(candidate.masterId);
            const sameDay = existing.filter(b => b.date === candidate.date);
            const overlapping = sameDay.filter(b => {
                const bStart = alignTimeToScheduleMinutes(b.time, slotOffsets);
                if (bStart < 0) return false;
                const bDur = getBookingDuration(b, services);
                return intervalsOverlap(candStartMins, dur, bStart, bDur);
            });
            if (targetMasterStr === 'any') {
                if (overlapping.length >= numMasters || overlapping.some(b => String(b.masterId) === 'any')) {
                    return 'SLOT_TAKEN';
                }
            } else {
                if (overlapping.some(b => String(b.masterId) === targetMasterStr || String(b.masterId) === 'any')) {
                    return 'SLOT_TAKEN';
                }
            }
            return null;
        }

        const bookedMap = buildBookedMapForDate(existing, candidate.date, rawAvailableTimes, services);
        if (slotIntervalBlocked(bookedMap, rawAvailableTimes, candidate.time, candidate.masterId, numMasters, dur)) {
            return 'SLOT_TAKEN';
        }
        return null;
    }

    global.BookingLogic = {
        STEP_MIN,
        getLocalIsoDate,
        parseTimeToMinutes,
        buildRawAvailableTimesWithMeta,
        buildRawAvailableTimes,
        isSlotInPast,
        buildBookedMapForDate,
        slotIntervalBlocked,
        validateNewBooking,
        serviceDuration,
        getBookingDuration,
        alignTimeToScheduleMinutes,
        resolveScheduleMinuteOffsets,
        normalizePhone,
        normalizeName,
        intervalsOverlap,
        getActiveBookingsForPhone
    };
})(typeof window !== 'undefined' ? window : globalThis);
