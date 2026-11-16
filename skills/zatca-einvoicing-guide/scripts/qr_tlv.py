"""ZATCA QR code TLV encoder / decoder (teaching reference, standard library only).

Format, as described in ZATCA's "E-Invoicing Detailed Technical Guideline", section 6:
  - each field is Tag (1 byte) + Length (1 byte) + Value (UTF-8 bytes)
  - fields are concatenated with no separators or padding
  - the whole byte string is Base64-encoded
Source: https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-invoicing-Detailed-Technical-Guideline.pdf
For guidance only. Verify with the official source before production use.
"""

from __future__ import annotations

import base64
import sys
from typing import Iterable, List, Optional, Tuple, Union

PHASE1_TAGS = {
    "seller_name": 1,
    "vat_number": 2,
    "timestamp": 3,
    "invoice_total": 4,
    "vat_total": 5,
}

MAX_QR_BASE64_LENGTH = 700  # "up to 700 characters" per the guideline

Value = Union[str, bytes]


def encode_field(tag: int, value: Value) -> bytes:
    if not isinstance(tag, int) or not 1 <= tag <= 255:
        raise ValueError(f"tag must be an integer 1..255, got {tag!r}")
    data = value.encode("utf-8") if isinstance(value, str) else bytes(value)
    if len(data) > 255:
        raise ValueError(f"tag {tag}: value is {len(data)} bytes; a 1-byte length allows at most 255")
    return bytes([tag, len(data)]) + data


def encode_tlv(fields: Iterable[Tuple[int, Value]]) -> str:
    return base64.b64encode(b"".join(encode_field(t, v) for t, v in fields)).decode("ascii")


def encode_phase1(seller_name: str, vat_number: str, timestamp: str,
                  invoice_total: str, vat_total: str) -> str:
    """Build a Phase 1 QR payload (tags 1-5). Amounts are strings so you control formatting."""
    values = [seller_name, vat_number, timestamp, invoice_total, vat_total]
    if any(not isinstance(v, str) or not v for v in values):
        raise ValueError("all five fields must be non-empty strings")
    return encode_tlv(zip(range(1, 6), values))


def decode_tlv(payload: str) -> List[dict]:
    """Decode Base64 TLV into a list of {tag, length, bytes, text} (text is None for binary values)."""
    buf = base64.b64decode(payload, validate=True)
    out: List[dict] = []
    i = 0
    while i < len(buf):
        if i + 2 > len(buf):
            raise ValueError(f"truncated TLV header at byte {i}")
        tag, length = buf[i], buf[i + 1]
        start, end = i + 2, i + 2 + length
        if end > len(buf):
            raise ValueError(f"tag {tag}: length {length} runs past end of data")
        raw = buf[start:end]
        text: Optional[str]
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            text = None
        out.append({"tag": tag, "length": length, "bytes": raw, "text": text})
        i = end
    return out


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "--decode":
        for f in decode_tlv(args[1]):
            print(f"{f['tag']}\t{f['length']}\t{f['text'] if f['text'] is not None else f['bytes'].hex()}")
    elif len(args) == 5:
        print(encode_phase1(*args))
    else:
        print("usage: python3 qr_tlv.py <seller> <vat> <timestamp> <total> <vat_total>\n"
              "       python3 qr_tlv.py --decode <base64>", file=sys.stderr)
        sys.exit(2)
