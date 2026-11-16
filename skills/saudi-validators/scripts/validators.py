"""Saudi identifier format checks: Python stdlib port of validators.mjs.

FORMAT checks only. They never prove that a number is registered, active or owned
by a given person or company. Verify with the issuing authority.

Every validator returns a dict: {"valid": bool, "normalized": str | None, "reason": str}.
"""

import re

_ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩"  # U+0660..U+0669
_PERSIAN = "۰۱۲۳۴۵۶۷۸۹"  # U+06F0..U+06F9
_DIGIT_MAP = {ord(c): str(i) for i, c in enumerate(_ARABIC_INDIC)}
_DIGIT_MAP.update({ord(c): str(i) for i, c in enumerate(_PERSIAN)})
_SEPARATORS = re.compile(r"[\s\-.()/‎‏؜]")


def _result(valid, normalized, reason):
    return {"valid": valid, "normalized": normalized if valid else None, "reason": reason}


def to_ascii_digits(value):
    """Convert Arabic-Indic and Eastern Arabic (Persian) digits to ASCII 0-9."""
    return str(value).translate(_DIGIT_MAP)


def normalize_digits(value):
    """ASCII digits with spaces, dashes, dots, slashes, parentheses and bidi marks removed."""
    return _SEPARATORS.sub("", to_ascii_digits(value))


def _is_ascii_digits(s):
    return re.fullmatch(r"[0-9]+", s) is not None


def validate_vat_number(value):
    """15 digits, starting and ending with 3 (ZATCA Detailed Technical Guideline). No checksum."""
    if value is None:
        return _result(False, None, "empty")
    v = normalize_digits(value)
    if v == "":
        return _result(False, None, "empty")
    if not _is_ascii_digits(v):
        return _result(False, None, "non_digit")
    if len(v) != 15:
        return _result(False, None, "length")
    if v[0] != "3" or v[-1] != "3":
        return _result(False, None, "must_start_and_end_with_3")
    return _result(True, v, "ok")


def is_vat_group_number(value):
    r = validate_vat_number(value)
    return r["valid"] and r["normalized"][10] == "1"


def _iban_numeric(rearranged):
    return "".join(str(ord(c) - 55) if "A" <= c <= "Z" else c for c in rearranged)


def iban_check_digits(country, bban):
    """Compute the two ISO 13616 check digits for a country code and BBAN."""
    rearranged = (bban + country + "00").upper()
    return "%02d" % (98 - int(_iban_numeric(rearranged)) % 97)


def validate_saudi_iban(value):
    """SA + 22 characters = 24, ISO 7064 MOD 97-10. Bank/account split not enforced."""
    if value is None:
        return _result(False, None, "empty")
    v = re.sub(r"[\s\-‎‏؜]", "", to_ascii_digits(value)).upper()
    if v == "":
        return _result(False, None, "empty")
    if re.fullmatch(r"[A-Z0-9]+", v) is None:
        return _result(False, None, "invalid_characters")
    if not v.startswith("SA"):
        return _result(False, None, "not_saudi")
    if len(v) != 24:
        return _result(False, None, "length")
    if not _is_ascii_digits(v[2:4]):
        return _result(False, None, "check_digits_not_numeric")
    if int(_iban_numeric(v[4:] + v[:4])) % 97 != 1:
        return _result(False, None, "checksum")
    return _result(True, v, "ok")


def format_iban(value):
    """Groups of four separated by spaces (SAMA printed IBAN format)."""
    v = re.sub(r"[\s\-]", "", to_ascii_digits(value)).upper()
    return " ".join(v[i:i + 4] for i in range(0, len(v), 4))


def normalize_saudi_mobile(value):
    """Return E.164 +9665XXXXXXXX. Operator prefixes are not checked (see CST numbering plan)."""
    if value is None:
        return _result(False, None, "empty")
    v = normalize_digits(value)
    if v == "":
        return _result(False, None, "empty")
    if v.startswith("+"):
        v = v[1:]
    elif v.startswith("00"):
        v = v[2:]
    if not _is_ascii_digits(v):
        return _result(False, None, "non_digit")
    if v.startswith("966"):
        nsn = v[3:]
    elif v.startswith("0"):
        nsn = v[1:]
    else:
        nsn = v
    if nsn.startswith("0"):
        return _result(False, None, "extra_trunk_zero")
    if len(nsn) != 9:
        return _result(False, None, "length")
    if nsn[0] != "5":
        return _result(False, None, "not_mobile")
    return _result(True, "+966" + nsn, "ok")


def looks_like_unified_number(value):
    """SOFT check: digits only and starts with 7. Length is NOT validated (not officially verified)."""
    if value is None:
        return _result(False, None, "empty")
    v = normalize_digits(value)
    if v == "":
        return _result(False, None, "empty")
    if not _is_ascii_digits(v):
        return _result(False, None, "non_digit")
    if v[0] != "7":
        return _result(False, None, "does_not_start_with_7")
    return _result(True, v, "ok_soft_check")
