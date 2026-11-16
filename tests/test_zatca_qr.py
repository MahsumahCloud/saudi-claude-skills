import base64
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "skills", "zatca-einvoicing-guide", "scripts"))

import qr_tlv  # noqa: E402

# Worked example from ZATCA's E-Invoicing Detailed Technical Guideline, section 6.4 (sample values).
ZATCA_SAMPLE_QR = (
    "ARVCb2JzIEJhc2VtZW50IFJlY29yZHMCDzEwMDAyNTkwNjcwMDAwMwMUMjAyMi0wNC0yNVQxNTozMDowMFoECjIxMDAxMDAuOTkFCTMxNTAxNS4xNQ=="
)
ZATCA_SAMPLE = ("Bobs Basement Records", "100025906700003", "2022-04-25T15:30:00Z", "2100100.99", "315015.15")


class ZatcaQrTests(unittest.TestCase):
    def test_encode_matches_guideline_sample(self):
        self.assertEqual(qr_tlv.encode_phase1(*ZATCA_SAMPLE), ZATCA_SAMPLE_QR)

    def test_decode_guideline_sample(self):
        fields = qr_tlv.decode_tlv(ZATCA_SAMPLE_QR)
        self.assertEqual([f["tag"] for f in fields], [1, 2, 3, 4, 5])
        self.assertEqual([f["length"] for f in fields], [21, 15, 20, 10, 9])
        self.assertEqual(tuple(f["text"] for f in fields), ZATCA_SAMPLE)

    def test_arabic_length_is_utf8_bytes(self):
        name = "شركة الاختبار"
        field = qr_tlv.encode_field(1, name)
        self.assertEqual(field[1], len(name.encode("utf-8")))
        self.assertEqual(qr_tlv.decode_tlv(qr_tlv.encode_tlv([(1, name)]))[0]["text"], name)

    def test_length_byte_is_binary(self):
        self.assertEqual(qr_tlv.encode_field(2, "1" * 21)[1], 0x15)

    def test_limits(self):
        with self.assertRaises(ValueError):
            qr_tlv.encode_field(1, "x" * 256)
        with self.assertRaises(ValueError):
            qr_tlv.encode_field(0, "x")

    def test_binary_value(self):
        f = qr_tlv.decode_tlv(qr_tlv.encode_tlv([(8, b"\xff\xfe\x00\x80")]))[0]
        self.assertEqual(f["bytes"], b"\xff\xfe\x00\x80")
        self.assertIsNone(f["text"])

    def test_truncated(self):
        with self.assertRaises(ValueError):
            qr_tlv.decode_tlv(base64.b64encode(bytes([1, 10, 65, 66])).decode())

    def test_requires_fields(self):
        with self.assertRaises(ValueError):
            qr_tlv.encode_phase1("a", "b", "c", "d", "")


if __name__ == "__main__":
    unittest.main()
