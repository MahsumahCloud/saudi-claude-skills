// ZATCA QR code TLV encoder / decoder (teaching reference, zero dependencies).
//
// Format, as described in ZATCA's "E-Invoicing Detailed Technical Guideline", section 6:
//   - each field is Tag (1 byte) + Length (1 byte) + Value (UTF-8 bytes)
//   - fields are concatenated with no separators or padding
//   - the whole byte string is Base64-encoded
// Source: https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-invoicing-Detailed-Technical-Guideline.pdf
// For guidance only. Verify with the official source before production use.

/** Phase 1 (generation) QR fields, tags 1-5. */
export const PHASE1_TAGS = Object.freeze({
  sellerName: 1,
  vatNumber: 2,
  timestamp: 3,
  invoiceTotal: 4,
  vatTotal: 5,
});

/** Maximum Base64 length stated in the guideline ("up to 700 characters"). */
export const MAX_QR_BASE64_LENGTH = 700;

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

/**
 * Encode one TLV field.
 * @param {number} tag 1..255
 * @param {string|Uint8Array} value text (encoded as UTF-8) or raw bytes
 * @returns {Uint8Array}
 */
export function encodeField(tag, value) {
  if (!Number.isInteger(tag) || tag < 1 || tag > 255) {
    throw new RangeError(`tag must be an integer 1..255, got ${tag}`);
  }
  const bytes = typeof value === 'string' ? encoder.encode(value) : value;
  if (!(bytes instanceof Uint8Array)) throw new TypeError('value must be a string or Uint8Array');
  if (bytes.length > 255) {
    // Length is stored in a single byte, so a value cannot exceed 255 bytes.
    throw new RangeError(`tag ${tag}: value is ${bytes.length} bytes; a 1-byte length allows at most 255`);
  }
  const out = new Uint8Array(2 + bytes.length);
  out[0] = tag;
  out[1] = bytes.length;
  out.set(bytes, 2);
  return out;
}

/**
 * Encode an ordered list of [tag, value] pairs to the Base64 QR payload.
 * @param {Array<[number, string|Uint8Array]>} fields
 * @returns {string}
 */
export function encodeTLV(fields) {
  const parts = fields.map(([tag, value]) => encodeField(tag, value));
  const total = parts.reduce((n, p) => n + p.length, 0);
  const buf = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    buf.set(p, offset);
    offset += p.length;
  }
  return Buffer.from(buf).toString('base64');
}

/**
 * Build a Phase 1 QR payload (tags 1-5).
 * Amounts are passed as strings so you control the decimal formatting.
 * This function does not validate the VAT number: ZATCA's own worked example
 * uses a sample number, so validation belongs in your business layer.
 */
export function encodePhase1({ sellerName, vatNumber, timestamp, invoiceTotal, vatTotal }) {
  for (const [k, v] of Object.entries({ sellerName, vatNumber, timestamp, invoiceTotal, vatTotal })) {
    if (typeof v !== 'string' || v.length === 0) throw new TypeError(`${k} must be a non-empty string`);
  }
  return encodeTLV([
    [PHASE1_TAGS.sellerName, sellerName],
    [PHASE1_TAGS.vatNumber, vatNumber],
    [PHASE1_TAGS.timestamp, timestamp],
    [PHASE1_TAGS.invoiceTotal, invoiceTotal],
    [PHASE1_TAGS.vatTotal, vatTotal],
  ]);
}

/**
 * Decode a Base64 TLV payload into [{tag, length, bytes, text}] in order.
 * `text` is the UTF-8 decoding, or null when the bytes are not valid UTF-8
 * (Phase 2 tags 8 and 9 carry binary key/signature data).
 */
export function decodeTLV(base64) {
  const buf = Uint8Array.from(Buffer.from(base64, 'base64'));
  const fields = [];
  let i = 0;
  while (i < buf.length) {
    if (i + 2 > buf.length) throw new RangeError(`truncated TLV header at byte ${i}`);
    const tag = buf[i];
    const length = buf[i + 1];
    const start = i + 2;
    const end = start + length;
    if (end > buf.length) throw new RangeError(`tag ${tag}: length ${length} runs past end of data`);
    const bytes = buf.slice(start, end);
    let text = null;
    try {
      text = decoder.decode(bytes);
    } catch {
      text = null;
    }
    fields.push({ tag, length, bytes, text });
    i = end;
  }
  return fields;
}

// CLI: node qr_tlv.mjs "<seller>" <vat> <timestamp> <total> <vat_total>
//      node qr_tlv.mjs --decode <base64>
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args[0] === '--decode' && args[1]) {
    for (const f of decodeTLV(args[1])) {
      console.log(`${f.tag}\t${f.length}\t${f.text ?? Buffer.from(f.bytes).toString('hex')}`);
    }
  } else if (args.length === 5) {
    const [sellerName, vatNumber, timestamp, invoiceTotal, vatTotal] = args;
    const qr = encodePhase1({ sellerName, vatNumber, timestamp, invoiceTotal, vatTotal });
    console.log(qr);
    if (qr.length > MAX_QR_BASE64_LENGTH) console.error(`warning: ${qr.length} > ${MAX_QR_BASE64_LENGTH} characters`);
  } else {
    console.error('usage: node qr_tlv.mjs <seller> <vat> <timestamp> <total> <vat_total>\n       node qr_tlv.mjs --decode <base64>');
    process.exit(2);
  }
}
