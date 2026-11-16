import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  encodeField, encodeTLV, encodePhase1, decodeTLV, MAX_QR_BASE64_LENGTH,
} from '../skills/zatca-einvoicing-guide/scripts/qr_tlv.mjs';

// Worked example published in ZATCA's E-Invoicing Detailed Technical Guideline, section 6.4
// ("Manual decoding a TLV QR Code"). Sample values from the guideline, not a real taxpayer.
const ZATCA_SAMPLE_QR =
  'ARVCb2JzIEJhc2VtZW50IFJlY29yZHMCDzEwMDAyNTkwNjcwMDAwMwMUMjAyMi0wNC0yNVQxNTozMDowMFoECjIxMDAxMDAuOTkFCTMxNTAxNS4xNQ==';
const ZATCA_SAMPLE = {
  sellerName: 'Bobs Basement Records',
  vatNumber: '100025906700003',
  timestamp: '2022-04-25T15:30:00Z',
  invoiceTotal: '2100100.99',
  vatTotal: '315015.15',
};

test('encodes the ZATCA guideline sample byte-for-byte', () => {
  assert.equal(encodePhase1(ZATCA_SAMPLE), ZATCA_SAMPLE_QR);
});

test('decodes the ZATCA guideline sample', () => {
  const fields = decodeTLV(ZATCA_SAMPLE_QR);
  assert.deepEqual(fields.map((f) => f.tag), [1, 2, 3, 4, 5]);
  assert.deepEqual(fields.map((f) => f.length), [21, 15, 20, 10, 9]);
  assert.deepEqual(fields.map((f) => f.text), Object.values(ZATCA_SAMPLE));
});

test('length counts UTF-8 bytes, not characters (Arabic seller name)', () => {
  const name = 'شركة الاختبار'; // 13 characters
  const field = encodeField(1, name);
  const byteLen = new TextEncoder().encode(name).length;
  assert.equal(field[0], 1);
  assert.equal(field[1], byteLen);
  assert.ok(byteLen > name.length);
  const [decoded] = decodeTLV(encodeTLV([[1, name]]));
  assert.equal(decoded.text, name);
});

test('length byte is binary, not ASCII digits (common mistake in the guideline)', () => {
  const field = encodeField(2, '123456789012345678901'); // 21 bytes
  assert.equal(field[1], 0x15); // 21 decimal = 0x15, not "21" as 0x32 0x31
});

test('rejects values longer than 255 bytes and bad tags', () => {
  assert.throws(() => encodeField(1, 'x'.repeat(256)), RangeError);
  assert.throws(() => encodeField(0, 'x'), RangeError);
  assert.throws(() => encodeField(256, 'x'), RangeError);
});

test('raw bytes round-trip and non-UTF-8 values decode with text = null', () => {
  const raw = new Uint8Array([0xff, 0xfe, 0x00, 0x80]);
  const [f] = decodeTLV(encodeTLV([[8, raw]]));
  assert.equal(f.tag, 8);
  assert.deepEqual([...f.bytes], [...raw]);
  assert.equal(f.text, null);
});

test('detects truncated payloads', () => {
  const bad = Buffer.from([1, 10, 65, 66]).toString('base64');
  assert.throws(() => decodeTLV(bad), RangeError);
});

test('phase 1 payload for a typical invoice stays under the 700-character limit', () => {
  const qr = encodePhase1({
    sellerName: 'مؤسسة المثال التجارية',
    vatNumber: '300000000000003',
    timestamp: '2026-11-16T09:30:00Z',
    invoiceTotal: '115.00',
    vatTotal: '15.00',
  });
  assert.ok(qr.length < MAX_QR_BASE64_LENGTH);
});

test('encodePhase1 requires all five fields', () => {
  assert.throws(() => encodePhase1({ ...ZATCA_SAMPLE, vatTotal: '' }), TypeError);
});
