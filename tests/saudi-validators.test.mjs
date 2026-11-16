import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  toAsciiDigits, normalizeDigits, validateVatNumber, isVatGroupNumber,
  ibanCheckDigits, validateSaudiIban, formatIban, normalizeSaudiMobile, looksLikeUnifiedNumber,
} from '../skills/saudi-validators/scripts/validators.mjs';

const SAMA_EXAMPLE = 'SA3915000999103143430001'; // SAMA rulebook, printed IBAN formats

test('digit conversion: Arabic-Indic and Persian', () => {
  assert.equal(toAsciiDigits('٠١٢٣٤٥٦٧٨٩'), '0123456789');
  assert.equal(toAsciiDigits('۰۱۲۳۴۵۶۷۸۹'), '0123456789');
  assert.equal(normalizeDigits(' ٠٥٥-١٢٣ ٤٥٦٧ '), '0551234567');
});

test('VAT: valid shapes', () => {
  const r = validateVatNumber('300000000000003');
  assert.deepEqual(r, { valid: true, normalized: '300000000000003', reason: 'ok' });
  assert.equal(validateVatNumber('٣٠٠٠٠٠٠٠٠٠٠٠٠٠٣').valid, true);
  assert.equal(validateVatNumber('300 000 000 000 003').normalized, '300000000000003');
});

test('VAT: invalid shapes', () => {
  assert.equal(validateVatNumber('').reason, 'empty');
  assert.equal(validateVatNumber(null).reason, 'empty');
  assert.equal(validateVatNumber('30000000000003').reason, 'length');
  assert.equal(validateVatNumber('3000000000000033').reason, 'length');
  assert.equal(validateVatNumber('100000000000003').reason, 'must_start_and_end_with_3');
  assert.equal(validateVatNumber('300000000000001').reason, 'must_start_and_end_with_3');
  assert.equal(validateVatNumber('30000000000000A').reason, 'non_digit');
  assert.equal(validateVatNumber('30000000000000A').normalized, null);
});

test('VAT group: 11th digit is 1', () => {
  assert.equal(isVatGroupNumber('300000000010003'), true);
  assert.equal(isVatGroupNumber('300000000000003'), false);
  assert.equal(isVatGroupNumber('bad'), false);
});

test('IBAN: SAMA example passes', () => {
  assert.deepEqual(validateSaudiIban(SAMA_EXAMPLE), { valid: true, normalized: SAMA_EXAMPLE, reason: 'ok' });
  assert.equal(validateSaudiIban('SA39 1500 0999 1031 4343 0001').valid, true);
  assert.equal(validateSaudiIban('sa39-1500-0999-1031-4343-0001').valid, true);
});

test('IBAN: check digit helper reproduces SAMA example', () => {
  assert.equal(ibanCheckDigits('SA', SAMA_EXAMPLE.slice(4)), '39');
});

test('IBAN: rejects bad input', () => {
  assert.equal(validateSaudiIban('SA3815000999103143430001').reason, 'checksum');
  assert.equal(validateSaudiIban('SA391500099910314343000').reason, 'length');
  assert.equal(validateSaudiIban('AE070331234567890123456').reason, 'not_saudi');
  assert.equal(validateSaudiIban('SA39_1500').reason, 'invalid_characters');
  assert.equal(validateSaudiIban('').reason, 'empty');
  // single transposed digit is caught by mod-97
  assert.equal(validateSaudiIban('SA3915000999103143430010').reason, 'checksum');
});

test('IBAN: alphanumeric BBAN is handled', () => {
  const bban = '80000000608010167519';
  const iban = `SA${ibanCheckDigits('SA', bban)}${bban}`;
  assert.equal(iban.length, 24);
  assert.equal(validateSaudiIban(iban).valid, true);
  const alpha = '1000000000000000ABCD';
  const iban2 = `SA${ibanCheckDigits('SA', alpha)}${alpha}`;
  assert.equal(validateSaudiIban(iban2).valid, true);
});

test('IBAN: print format groups of four', () => {
  assert.equal(formatIban(SAMA_EXAMPLE), 'SA39 1500 0999 1031 4343 0001');
});

test('mobile: accepted inputs normalize to E.164', () => {
  const inputs = [
    '0551234567', '551234567', '966551234567', '+966551234567', '00966551234567',
    '+966 55 123 4567', '(055) 123-4567', '٠٥٥١٢٣٤٥٦٧', '۰۵۵۱۲۳۴۵۶۷', '+٩٦٦٥٥١٢٣٤٥٦٧',
  ];
  for (const i of inputs) {
    assert.deepEqual(normalizeSaudiMobile(i), { valid: true, normalized: '+966551234567', reason: 'ok' }, i);
  }
});

test('mobile: rejected inputs', () => {
  assert.equal(normalizeSaudiMobile('0113456789').reason, 'not_mobile'); // CST fixed-line example
  assert.equal(normalizeSaudiMobile('05512345').reason, 'length');
  assert.equal(normalizeSaudiMobile('05512345678').reason, 'length');
  assert.equal(normalizeSaudiMobile('9660551234567').reason, 'extra_trunk_zero');
  assert.equal(normalizeSaudiMobile('05x1234567').reason, 'non_digit');
  assert.equal(normalizeSaudiMobile('').reason, 'empty');
});

test('unified number: soft check only', () => {
  assert.equal(looksLikeUnifiedNumber('7001234567').valid, true);
  assert.equal(looksLikeUnifiedNumber('7001234567').reason, 'ok_soft_check');
  assert.equal(looksLikeUnifiedNumber('١٠١٠١٢٣٤٥٦').reason, 'does_not_start_with_7');
  assert.equal(looksLikeUnifiedNumber('70A').reason, 'non_digit');
  assert.equal(looksLikeUnifiedNumber('').reason, 'empty');
});
