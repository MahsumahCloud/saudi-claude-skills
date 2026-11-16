---
name: saudi-validators
description: Format validation and normalization for Saudi identifiers in forms, APIs and databases - VAT registration number (15 digits, starts and ends with 3), Saudi IBAN (SA, 24 characters, ISO 13616 mod-97), Saudi mobile numbers normalized to E.164 (+9665XXXXXXXX), and a soft check for the unified national number / CR. Handles Arabic-Indic digits. Ships tested zero-dependency JS and Python reference functions. Use when writing or reviewing signup, checkout, invoicing, KYC or payout code that accepts a Saudi VAT number, IBAN, phone number or commercial registration, when users type Arabic digits into inputs, or when asked "validate Saudi IBAN", "Saudi phone regex", "VAT number format", «التحقق من الرقم الضريبي», «التحقق من الآيبان», «رقم الجوال السعودي», «السجل التجاري».
---

# Saudi identifier validators

> Arabic version: [SKILL.ar.md](SKILL.ar.md). Answer in the language the user writes in.

Format checks catch typos early and keep stored data clean. They never prove that a number is registered, active, or belongs to the person in front of you. That proof only comes from the issuing authority or a licensed provider.

## When to use

- A form, API or import accepts a Saudi VAT number, IBAN, mobile number or CR / unified number.
- Users paste numbers with spaces, dashes or Arabic-Indic digits (`٠٥٥١٢٣٤٥٦٧`) and the backend rejects them.
- You need one canonical stored form (E.164 for phones, compact uppercase for IBAN).
- Reviewing existing regexes such as `^05\d{8}$` that reject valid input or accept invalid input.

## When NOT to use

- Identity or ownership verification (KYC, payouts to a named person). Use the official or licensed verification service.
- National ID / Iqama checksum. Not included: the algorithm is not officially published. Do not rely on community checksums for authorization decisions.
- Phone operator detection. Range allocations change; check the CST numbering plan.

## Method

1. **Normalize first, validate second.** Convert Arabic-Indic (`٠-٩`) and Eastern Arabic / Persian (`۰-۹`) digits to ASCII, remove spaces, dashes, dots, parentheses and bidi marks (U+200E, U+200F, U+061C). Do this on the server too; never trust client-side normalization alone.
2. **Validate the format** with the rules below and return a structured result `{ valid, normalized, reason }`, so the UI can show a specific message.
3. **Store the normalized value only** (E.164 phone, compact IBAN, 15-digit VAT). Format for display separately (IBAN in groups of four).
4. **Verify ownership elsewhere** when money or legal effect depends on it.
5. **Show errors in the user's language**, mapped from `reason` codes, not raw regex failures.

### Rules used (for guidance, verify with the official source)

| Identifier | Rule implemented | Source |
|---|---|---|
| VAT registration number | 15 digits, first and last digit `3`. No public checksum, so none is applied. 11th digit `1` indicates a VAT group (same ZATCA table). | ZATCA E-Invoicing Detailed Technical Guideline, CSR input "Organization Identifier" |
| Saudi IBAN | Starts with `SA`, 24 characters, check digits valid under ISO 7064 MOD 97-10 (as used by ISO 13616). Printed in groups of four: `SA39 1500 0999 1031 4343 0001`. The internal bank / account split is not enforced. | SAMA Rulebook, Printed IBAN Account Formats; ISO 13616 |
| Mobile number | National form `05XXXXXXXX` (10 digits, CST example `0551234567`); national destination code `5` followed by eight digits; country code `+966`. Normalized to `+9665XXXXXXXX`. | CST National Numbering Plan; ITU-T E.164 communication for +966 |
| Unified national number / CR | Soft check only: digits, starts with `7`. Length not validated because no official length statement was verified. | Saudi Press Agency on the Commercial Register Law effective 3 April 2025 |

## Checklist

- [ ] Inputs accept Arabic-Indic and Persian digits and common separators.
- [ ] Phone inputs accept `05…`, `5…`, `9665…`, `+9665…`, `009665…`.
- [ ] Stored phones are E.164 (`+9665XXXXXXXX`); stored IBANs are uppercase with no spaces.
- [ ] IBAN check uses mod-97 on the rearranged string, with big-number-safe arithmetic (chunked or BigInt), not `parseInt` on 30 digits.
- [ ] VAT check does not invent a checksum.
- [ ] Phone inputs use `type="tel"` and `inputmode="tel"`; IBAN uses `autocapitalize="characters"` and `spellcheck="false"`.
- [ ] Validated fields keep `dir="ltr"` inside RTL pages so digits and `+` render in order.
- [ ] Error messages explain the fix ("IBAN must be 24 characters starting with SA").
- [ ] Ownership-sensitive flows call a verification service; format validity is not treated as proof.

## Do / Don't

| Do | Don't |
|---|---|
| Normalize, then validate, then store the canonical form | Reject `٠٥٥١٢٣٤٥٦٧` because the regex only knows ASCII |
| Return a reason code per failure | Return a generic "invalid input" |
| Use mod-97 with chunked arithmetic or BigInt | Convert the whole IBAN to a JS `Number` (loses precision) |
| Keep operator-prefix checks out of validation | Hard-code `050/053/055…` lists that age |
| Label CR checks as soft | Claim a CR number is valid because it starts with 7 |
| Skip ID/Iqama checksums unless an official spec exists | Copy a checksum from a blog and block real users with it |

## Examples

Before:

```js
// Rejects "+966 55 123 4567", "٠٥٥١٢٣٤٥٦٧"; stores mixed formats.
if (!/^05\d{8}$/.test(phone)) throw new Error('invalid');
db.save({ phone });
```

After:

```js
import { normalizeSaudiMobile } from './validators.mjs';

const r = normalizeSaudiMobile(phone);      // { valid, normalized, reason }
if (!r.valid) return res.status(422).json({ field: 'phone', reason: r.reason });
db.save({ phone: r.normalized });           // "+966551234567"
```

IBAN in Python:

```python
from validators import validate_saudi_iban, format_iban

r = validate_saudi_iban("sa39 1500 0999 1031 4343 0001")
# {'valid': True, 'normalized': 'SA3915000999103143430001', 'reason': 'ok'}
print(format_iban(r["normalized"]))  # SA39 1500 0999 1031 4343 0001
```

HTML input that works in RTL pages:

```html
<label for="iban">رقم الآيبان</label>
<input id="iban" name="iban" dir="ltr" autocapitalize="characters"
       spellcheck="false" autocomplete="off" maxlength="34" placeholder="SA00 0000 0000 0000 0000 0000">
```

## Scripts

Zero-dependency reference implementations, same API in both languages:

- `scripts/validators.mjs` (Node 18+ / browsers): `toAsciiDigits`, `normalizeDigits`, `validateVatNumber`, `isVatGroupNumber`, `validateSaudiIban`, `formatIban`, `ibanCheckDigits`, `normalizeSaudiMobile`, `looksLikeUnifiedNumber`.
- `scripts/validators.py` (Python 3.8+ stdlib): `to_ascii_digits`, `normalize_digits`, `validate_vat_number`, `is_vat_group_number`, `validate_saudi_iban`, `format_iban`, `iban_check_digits`, `normalize_saudi_mobile`, `looks_like_unified_number`.

Run the tests from the repository root:

```bash
node --test
python3 -m unittest discover -s tests -p "test_*.py"
```

Copy the functions into your codebase rather than depending on this repository at runtime.

## References

- ZATCA, E-Invoicing Detailed Technical Guideline (CSR inputs, Organization Identifier): https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-invoicing-Detailed-Technical-Guideline.pdf
- ZATCA, E-Invoicing Guidelines page: https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Pages/default.aspx
- SAMA Rulebook, Printed IBAN Account Formats: https://rulebook.sama.gov.sa/en/printed-iban-account-formats
- CST, National Numbering Plan: https://www.cst.gov.sa/en/about/Numbering
- ITU-T, Saudi Arabia (+966) numbering communication: https://www.itu.int/itudoc/itu-t/number/s/sau/85619_ww9.doc
- Saudi Press Agency, new Commercial Register and Trade Names laws: https://spa.gov.sa/en/N2291554 and https://www.spa.gov.sa/en/N2292296
- ISO 13616-1 (IBAN structure) and ISO/IEC 7064 (MOD 97-10 check characters), published by ISO (iso.org).

All rules above are for guidance; verify with the official source before relying on them, as formats and allocations can change.
