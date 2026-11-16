"""Regenerate the README banners and demo images.

Usage (from the repository root): python3 assets/generate.py assets
Palette: paper #F7F4EC, ink #0B0B0C, yellow #FFD619, Saudi green #006C35 for the word "Saudi".
"""
import sys, os

OUT = sys.argv[1]
INK, YEL, PAPER = "#0B0B0C", "#FFD619", "#F7F4EC"
GREEN = "#006C35"  # Saudi green, used only for the word "Saudi"
AR_FONT = "'IBM Plex Sans Arabic','Noto Sans Arabic','Noto Kufi Arabic','Geeza Pro','Segoe UI',Tahoma,Arial,sans-serif"
EN_FONT = "'Inter','Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif"
MONO = "'JetBrains Mono','SF Mono',Menlo,Consolas,'Liberation Mono',monospace"

# 7 icons drawn in a 32x32 box, stroke ink. No cross shapes.
ICONS = [
    # RTL: right-aligned text lines + left arrow
    '<path d="M28 9H12M28 15H16M28 21H10" /><path d="M9 26H4m0 0 3-3m-3 3 3 3" />',
    # ZATCA QR
    '<rect x="4" y="4" width="10" height="10" rx="2"/><rect x="18" y="4" width="10" height="10" rx="2"/>'
    '<rect x="4" y="18" width="10" height="10" rx="2"/><path d="M19 19h3v3h-3zM25 25h3v3h-3zM19 26v2M26 19h2"/>',
    # PDPL shield + check
    '<path d="M16 3 27 7v8c0 7-5 12-11 14C10 27 5 22 5 15V7z"/><path d="m11 16 4 4 7-8"/>',
    # Validators: id card
    '<rect x="3" y="7" width="26" height="18" rx="3"/><circle cx="11" cy="15" r="3"/><path d="M7 21c1-2 7-2 8 0M19 13h6M19 18h4"/>',
    # Copywriting: guillemets
    '<path d="m14 9-6 7 6 7M24 9l-6 7 6 7"/>',
    # Hijri: crescent
    '<path d="M21 5a11 11 0 1 0 6 18A9 9 0 0 1 21 5z"/>',
    # Code review: brackets + slash
    '<path d="m10 9-6 7 6 7M22 9l6 7-6 7M18 6l-4 20"/>',
]

LABELS = {
    "ar": ["واجهات عربية", "فوترة إلكترونية", "حماية البيانات", "مدقّقات المعرّفات", "صياغة عربية", "تاريخ هجري", "مراجعة بالعربية"],
    "en": ["RTL UI", "E-invoicing", "PDPL review", "Validators", "Arabic copy", "Hijri dates", "Code review"],
}


def tile(x, y, i, size=64):
    s = size / 32 * 0.62
    off = (size - 32 * s) / 2
    return (f'<g transform="translate({x},{y})"><rect width="{size}" height="{size}" rx="16" fill="{YEL}"/>'
            f'<g transform="translate({off:.2f},{off:.2f}) scale({s:.3f})" fill="none" stroke="{INK}" '
            f'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">{ICONS[i]}</g></g>')


GREEN_TEXT = "#FFFFFF"
CORAL = "#FF7A59"  # second accent
SKIN, SKIN_SH = "#E9B98C", "#D29C6C"
CLOTH_SH = "#E7E1D3"
BRICK_STYLES = [  # fill, text colour
    (YEL, INK), (GREEN, "#FFFFFF"), ("#FFFFFF", INK), (CORAL, INK),
    (YEL, INK), ("#FFFFFF", INK), (GREEN, "#FFFFFF"),
]
SHORT = {
    "ar": ["الواجهات", "الفوترة", "الخصوصية", "المدقّقات", "الصياغة", "الهجري", "المراجعة"],
    "en": ["RTL UI", "E-invoice", "PDPL", "Validators", "Copy", "Hijri", "Review"],
}


def brick(x, y, w, h, fill, studs=None, stud_fill=None, rx=10):
    """A generic toy brick: rounded body with round-topped studs. Returns svg."""
    n = studs or max(2, int(w // 34))
    sw, sh = min(22, w / n * 0.62), 9
    gap = w / n
    st = stud_fill or fill
    out = []
    for k in range(n):
        cx = x + gap * (k + 0.5)
        out.append(f'<rect x="{cx - sw / 2:.1f}" y="{y - sh + 2}" width="{sw:.1f}" height="{sh + 4}" rx="{sw / 2.6:.1f}" fill="{st}" stroke="{INK}" stroke-width="2.2"/>')
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{INK}" stroke-width="2.6"/>')
    out.append(f'<rect x="{x + 6}" y="{y + h - 9}" width="{w - 12}" height="4" rx="2" fill="{INK}" fill-opacity="0.12"/>')
    return "".join(out)


def labelled_brick(x, y, w, h, i, lang, font, size=14):
    fill, fg = BRICK_STYLES[i]
    d = "rtl" if lang == "ar" else "ltr"
    return (brick(x, y, w, h, fill) +
            f'<text x="{x + w / 2:.1f}" y="{y + h / 2 + size * 0.36:.1f}" font-family="{font}" font-size="{size}" '
            f'font-weight="800" fill="{fg}" text-anchor="middle">{SHORT[lang][i]}</text>')


MASCOT_PNG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "brand", "saudi-mascot-embed.png")
MASCOT_W, MASCOT_H = 299, 520  # pixel size of saudi-mascot-embed.png


def mascot(x, y, h):
    """The official Mahsumah mascot (Saudi developer, cut-out PNG), embedded so GitHub can show it.
    Never mirrored: the «m» on the laptop must read correctly."""
    import base64
    data = base64.b64encode(open(MASCOT_PNG, "rb").read()).decode()
    w = h * MASCOT_W / MASCOT_H
    return f'<image x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" href="data:image/png;base64,{data}"/>'


STAMP_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "brand")


def stamp(cx, cy, r, lang):
    """Mahsumah stamp. Inlines assets/brand/mahsumah-stamp-{lang}.svg (AR chip on Arabic images, EN chip on English ones); otherwise a marked placeholder."""
    path = os.path.join(STAMP_DIR, f"mahsumah-stamp-{lang}.svg")  # Arabic images: AR chip, English images: EN chip
    if os.path.exists(path):
        import re as _re
        src = open(path, encoding="utf-8").read()
        src = _re.sub(r"<\?xml[^>]*>", "", src).strip()
        for attr in ("width", "height"):
            src = _re.sub(r'(<svg\b[^>]*?)\s' + attr + r'="[^"]*"', r"\1", src, count=1)
        src = _re.sub(r"<svg\b", f'<svg x="{cx - r}" y="{cy - r}" width="{2 * r}" height="{2 * r}"', src, count=1)
        return f'<g transform="rotate(-6 {cx} {cy})">{src}</g>'
    label = "مكان الختم" if lang == "ar" else "STAMP"
    return (f'<g id="stamp-placeholder"><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{INK}" stroke-opacity="0.35" '
            f'stroke-width="2" stroke-dasharray="6 6"/><text x="{cx}" y="{cy + 5}" font-family="{EN_FONT}" font-size="13" '
            f'font-weight="700" fill="{INK}" fill-opacity="0.45" text-anchor="middle">{label}</text></g>')


def banner(lang):
    rtl = lang == "ar"
    font = AR_FONT if rtl else EN_FONT
    W, H = 1280, 640
    cx0, cy0, cw, ch = 64, 56, 1144, 512
    anchor = "end" if rtl else "start"
    tx = cx0 + cw - 64 if rtl else cx0 + 64
    if rtl:
        eyebrow = "\u202bحزمة مهارات مفتوحة المصدر لـ Claude Code\u202c"
        l1, l2 = "مهارات المطوّر", f'\u202b<tspan fill="{GREEN}">السعودي</tspan> والعربي\u202c'
        sub = "\u202bواجهات عربية، فوترة، خصوصية، تاريخ هجري\u202c"
        hl_w = 480
    else:
        eyebrow = "Open-source skills for Claude Code"
        l1, l2 = f'<tspan fill="{GREEN}">Saudi</tspan> &amp; Arabic', "developer skills"
        sub = "RTL UI, ZATCA e-invoicing, PDPL, Hijri dates"
        hl_w = 556
    import re
    label = re.sub(r"<[^>]+>|[\u202b\u202c]", "", f"{l1} {l2}")
    hl_x = tx - hl_w + 18 if rtl else tx - 18
    cmd = "/plugin install saudi-dev-skills"
    pill_w = 430
    pill_x = tx - pill_w if rtl else tx

    # illustration area: x from ix to ix+460, mirrored side for Arabic
    ix = cx0 + 52 if rtl else cx0 + cw - 52 - 470
    bw, bh, g = 92, 44, 6
    plate_y = 498
    stack_x = ix + 168 if not rtl else ix  # stack on the far side from the text? keep stack away from mascot
    # English: mascot on left of stack (near text), stack at right. Arabic: mirrored.
    if rtl:
        stack_x = ix - 12
        mascot_x = ix + 300
    else:
        stack_x = ix + 200
        mascot_x = ix - 10
    plate_w = 3 * bw + 2 * g + 24
    parts = [brick(stack_x - 12, plate_y, plate_w, 44, INK, studs=9, stud_fill=INK, rx=12),
             f'<text x="{stack_x - 12 + plate_w / 2}" y="{plate_y + 29}" font-family="{EN_FONT}" font-size="18" font-weight="800" fill="#FFFFFF" text-anchor="middle" direction="ltr">Claude Code</text>']
    rows = [([0, 1, 2], 0), ([3, 4, 5], 0), ([6], bw + g)]
    for r, (ids, off) in enumerate(rows):
        y = plate_y - (r + 1) * (bh + 8)
        for k, i in enumerate(ids):
            x = stack_x + off + k * (bw + g)
            if rtl:
                x = stack_x + (3 * bw + 2 * g) - (off + k * (bw + g)) - bw
            parts.append(labelled_brick(x, y, bw, bh, i, lang, font))
    # the official mascot stands beside the stack, feet on the plate line
    mh = 330
    parts.append(f'<ellipse cx="{mascot_x + 95}" cy="{plate_y + 42}" rx="70" ry="7" fill="#000" opacity="0.10"/>')
    parts.append(mascot(mascot_x, plate_y + 46 - mh, mh))
    illo = "".join(parts)

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{label}">
  <title>{label}</title>
  <defs>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="{INK}" fill-opacity="0.10"/></pattern>
  </defs>
  <rect width="{W}" height="{H}" fill="{PAPER}"/>
  <rect width="{W}" height="{H}" fill="url(#dots)"/>
  <rect x="{cx0 + (-10 if rtl else 10)}" y="{cy0 + 10}" width="{cw}" height="{ch}" rx="28" fill="{INK}"/>
  <rect x="{cx0}" y="{cy0}" width="{cw}" height="{ch}" rx="28" fill="#FFFFFF" stroke="{INK}" stroke-width="3"/>
  <g font-family="{font}" fill="{INK}">
    <rect x="{tx - 28 if rtl else tx}" y="{cy0 + 62}" width="28" height="5" rx="2.5" fill="{YEL}"/>
    <text id="eyebrow" x="{tx - 40 if rtl else tx + 40}" y="{cy0 + 72}" font-size="21" font-weight="800" text-anchor="{anchor}">{eyebrow}</text>
    <text id="l1" x="{tx}" y="{cy0 + 162}" font-size="{74 if rtl else 70}" font-weight="900" letter-spacing="{0 if rtl else -2}" text-anchor="{anchor}">{l1}</text>
    <rect id="hl" x="{hl_x}" y="{cy0 + 184}" width="{hl_w}" height="{108 if rtl else 92}" rx="20" fill="{YEL}"/>
    <text id="l2" x="{tx}" y="{cy0 + 254}" font-size="{74 if rtl else 70}" font-weight="900" letter-spacing="{0 if rtl else -2}" text-anchor="{anchor}">{l2}</text>
    <text id="sub" x="{tx}" y="{cy0 + 340}" font-size="24" font-weight="600" fill-opacity="0.72" text-anchor="{anchor}">{sub}</text>
  </g>
  <g id="pill">
    <rect x="{pill_x}" y="{cy0 + 372}" width="{pill_w}" height="52" rx="26" fill="{INK}"/>
    <text x="{pill_x + pill_w / 2}" y="{cy0 + 405}" font-family="{MONO}" font-size="20" font-weight="600" fill="#FFFFFF" text-anchor="middle" direction="ltr">{cmd}</text>
  </g>
  {illo}
  {stamp((cx0 + 104) if rtl else (cx0 + cw - 104), cy0 + 100, 74, lang)}
</svg>
'''


def grid(lang):
    """Skills grid: seven bricks snapped onto a Claude Code base plate."""
    rtl = lang == "ar"
    font = AR_FONT if rtl else EN_FONT
    W, H = 1000, 360
    ids = ["arabic-rtl-ui", "zatca-einvoicing-guide", "saudi-pdpl-review", "saudi-validators",
           "arabic-copywriting", "hijri-dates", "arabic-code-review"]
    bw, bh, g = 216, 118, 14
    plate_y = 282
    plate_x, plate_w = 40, W - 80
    parts = [brick(plate_x, plate_y, plate_w, 52, INK, studs=26, stud_fill=INK, rx=14),
             f'<text x="{W / 2}" y="{plate_y + 34}" font-family="{EN_FONT}" font-size="22" font-weight="800" fill="#FFFFFF" text-anchor="middle" direction="ltr">Claude Code</text>']
    rows = [([0, 1, 2, 3], (W - (4 * bw + 3 * g)) / 2, plate_y - bh - 12),
            ([4, 5, 6], (W - (3 * bw + 2 * g)) / 2, plate_y - 2 * (bh + 12))]
    for ids_row, x0, y in rows:
        seq = ids_row[::-1] if rtl else ids_row
        for k, i in enumerate(seq):
            x = x0 + k * (bw + g)
            fill, fg = BRICK_STYLES[i]
            parts.append(brick(x, y, bw, bh, fill, studs=5))
            # icon tile
            tile_fill = "#FFFFFF" if fill in (YEL, CORAL, GREEN) else YEL
            s = 34 / 32 * 0.9
            icx = x + bw - 18 - 40 if rtl else x + 18
            parts.append(f'<rect x="{icx}" y="{y + 16}" width="40" height="40" rx="11" fill="{tile_fill}" stroke="{INK}" stroke-width="2"/>'
                         f'<g transform="translate({icx + 4.5:.1f},{y + 20.5:.1f}) scale({s:.3f})" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">{ICONS[i]}</g>')
            tx = x + bw - 18 if rtl else x + 18
            lab = f"\u202b{LABELS[lang][i]}\u202c" if rtl else LABELS[lang][i]
            parts.append(f'<text x="{tx}" y="{y + 82}" font-family="{font}" font-size="20" font-weight="800" fill="{fg}" text-anchor="{"end" if rtl else "start"}">{lab}</text>')
            parts.append(f'<text x="{x + bw - 18 if rtl else x + 18}" y="{y + 104}" font-family="{MONO}" font-size="11.5" font-weight="600" fill="{fg}" fill-opacity="0.75" text-anchor="{"end" if rtl else "start"}" direction="ltr">{ids[i]}</text>')
    title = "المهارات السبع" if rtl else "The seven skills"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">
  <title>{title}</title>
  <rect width="{W}" height="{H}" fill="{PAPER}"/>
  {"".join(parts)}
</svg>
'''


def demo(lang):
    rtl = lang == "ar"
    W, H = 960, 470
    lines = [
        ("prompt", "> Review this checkout page for RTL, numerals and copy"),
        ("dim", "  Skill: arabic-rtl-ui  ·  arabic-copywriting"),
        ("ok", "  [High] margin-left on .price breaks in RTL  →  use margin-inline-start"),
        ("ok", "  [High] phone input inherits rtl  →  dir=\"ltr\" + inputmode=\"tel\""),
        ("ok", "  [Medium] button labels read as machine translation  →  imperative verbs"),
        ("prompt", "> Generate the ZATCA QR for this simplified invoice"),
        ("dim", "  Skill: zatca-einvoicing-guide  ·  scripts/qr_tlv.mjs"),
        ("ok", "  TLV tags 1-5 encoded (UTF-8 lengths)  ·  128 chars (limit 700)"),
        ("dim", "  Source: ZATCA Detailed Technical Guideline §6. Verify with the official source."),
    ] if not rtl else [
        ("prompt", "راجع صفحة الدفع: اتجاه الكتابة والأرقام والنصوص"),
        ("dim", "المهارة: arabic-rtl-ui · arabic-copywriting"),
        ("ok", "[عالية] الخاصية margin-left في العنصر price تنكسر في الاتجاه العربي ← margin-inline-start"),
        ("ok", "[عالية] حقل الجوال يرث الاتجاه ← أضف dir=ltr و inputmode=tel"),
        ("ok", "[متوسطة] نصوص الأزرار تبدو ترجمة آلية ← استعمل أفعال الأمر"),
        ("prompt", "ولّد رمز الفاتورة المبسطة لهيئة الزكاة"),
        ("dim", "المهارة: zatca-einvoicing-guide · scripts/qr_tlv.mjs"),
        ("ok", "رُمّزت الوسوم من 1 إلى 5 (أطوال UTF-8) · 128 حرفاً (الحد 700)"),
        ("dim", "المصدر: الدليل الفني التفصيلي لهيئة الزكاة، القسم 6. تحقّق من المصدر الرسمي."),
    ]
    out = []
    y0 = 118
    for k, (kind, text) in enumerate(lines):
        y = y0 + k * 36
        delay = 0.4 + k * 0.55
        color = {"prompt": INK, "dim": "#6B6B70", "ok": INK}[kind]
        weight = "700" if kind == "prompt" else "500"
        esc = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        marker = ""
        if kind == "ok":
            marker = f'<rect x="{W - 50 if rtl else 44}" y="{y - 15}" width="6" height="18" rx="3" fill="{YEL}"/>'
        if rtl:  # Arabic lines: right-aligned, right-to-left embedding, identifiers stay as written
            fam = AR_FONT
            size = 18 if kind == "prompt" else 16
            t = f'<text x="{W - 62}" y="{y}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="end">\u202b{esc}\u202c</text>'
        else:
            t = f'<text x="56" y="{y}" font-family="{MONO}" font-size="16" font-weight="{weight}" fill="{color}" xml:space="preserve">{esc}</text>'
        out.append(f'<g class="ln" style="animation-delay:{delay:.2f}s">{marker}{t}</g>')
    title = "مثال استخدام" if rtl else "Example session"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">
  <title>{title}</title>
  <style>
    .ln {{ animation: show 0.35s ease-out backwards; }}
    @keyframes show {{ from {{ opacity: 0; transform: translateY(4px); }} to {{ opacity: 1; transform: none; }} }}
    @media (prefers-reduced-motion: reduce) {{ .ln {{ animation: none; }} }}
  </style>
  <rect width="{W}" height="{H}" fill="{PAPER}"/>
  <rect x="26" y="26" width="{W - 44}" height="{H - 44}" rx="22" fill="{INK}"/>
  <rect x="18" y="18" width="{W - 44}" height="{H - 44}" rx="22" fill="#FFFFFF" stroke="{INK}" stroke-width="2.5"/>
  <rect x="18" y="18" width="{W - 44}" height="54" rx="22" fill="{INK}"/>
  <rect x="18" y="50" width="{W - 44}" height="22" fill="{INK}"/>
  <circle cx="50" cy="45" r="7" fill="{YEL}"/><circle cx="74" cy="45" r="7" fill="#FFFFFF" fill-opacity="0.35"/><circle cx="98" cy="45" r="7" fill="#FFFFFF" fill-opacity="0.35"/>
  <text x="{W / 2}" y="51" font-family="{MONO}" font-size="15" fill="#FFFFFF" fill-opacity="0.85" text-anchor="middle">claude  ·  saudi-dev-skills</text>
  {''.join(out)}
</svg>
'''


os.makedirs(OUT, exist_ok=True)
for lang in ("ar", "en"):
    open(os.path.join(OUT, f"banner-{lang}.svg"), "w").write(banner(lang))
    open(os.path.join(OUT, f"demo-{lang}.svg"), "w").write(demo(lang))
    open(os.path.join(OUT, f"skills-{lang}.svg"), "w").write(grid(lang))
print("ok")
