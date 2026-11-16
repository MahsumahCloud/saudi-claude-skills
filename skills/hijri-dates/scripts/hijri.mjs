// Hijri (Umm al-Qura) helpers built only on Intl (ECMA-402). Zero dependencies.
//
// Model:
//   - An instant (Date) has a local civil day in a time zone. Hijri and Gregorian civil days
//     both change at local midnight in Intl, so a Gregorian civil date maps to exactly one
//     Hijri civil date. Time zone only matters when turning an instant into a local day.
//   - Store instants as UTC / ISO 8601. Render Hijri at display time.

export const CALENDAR = 'islamic-umalqura';
export const DEFAULT_TIME_ZONE = 'Asia/Riyadh';

// ICU ships Umm al-Qura tables for this range and approximates outside it.
export const MIN_SUPPORTED_YEAR = 1300;
export const MAX_SUPPORTED_YEAR = 1600;

const DAY_MS = 86_400_000;
const partsCache = new Map();

function numericFormatter(timeZone) {
  const key = timeZone;
  if (!partsCache.has(key)) {
    partsCache.set(key, new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
    }));
  }
  return partsCache.get(key);
}

/** True when this runtime's Intl really supports the Umm al-Qura calendar. */
export function supportsUmalqura() {
  try {
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura').resolvedOptions().calendar === CALENDAR;
  } catch {
    return false;
  }
}

function pick(parts, type) {
  const p = parts.find((x) => x.type === type);
  return p ? Number(p.value) : NaN;
}

/** Hijri {year, month, day} (numbers) of the local day of `date` in `timeZone`. */
export function toHijriParts(date, { timeZone = DEFAULT_TIME_ZONE } = {}) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) throw new RangeError('Invalid date');
  const parts = numericFormatter(timeZone).formatToParts(d);
  return { year: pick(parts, 'year'), month: pick(parts, 'month'), day: pick(parts, 'day') };
}

/**
 * Format the Hijri date of `date`.
 * @param {object} o
 * @param {string} [o.locale='ar-SA']
 * @param {'arab'|'latn'} [o.digits] numbering system; omit to use the locale default
 * @param {string} [o.timeZone='Asia/Riyadh']
 * @param {'full'|'long'|'medium'|'short'} [o.dateStyle='long']
 */
export function formatHijri(date, { locale = 'ar-SA', digits, timeZone = DEFAULT_TIME_ZONE, dateStyle = 'long' } = {}) {
  const loc = new Intl.Locale(locale, { calendar: CALENDAR, ...(digits ? { numberingSystem: digits } : {}) });
  return new Intl.DateTimeFormat(loc.toString(), { dateStyle, timeZone }).format(date);
}

/**
 * Hijri and Gregorian side by side, each labelled: "<day month year> هـ — <day month year> م".
 * Arabic output only; for other languages call formatHijri + Intl.DateTimeFormat yourself.
 */
export function formatDual(date, { digits, timeZone = DEFAULT_TIME_ZONE } = {}) {
  const ns = digits ? { numberingSystem: digits } : {};
  const opts = { timeZone, day: 'numeric', month: 'long', year: 'numeric' };
  const hijriLoc = new Intl.Locale('ar-SA', { calendar: CALENDAR, ...ns }).toString();
  const gregLoc = new Intl.Locale('ar-SA', { calendar: 'gregory', ...ns }).toString();
  // Umm al-Qura output in Arabic already ends with the era "هـ".
  const hijri = new Intl.DateTimeFormat(hijriLoc, opts).format(date);
  const greg = new Intl.DateTimeFormat(gregLoc, opts).format(date);
  return `${hijri} — ${greg} م`;
}

function utcNoon(y, m, d) {
  return new Date(Date.UTC(y, m - 1, d, 12));
}

function hijriOfCivilDay(ms) {
  return toHijriParts(new Date(ms), { timeZone: 'UTC' });
}

function compare(a, b) {
  return (a.year - b.year) || (a.month - b.month) || (a.day - b.day);
}

/**
 * Convert a Hijri (Umm al-Qura) civil date to the Gregorian civil date.
 * Intl cannot parse Hijri, so this estimates and then searches day by day.
 * @returns {{year:number, month:number, day:number, iso:string}}
 * @throws {RangeError} for out-of-range years or a day that does not exist (e.g. 30 in a 29-day month)
 */
export function hijriToGregorian(year, month, day) {
  for (const [name, v] of [['year', year], ['month', month], ['day', day]]) {
    if (!Number.isInteger(v)) throw new RangeError(`${name} must be an integer`);
  }
  if (year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    throw new RangeError(`year must be ${MIN_SUPPORTED_YEAR}..${MAX_SUPPORTED_YEAR}`);
  }
  if (month < 1 || month > 12) throw new RangeError('month must be 1..12');
  if (day < 1 || day > 30) throw new RangeError('day must be 1..30');

  const target = { year, month, day };
  // Mean lunar month 29.530589 days; 1 Muharram 1 AH is close to 622-07-19 (proleptic Gregorian).
  const epoch = Date.UTC(622, 6, 19, 12);
  const monthsElapsed = (year - 1) * 12 + (month - 1);
  let ms = epoch + Math.round(monthsElapsed * 29.530589 + (day - 1)) * DAY_MS;

  // Walk toward the target; the estimate is within a few days.
  let c = compare(hijriOfCivilDay(ms), target);
  const step = c < 0 ? DAY_MS : -DAY_MS;
  for (let i = 0; i < 60; i++) {
    if (c === 0) {
      const g = new Date(ms);
      const y = g.getUTCFullYear(), m = g.getUTCMonth() + 1, d = g.getUTCDate();
      const iso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      return { year: y, month: m, day: d, iso };
    }
    const nextMs = ms + step;
    const nextC = compare(hijriOfCivilDay(nextMs), target);
    // Stepped over the target without hitting it: that day does not exist.
    if (nextC !== 0 && Math.sign(nextC) !== Math.sign(c)) {
      throw new RangeError(`Hijri date ${year}-${month}-${day} does not exist in Umm al-Qura`);
    }
    ms = nextMs;
    c = nextC;
  }
  throw new RangeError(`Could not convert Hijri date ${year}-${month}-${day}`);
}

/** Number of days (29 or 30) in a Hijri month, read from the calendar data. */
export function hijriMonthLength(year, month) {
  try {
    hijriToGregorian(year, month, 30);
    return 30;
  } catch (e) {
    if (e instanceof RangeError && /does not exist/.test(e.message)) return 29;
    throw e;
  }
}

/** Convenience: Gregorian civil date (y, m, d) to Hijri parts. */
export function gregorianToHijri(year, month, day) {
  return hijriOfCivilDay(utcNoon(year, month, day).getTime());
}
