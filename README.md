<p align="center">
  <img src="assets/banner-en.svg" alt="Saudi & Arabic developer skills" width="100%">
</p>

<p align="center"><img src="assets/mascot/welcome-wave.gif" alt="The Mahsumah mascot: a Saudi developer waving, laptop in hand" width="180"></p>

<p align="center">
  <a href="README.ar.md">العربية</a> · <b>English</b>
</p>

<p align="center">
  <img alt="Code license MIT" src="https://img.shields.io/badge/code-MIT-0B0B0C?style=flat-square">
  <img alt="Content license CC BY 4.0" src="https://img.shields.io/badge/content-CC%20BY%204.0-0B0B0C?style=flat-square">
  <img alt="Made for Saudi Arabia" src="https://img.shields.io/badge/made%20for-Saudi%20%7C%20Arab-006C35?style=flat-square&labelColor=0B0B0C">
  <img alt="7 skills" src="https://img.shields.io/badge/skills-7-FFD619?style=flat-square&labelColor=0B0B0C">
</p>

## Skills that teach Claude Code the Saudi and Arab market

Seven skills you install in Claude Code. With them it builds right-to-left Arabic interfaces that do not break, explains Saudi ZATCA e-invoicing, reviews code against the Saudi Personal Data Protection Law, validates Saudi VAT numbers, IBANs and mobile numbers, writes clear Modern Standard Arabic copy, handles Hijri (Umm al-Qura) dates and writes code reviews in Arabic.

Every skill ships in Arabic and English. Every regulatory statement links to its official source.

## Install

**From the Claude Code plugin marketplace (easiest):**

```text
/plugin marketplace add MahsumahCloud/saudi-claude-skills
/plugin install saudi-dev-skills@saudi-claude-skills
```

**Or copy the skills yourself:**

```bash
git clone https://github.com/MahsumahCloud/saudi-claude-skills.git
cp -r saudi-claude-skills/skills/* ~/.claude/skills/        # all your projects
# or for one project only:
cp -r saudi-claude-skills/skills/* .claude/skills/
```

No special command is needed afterwards. Claude picks the right skill from your request, or you can ask for one by name.

## Skills

<p align="center">
  <img src="assets/skills-en.svg" alt="Seven skills that snap onto Claude Code" width="100%">
</p>

| Skill | What it adds |
|---|---|
| [`arabic-rtl-ui`](skills/arabic-rtl-ui/SKILL.md) | RTL interfaces that hold up: logical CSS and Tailwind properties, icon mirroring, numerals, mixed-direction text, forms and tables |
| [`zatca-einvoicing-guide`](skills/zatca-einvoicing-guide/SKILL.md) | ZATCA e-invoicing for developers: both phases, clearance vs reporting, and the TLV QR code with an encoder tested against ZATCA's official sample |
| [`saudi-pdpl-review`](skills/saudi-pdpl-review/SKILL.md) | Code and data review against the PDPL and its regulations, with findings ranked by severity and tied to articles |
| [`saudi-validators`](skills/saudi-validators/SKILL.md) | Tested functions (JavaScript and Python) for Saudi VAT numbers, Saudi IBANs and E.164 mobile numbers, with Arabic-Indic digit handling |
| [`arabic-copywriting`](skills/arabic-copywriting/SKILL.md) | Clear Modern Standard Arabic UI copy: one language per page, no machine-translation tells, a glossary, before/after examples |
| [`hijri-dates`](skills/hijri-dates/SKILL.md) | Hijri (Umm al-Qura) and Gregorian dates with `Intl`: conversion both ways, dual display and the common pitfalls |
| [`arabic-code-review`](skills/arabic-code-review/SKILL.md) | Code reviews written in Arabic for Arab teams: clear structure, respectful tone, technical terms with the English original |

## Example

<p align="center">
  <img src="assets/demo-en.svg" alt="Example of the skills in a Claude Code session" width="100%">
</p>

Try:

- "Review this checkout page for RTL, numerals and Arabic copy"
- "Generate the ZATCA QR code for a simplified invoice, then decode it to check"
- "Review this repository against the Saudi PDPL and rank findings by severity"
- "Convert 1 Ramadan 1447 to Gregorian and show both dates on the invoice"

## Accuracy first

- Every statement about ZATCA, SDAIA, SAMA or CST links to the official document and section.
- What we could not verify from an official source is left out, and the skill says so. For example, there is no national ID checksum because the algorithm is not officially published.
- Scripts are tested against official samples where they exist: the QR sample in ZATCA's technical guideline and the IBAN example in SAMA's rulebook.

## Tests

```bash
node --test                                            # Node 18+
python3 -m unittest discover -s tests -p "test_*.py"   # Python 3.8+
```

No dependencies. Everything runs offline.

## Contributing

Contributions are welcome: a correction, a newer official source, or a new skill for the Saudi and Arab market. Read the [contributing guide](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). To report a security issue, follow the [security policy](SECURITY.md).

## License

- Code (scripts and tests): [MIT](LICENSE).
- Written content (skill files, documentation, images): [CC BY 4.0](LICENSE-CONTENT).

## Notice

This pack is educational guidance only, not legal or tax advice. Always verify regulations with the official source. See the [disclaimer](DISCLAIMER.md) and [trademarks notice](NOTICE.md).

## About Mahsumah

<p align="center"><img src="assets/brand/mahsumah-stamp-en.svg" alt="Mahsumah stamp: Made by Mahsumah" width="140"></p>

Built by the team at **Mahsumah**, a Saudi company building technology products and services for businesses. [mahsumaah.sa](https://mahsumaah.sa)
