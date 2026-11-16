import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  supportsUmalqura, toHijriParts, formatHijri, formatDual,
  hijriToGregorian, gregorianToHijri, hijriMonthLength,
} from '../skills/hijri-dates/scripts/hijri.mjs';

const skip = supportsUmalqura() ? false : 'Intl in this runtime lacks islamic-umalqura';

// Anchors read from Intl (ICU) output on Node 22 and cross-checked with
// widely published Saudi dates (1 Ramadan 1446 = 2025-03-01, 1 Shawwal 1445 = 2024-04-10).
const ANCHORS = [
  ['2026-11-16', { year: 1448, month: 6, day: 6 }],
  ['2024-07-07', { year: 1446, month: 1, day: 1 }],
  ['2024-04-10', { year: 1445, month: 10, day: 1 }],
  ['2025-03-01', { year: 1446, month: 9, day: 1 }],
];

test('explicit calendar resolves to islamic-umalqura', { skip }, () => {
  const resolved = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura').resolvedOptions();
  assert.equal(resolved.calendar, 'islamic-umalqura');
  // The default calendar for plain "ar-SA" depends on the ICU/CLDR version, so it is not asserted.
});

test('toHijriParts on anchors (Asia/Riyadh)', { skip }, () => {
  for (const [iso, hijri] of ANCHORS) {
    assert.deepEqual(toHijriParts(new Date(`${iso}T12:00:00+03:00`)), hijri, iso);
  }
});

test('local day depends on time zone: 22:30 UTC is already the next day in Riyadh', { skip }, () => {
  const instant = new Date('2026-11-15T22:30:00Z'); // 01:30 on 16 Nov in Riyadh
  assert.deepEqual(toHijriParts(instant, { timeZone: 'Asia/Riyadh' }), { year: 1448, month: 6, day: 6 });
  assert.deepEqual(toHijriParts(instant, { timeZone: 'UTC' }), { year: 1448, month: 6, day: 5 });
});

test('hijriToGregorian on anchors', { skip }, () => {
  for (const [iso, h] of ANCHORS) {
    assert.equal(hijriToGregorian(h.year, h.month, h.day).iso, iso);
  }
});

test('round trip over ~3 years of days', { skip }, () => {
  const start = Date.UTC(2024, 0, 1, 12);
  for (let i = 0; i < 1100; i += 1) {
    const g = new Date(start + i * 86_400_000);
    const h = gregorianToHijri(g.getUTCFullYear(), g.getUTCMonth() + 1, g.getUTCDate());
    assert.equal(hijriToGregorian(h.year, h.month, h.day).iso, g.toISOString().slice(0, 10));
  }
});

test('day 30 of a 29-day month throws RangeError', { skip }, () => {
  let found = null;
  for (let m = 1; m <= 12 && !found; m += 1) if (hijriMonthLength(1447, m) === 29) found = m;
  assert.ok(found, 'expected at least one 29-day month in 1447');
  assert.throws(() => hijriToGregorian(1447, found, 30), RangeError);
});

test('month lengths are 29 or 30 and a year has 354 or 355 days', { skip }, () => {
  let total = 0;
  for (let m = 1; m <= 12; m += 1) {
    const n = hijriMonthLength(1446, m);
    assert.ok(n === 29 || n === 30);
    total += n;
  }
  assert.ok(total === 354 || total === 355, String(total));
});

test('argument validation', () => {
  assert.throws(() => hijriToGregorian(1448, 13, 1), RangeError);
  assert.throws(() => hijriToGregorian(1448, 1, 31), RangeError);
  assert.throws(() => hijriToGregorian(1200, 1, 1), RangeError);
  assert.throws(() => hijriToGregorian(1448.5, 1, 1), RangeError);
  assert.throws(() => toHijriParts(new Date('nope')), RangeError);
});

test('formatHijri: Arabic and English, digit systems', { skip }, () => {
  const d = new Date(Date.UTC(2026, 10, 16));
  assert.equal(formatHijri(d, { dateStyle: 'full' }), 'الاثنين، ٦ جمادى الآخرة ١٤٤٨ هـ');
  assert.equal(formatHijri(d, { locale: 'en', digits: 'latn' }), 'Jumada II 6, 1448 AH');
  assert.match(formatHijri(d, { digits: 'latn' }), /6 جمادى الآخرة 1448 هـ/);
});

test('formatDual labels both calendars', { skip }, () => {
  const d = new Date(Date.UTC(2026, 10, 16, 9));
  assert.equal(formatDual(d), '٦ جمادى الآخرة ١٤٤٨ هـ — ١٦ نوفمبر ٢٠٢٦ م');
  assert.equal(formatDual(d, { digits: 'latn' }), '6 جمادى الآخرة 1448 هـ — 16 نوفمبر 2026 م');
});
