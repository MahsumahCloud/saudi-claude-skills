// Saudi identifier format checks: reference implementation (zero dependencies).
// These are FORMAT checks only. They never prove that a number is registered,
// active or belongs to a given person or company. Verify with the issuing authority.
//
// Every validator returns { valid, normalized, reason }.
//   valid       boolean
//   normalized  canonical string when valid, otherwise null
//   reason      short machine-friendly code ("ok" when valid)

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩'; // U+0660..U+0669
const PERSIAN = '۰۱۲۳۴۵۶۷۸۹'; // U+06F0..U+06F9

/** Convert Arabic-Indic and Eastern Arabic (Persian) digits to ASCII 0-9. Other characters are kept. */
export function toAsciiDigits(input) {
  let out = '';
  for (const ch of String(input)) {
    let i = ARABIC_INDIC.indexOf(ch);
    if (i === -1) i = PERSIAN.indexOf(ch);
    out += i === -1 ? ch : String(i);
  }
  return out;
}

/** ASCII digits, with spaces, dashes, dots, slashes, parentheses and bidi marks removed. */
export function normalizeDigits(input) {
  return toAsciiDigits(input).replace(/[\s\-.()\/‎‏؜]/g, '');
}

const result = (valid, normalized, reason) => ({ valid, normalized: valid ? normalized : null, reason });

/**
 * VAT registration number: 15 digits, starting and ending with 3.
 * Source: ZATCA E-Invoicing Detailed Technical Guideline (CSR "Organization Identifier").
 * No public checksum exists, so none is applied. For guidance, verify with the official source.
 */
export function validateVatNumber(input) {
  if (input === null || input === undefined) return result(false, null, 'empty');
  const v = normalizeDigits(input);
  if (v === '') return result(false, null, 'empty');
  if (!/^\d+$/.test(v)) return result(false, null, 'non_digit');
  if (v.length !== 15) return result(false, null, 'length');
  if (v[0] !== '3' || v[14] !== '3') return result(false, null, 'must_start_and_end_with_3');
  return result(true, v, 'ok');
}

/** True when the 11th digit of a valid VAT number is 1 (VAT group, per the same ZATCA table). */
export function isVatGroupNumber(input) {
  const r = validateVatNumber(input);
  return r.valid && r.normalized[10] === '1';
}

function mod97(numericString) {
  let rem = 0;
  for (const ch of numericString) rem = (rem * 10 + (ch.charCodeAt(0) - 48)) % 97;
  return rem;
}

function ibanToNumeric(rearranged) {
  let s = '';
  for (const ch of rearranged) {
    s += /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch; // A=10 .. Z=35
  }
  return s;
}

/** Compute the two ISO 13616 check digits for a country code and BBAN. */
export function ibanCheckDigits(country, bban) {
  const rearranged = `${bban}${country}00`.toUpperCase();
  const check = 98 - mod97(ibanToNumeric(rearranged));
  return String(check).padStart(2, '0');
}

/**
 * Saudi IBAN: "SA" + 22 characters = 24, check digits per ISO 7064 MOD 97-10.
 * The internal bank code / account split is deliberately not enforced here.
 */
export function validateSaudiIban(input) {
  if (input === null || input === undefined) return result(false, null, 'empty');
  const v = toAsciiDigits(input).replace(/[\s\-‎‏؜]/g, '').toUpperCase();
  if (v === '') return result(false, null, 'empty');
  if (!/^[A-Z0-9]+$/.test(v)) return result(false, null, 'invalid_characters');
  if (!v.startsWith('SA')) return result(false, null, 'not_saudi');
  if (v.length !== 24) return result(false, null, 'length');
  if (!/^\d{2}$/.test(v.slice(2, 4))) return result(false, null, 'check_digits_not_numeric');
  const numeric = ibanToNumeric(v.slice(4) + v.slice(0, 4));
  if (mod97(numeric) !== 1) return result(false, null, 'checksum');
  return result(true, v, 'ok');
}

/** Print form: groups of four separated by spaces (SAMA printed IBAN format). */
export function formatIban(input) {
  const v = toAsciiDigits(input).replace(/[\s\-]/g, '').toUpperCase();
  return v.replace(/(.{4})(?=.)/g, '$1 ');
}

/**
 * Saudi mobile number to E.164 (+9665XXXXXXXX).
 * Accepts 05XXXXXXXX, 5XXXXXXXX, 9665XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX,
 * with separators and Arabic-Indic / Persian digits.
 * Operator prefixes are not checked: allocations change; see the CST numbering plan.
 */
export function normalizeSaudiMobile(input) {
  if (input === null || input === undefined) return result(false, null, 'empty');
  let v = normalizeDigits(input);
  if (v === '') return result(false, null, 'empty');
  if (v.startsWith('+')) v = v.slice(1);
  else if (v.startsWith('00')) v = v.slice(2);
  if (!/^\d+$/.test(v)) return result(false, null, 'non_digit');
  let nsn;
  if (v.startsWith('966')) nsn = v.slice(3);
  else if (v.startsWith('0')) nsn = v.slice(1);
  else nsn = v;
  if (nsn.startsWith('0')) return result(false, null, 'extra_trunk_zero');
  if (nsn.length !== 9) return result(false, null, 'length');
  if (nsn[0] !== '5') return result(false, null, 'not_mobile');
  return result(true, `+966${nsn}`, 'ok');
}

/**
 * SOFT check only: unified national number / CR number under the Commercial Register Law
 * effective 3 April 2025 starts with 7 (Saudi Press Agency). Length is NOT validated because
 * no official length statement was verified. Confirm with Ministry of Commerce e-services.
 */
export function looksLikeUnifiedNumber(input) {
  if (input === null || input === undefined) return result(false, null, 'empty');
  const v = normalizeDigits(input);
  if (v === '') return result(false, null, 'empty');
  if (!/^\d+$/.test(v)) return result(false, null, 'non_digit');
  if (v[0] !== '7') return result(false, null, 'does_not_start_with_7');
  return result(true, v, 'ok_soft_check');
}
