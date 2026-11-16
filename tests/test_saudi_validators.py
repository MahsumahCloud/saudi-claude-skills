import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "skills", "saudi-validators", "scripts"))

import validators as v  # noqa: E402

SAMA_EXAMPLE = "SA3915000999103143430001"  # SAMA rulebook, printed IBAN formats


class DigitTests(unittest.TestCase):
    def test_conversion(self):
        self.assertEqual(v.to_ascii_digits("٠١٢٣٤٥٦٧٨٩"), "0123456789")
        self.assertEqual(v.to_ascii_digits("۰۱۲۳۴۵۶۷۸۹"), "0123456789")
        self.assertEqual(v.normalize_digits(" ٠٥٥-١٢٣ ٤٥٦٧ "), "0551234567")


class VatTests(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(v.validate_vat_number("300000000000003"),
                         {"valid": True, "normalized": "300000000000003", "reason": "ok"})
        self.assertTrue(v.validate_vat_number("٣٠٠٠٠٠٠٠٠٠٠٠٠٠٣")["valid"])

    def test_invalid(self):
        self.assertEqual(v.validate_vat_number("")["reason"], "empty")
        self.assertEqual(v.validate_vat_number(None)["reason"], "empty")
        self.assertEqual(v.validate_vat_number("30000000000003")["reason"], "length")
        self.assertEqual(v.validate_vat_number("100000000000003")["reason"], "must_start_and_end_with_3")
        self.assertEqual(v.validate_vat_number("30000000000000A")["reason"], "non_digit")
        self.assertIsNone(v.validate_vat_number("30000000000000A")["normalized"])

    def test_group(self):
        self.assertTrue(v.is_vat_group_number("300000000010003"))
        self.assertFalse(v.is_vat_group_number("300000000000003"))


class IbanTests(unittest.TestCase):
    def test_sama_example(self):
        self.assertEqual(v.validate_saudi_iban(SAMA_EXAMPLE),
                         {"valid": True, "normalized": SAMA_EXAMPLE, "reason": "ok"})
        self.assertTrue(v.validate_saudi_iban("SA39 1500 0999 1031 4343 0001")["valid"])
        self.assertEqual(v.iban_check_digits("SA", SAMA_EXAMPLE[4:]), "39")

    def test_rejects(self):
        self.assertEqual(v.validate_saudi_iban("SA3815000999103143430001")["reason"], "checksum")
        self.assertEqual(v.validate_saudi_iban("SA391500099910314343000")["reason"], "length")
        self.assertEqual(v.validate_saudi_iban("AE070331234567890123456")["reason"], "not_saudi")
        self.assertEqual(v.validate_saudi_iban("SA39_1500")["reason"], "invalid_characters")

    def test_alphanumeric_bban(self):
        bban = "1000000000000000ABCD"
        iban = "SA" + v.iban_check_digits("SA", bban) + bban
        self.assertTrue(v.validate_saudi_iban(iban)["valid"])

    def test_format(self):
        self.assertEqual(v.format_iban(SAMA_EXAMPLE), "SA39 1500 0999 1031 4343 0001")


class MobileTests(unittest.TestCase):
    def test_accepted(self):
        for raw in ["0551234567", "551234567", "966551234567", "+966551234567", "00966551234567",
                    "+966 55 123 4567", "(055) 123-4567", "٠٥٥١٢٣٤٥٦٧", "۰۵۵۱۲۳۴۵۶۷"]:
            self.assertEqual(v.normalize_saudi_mobile(raw),
                             {"valid": True, "normalized": "+966551234567", "reason": "ok"}, raw)

    def test_rejected(self):
        self.assertEqual(v.normalize_saudi_mobile("0113456789")["reason"], "not_mobile")
        self.assertEqual(v.normalize_saudi_mobile("05512345")["reason"], "length")
        self.assertEqual(v.normalize_saudi_mobile("9660551234567")["reason"], "extra_trunk_zero")
        self.assertEqual(v.normalize_saudi_mobile("05x1234567")["reason"], "non_digit")


class UnifiedNumberTests(unittest.TestCase):
    def test_soft(self):
        self.assertEqual(v.looks_like_unified_number("7001234567")["reason"], "ok_soft_check")
        self.assertEqual(v.looks_like_unified_number("1010123456")["reason"], "does_not_start_with_7")
        self.assertEqual(v.looks_like_unified_number("70A")["reason"], "non_digit")


if __name__ == "__main__":
    unittest.main()
