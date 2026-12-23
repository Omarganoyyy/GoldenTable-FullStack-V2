import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

// ==========================================
// CONFIGURATION
// ==========================================

export const ZONE = 'Africa/Cairo';
export const SLOT_MINUTES = 30;
export const DURATION_MINUTES = 90;
export const LEAD_MINUTES = 15;


// ==========================================
// 1. TIME HELPERS
// ==========================================

// Convert 12-hour or 24-hour time into HH:mm
export const to24h = (time) => {
    if (time === undefined || time === null) return null;

    const raw = String(time).trim();

    if (/^([01]\d|2[0-3]):([0-5]\d)$/.test(raw)) {
        return raw;
    }

    const match = raw.match(/^(\d{1,2}):([0-5]\d)\s*(AM|PM)$/i);

    if (!match) return null;

    let hours = Number(match[1]) % 12;

    if (match[3].toUpperCase() === 'PM') {
        hours += 12;
    }

    return `${String(hours).padStart(2, '0')}:${match[2]}`;
};


// Convert HH:mm into minutes
export const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);

    return hours * 60 + minutes;
};


// Convert minutes into HH:mm (supports overnight)
export const toHHMM = (minutes) => {
    const normalized = ((minutes % 1440) + 1440) % 1440;

    const hours = Math.floor(normalized / 60);
    const mins = normalized % 60;

    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};


// Add minutes to a time
export const addMinutes = (time, minutes) => {
    return toHHMM(toMinutes(time) + minutes);
};


// Calculate reservation ending time
export const endTimeOf = (startTime) => {
    return addMinutes(startTime, DURATION_MINUTES);
};


// Generate occupied cells using their actual calendar dates
export const buildCells = (startTime, date) => {
    const start = dayjs.tz(date, ZONE)
        .startOf('day')
        .add(toMinutes(startTime), 'minute');

    return Array.from(
        { length: DURATION_MINUTES / SLOT_MINUTES },
        (_, index) => start
            .add(index * SLOT_MINUTES, 'minute')
            .format('YYYY-MM-DDTHH:mm')
    );
};


// ==========================================
// 2. DATE HELPERS
// ==========================================

// Get today's date in Cairo
export const todayCairo = (now = Date.now()) => {
    return dayjs(now).tz(ZONE).format('YYYY-MM-DD');
};


// Get current time in Cairo as minutes
export const nowMinutesCairo = (now = Date.now()) => {
    const time = dayjs(now).tz(ZONE);

    return time.hour() * 60 + time.minute();
};


// Convert YYYY-MM-DD into a UTC date for MongoDB
export const toDate = (dateKey) => {
    const [year, month, day] = dateKey.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1, day));
};


// Convert MongoDB date into YYYY-MM-DD
export const toDateKey = (date) => {
    return dayjs(date).utc().format('YYYY-MM-DD');
};


// ==========================================
// 3. RESTAURANT TIME SLOTS
// ==========================================

// Generate all valid reservation starting times
export const buildAllSlots = ({ openingTime, closingTime }) => {
    const openTime = to24h(openingTime);
    const closeTime = to24h(closingTime);

    if (!openTime || !closeTime) return [];

    const open = toMinutes(openTime);
    let close = toMinutes(closeTime);

    // Handle midnight and overnight closing
    if (close <= open) {
        close += 1440;
    }

    // Reservation must finish before closing
    const lastStart = close - DURATION_MINUTES;

    if (lastStart < open) return [];

    const slots = [];

    for (
        let minutes = open;
        minutes <= lastStart;
        minutes += SLOT_MINUTES
    ) {
        const value = toHHMM(minutes);

        slots.push({
            value,
            minutes
        });
    }

    return slots;
};


// Generate valid starting times for a specific date
export const buildSlots = ({
    openingTime,
    closingTime,
    date,
    now = Date.now()
}) => {
    const slots = buildAllSlots({ openingTime, closingTime });

    // Current time and minimum lead time in Cairo
    const minimumTime = dayjs(now)
        .tz(ZONE)
        .add(LEAD_MINUTES, 'minute');

    // Restaurant service date in Cairo
    const serviceDate = dayjs.tz(date, ZONE).startOf('day');

    return slots
        .map((slot) => {
            const slotDate = serviceDate.add(slot.minutes, 'minute');

            return {
                value: slot.value,
                date: slotDate.format('YYYY-MM-DD'),
                label: slotDate.format('hh:mm A')
            };
        })
        .filter((slot) => {
            const slotDateTime = dayjs.tz(
                slot.date,
                ZONE
            ).startOf('day').add(toMinutes(slot.value), 'minute');

            return !slotDateTime.isBefore(minimumTime);
        });
};


// Validate a starting time against restaurant opening hours
export const isValidSlot = ({
    startTime,
    openingTime,
    closingTime
}) => {
    const time = to24h(startTime);

    if (!time) return false;

    return buildAllSlots({
        openingTime,
        closingTime
    }).some((slot) => slot.value === time);
};


// Check whether a reservation starting time is in the past
export const isPastSlot = (date, startTime, now = Date.now()) => {
    const time = to24h(startTime);

    if (!time) return true;

    const slotDateTime = dayjs.tz(date, ZONE)
        .startOf('day')
        .add(toMinutes(time), 'minute');

    return slotDateTime.isBefore(dayjs(now));
};
