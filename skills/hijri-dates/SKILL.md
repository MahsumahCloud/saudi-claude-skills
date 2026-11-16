---
name: hijri-dates
description: Correct handling of Hijri (Umm al-Qura) and Gregorian dates in web and backend apps using Intl.DateTimeFormat and standard libraries - explicit calendar identifiers, time zones (Asia/Riyadh), storage rules, dual-calendar display, Arabic vs Latin digits, Hijri-to-Gregorian conversion without a parser, and the pitfalls that ship wrong dates. Includes a tested zero-dependency JS helper. Use when an app shows or accepts Hijri dates, when a Saudi user asks for «التاريخ الهجري» or «تقويم أم القرى», when dates appear one day off, when `ar-SA` suddenly renders Gregorian, when building contracts, invoices, HR or government-facing screens that need both calendars, or when asked "convert Hijri to Gregorian", "islamic-umalqura", «تحويل التاريخ الهجري إلى ميلادي».
---

# Hijri dates (Umm al-Qura) in apps

> Arabic version: [SKILL.ar.md](SKILL.ar.md). Answer in the language the user writes in.

Most Hijri bugs come from three habits: trusting the locale's default calendar, doing arithmetic in Hijri, and storing formatted strings. This skill replaces them with one model: store instants, convert at the edge, label every date.

## When to use

- Rendering Hijri dates in a UI, PDF, invoice, contract, payslip or notification.
- Accepting a Hijri date from a user (date of birth, ID expiry, contract start) and storing it.
- Debugging "the Hijri date is one day off" or "`ar-SA` shows Gregorian on one machine and Hijri on another".
- Reviewing date code in an app aimed at Saudi or Gulf users.

## When NOT to use

- Determining religious occasions (start of Ramadan, Eid). Those are announced by the competent authorities based on moon sighting and can differ from any computed calendar. Show the announced date, do not compute it.
- Solar Hijri (Iranian / Afghan) calendars: that is the `persian` calendar, a different system.
- Astronomical prayer-time calculations.

## Method

1. **Store instants, not Hijri strings.** Persist UTC timestamps or ISO 8601 (`2026-11-16T09:00:00Z`), or a Gregorian civil date (`2026-11-16`) for date-only fields. Hijri is a presentation of that value.
2. **Always name the calendar.** Use `ar-SA-u-ca-islamic-umalqura` (or `Intl.Locale` with `calendar: 'islamic-umalqura'`). The default calendar of plain `ar-SA` depends on the ICU / CLDR version shipped with the runtime: on Node 22, `new Intl.DateTimeFormat('ar-SA').resolvedOptions().calendar` is `"gregory"`, while older runtimes defaulted to an Islamic calendar.
3. **Always pass `timeZone`.** For Saudi users use `Asia/Riyadh` (UTC+3, no daylight saving time). The same instant can be different Hijri days in UTC and Riyadh. Intl changes the Hijri day at local midnight, not at sunset.
4. **Choose digits deliberately.** `-nu-arab` gives `١٤٤٨`, `-nu-latn` gives `1448`. Both are acceptable in Arabic UIs; pick one per product and stay consistent.
5. **Read numbers with `formatToParts`**, never by splitting a formatted string. Ask for `en-u-ca-islamic-umalqura-nu-latn` to get ASCII digits.
6. **Convert Hijri to Gregorian by search.** Intl formats but does not parse. Estimate the Gregorian day, then step until `formatToParts` matches (see `scripts/hijri.mjs`). Reject days that do not exist (30 in a 29-day month).
7. **Do arithmetic in Gregorian or in instants.** "Add one Hijri month" means: convert, change the Hijri month, convert back, and decide what happens to day 30. Never add 30 days and call it a month.
8. **Label both calendars on documents.** `٦ جمادى الآخرة ١٤٤٨ هـ — ١٦ نوفمبر ٢٠٢٦ م`. `هـ` marks Hijri, `م` marks Gregorian.

### Calendar identifiers (ECMA-402 / CLDR)

| Identifier | What it is | Use for |
|---|---|---|
| `islamic-umalqura` | Umm al-Qura, table-based, used for civil purposes in Saudi Arabia | Saudi-facing apps (default choice) |
| `islamic-civil` | Arithmetic tabular calendar, Friday epoch | Interop with systems that specify it |
| `islamic-tbla` | Arithmetic tabular calendar, Thursday (astronomical) epoch | Interop only |
| `islamic` | Generic; implementation-defined behavior | Avoid; results vary by runtime |
| `islamic-rgsa` | Saudi sighting-based variant in CLDR; support varies | Avoid unless you have tested every target runtime |

## Checklist

- [ ] Every `Intl.DateTimeFormat` for Hijri names `islamic-umalqura` explicitly.
- [ ] Every formatter passes `timeZone` (`Asia/Riyadh` for Saudi users, or the user's zone).
- [ ] Database stores UTC instants or Gregorian civil dates; no Hijri strings in sort keys or indexes.
- [ ] Hijri input is converted to Gregorian on the server with validation (month 1-12, day exists).
- [ ] No "add 30 days" or "add 354 days" logic standing in for Hijri months or years.
- [ ] Documents show both calendars with `هـ` and `م` labels.
- [ ] Digits are consistent across the product (`arab` or `latn`).
- [ ] Tests pin the time zone and include a date near local midnight.
- [ ] Runtime support is checked (`resolvedOptions().calendar === 'islamic-umalqura'`) with a graceful fallback.
- [ ] Religious occasions come from official announcements, not from calendar math.

## Do / Don't

| Do | Don't |
|---|---|
| `new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: 'Asia/Riyadh' })` | `new Intl.DateTimeFormat('ar-SA')` and hope it is Hijri |
| Store `2026-11-16T09:00:00Z` | Store `"٦/٦/١٤٤٨"` |
| `formatToParts` to read year / month / day | `str.split('/')` on localized output |
| Convert, adjust, convert back for month arithmetic | `date + 30 * 86400000` as "one Hijri month" |
| Show the announced Eid date | Compute Eid from the calendar for official notices |
| Test with a fixed `timeZone` | Let CI's UTC clock decide the Hijri day |

## Examples

Format today in Arabic and English:

```js
const d = new Date('2026-11-16T09:00:00Z');

new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'full', timeZone: 'Asia/Riyadh' }).format(d);
// "الاثنين، ٦ جمادى الآخرة ١٤٤٨ هـ"

new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { dateStyle: 'long', timeZone: 'Asia/Riyadh' }).format(d);
// "Jumada II 6, 1448 AH"
```

The midnight bug:

```js
const t = new Date('2026-11-15T22:30:00Z'); // 01:30 on 16 Nov in Riyadh
toHijriParts(t, { timeZone: 'UTC' });         // { year: 1448, month: 6, day: 5 }
toHijriParts(t, { timeZone: 'Asia/Riyadh' }); // { year: 1448, month: 6, day: 6 }
```

Hijri input from a form:

```js
import { hijriToGregorian } from './hijri.mjs';

const { iso } = hijriToGregorian(1448, 6, 6); // "2026-11-16"
db.save({ contractStart: iso });                // store Gregorian civil date
// hijriToGregorian(y, m, 30) throws RangeError when month m of year y has 29 days
```

React component with both calendars:

```jsx
export function DualDate({ value }) {
  const d = new Date(value);
  const opts = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' };
  const h = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', opts).format(d);
  const g = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', opts).format(d);
  return <time dateTime={d.toISOString()}>{h} — {g} م</time>;
}
```

Backend notes:

- **Java**: `java.time.chrono.HijrahDate` with the `Hijrah-umalqura` variant of `HijrahChronology` (see Oracle docs below). Same rules: store `Instant` / `LocalDate`, convert at the edge.
- **Python**: the standard library has no Hijri calendar. Convert in the client with Intl, or choose a maintained library and pin it with tests against known dates.
- **Databases**: keep `timestamptz` / `DATE` columns in Gregorian; never index Hijri strings.

## Scripts

`scripts/hijri.mjs` (Node 18+ / modern browsers, zero dependencies):

- `supportsUmalqura()`: runtime check.
- `toHijriParts(date, { timeZone })`: `{ year, month, day }` numbers.
- `formatHijri(date, { locale, digits, timeZone, dateStyle })`.
- `formatDual(date, { digits, timeZone })`: `"٦ جمادى الآخرة ١٤٤٨ هـ — ١٦ نوفمبر ٢٠٢٦ م"`.
- `hijriToGregorian(y, m, d)`: `{ year, month, day, iso }`; throws `RangeError` for invalid or non-existent days, and for years outside 1300-1600 AH, the range the ICU data used by Node and major browsers is generally expected to cover; outside it, results may be approximations.
- `gregorianToHijri(y, m, d)`, `hijriMonthLength(y, m)`.

Run the tests from the repository root: `node --test`.

Results depend on the ICU data in the runtime. Test on every runtime you ship to (Node version, Safari, Android WebView); older engines may lack `islamic-umalqura` or format differently.

## References

- ECMA-402, Intl.DateTimeFormat and calendar handling: https://tc39.es/ecma402/
- MDN, `Intl.Locale.prototype.getCalendars()` and supported calendar types: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCalendars
- MDN, `Intl.DateTimeFormat.prototype.formatToParts()`: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts
- Unicode CLDR / BCP 47 calendar identifiers (`ca` key): https://github.com/unicode-org/cldr/blob/main/common/bcp47/calendar.xml
- Oracle, `HijrahChronology` (Java 21): https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/chrono/HijrahChronology.html
- IANA time zone database (`Asia/Riyadh`): https://www.iana.org/time-zones

Statements about official calendar use are for guidance; verify with the official source for anything with legal or religious effect.
