# Contributing

[العربية](CONTRIBUTING.ar.md)

Thank you for helping. Corrections, newer official sources and new skills for the Saudi and Arab market are all welcome.

## Ground rules

1. **Cite official sources.** Every regulatory statement (ZATCA, SDAIA, SAMA, CST, ministries) needs a link to the official public document and, where possible, the section or article. Add "for guidance, verify with the official source". If you cannot find an official source, leave the statement out.
2. **Write original content.** Do not copy text from other skill repositories, blogs or paid courses.
3. **Both languages.** Every skill has `SKILL.md` (English) and `SKILL.ar.md` (Arabic). Keep them in step. Arabic text is Modern Standard Arabic, one language per page, technical terms as «مصطلح (English term)» on first use.
4. **No secrets, no private data.** No keys, tokens, internal URLs, customer data or real personal data in examples. Use clearly fake sample values or the official samples published by the authority.
5. **Tested scripts.** Scripts have no dependencies, run offline and come with tests (`node:test` in `tests/*.test.mjs`, `unittest` in `tests/test_*.py`).

## Skill format

```
skills/<skill-name>/
  SKILL.md        # frontmatter: name, description (with "Use when ..."), then the English body
  SKILL.ar.md     # Arabic mirror, no frontmatter
  scripts/        # optional
```

Sections, in order: When to use / When NOT to use, Method, Checklist, Do / Don't, Examples, References.

## Visual identity

- Colours: cream #F7F4EC, ink #0B0B0C, yellow #FFD619, Saudi green #006C35 for the word "Saudi" only.
- One language per page and per image. The only cross-link is the link to the other edition.
- No letter-spacing on Arabic text. English images carry `assets/brand/mahsumah-stamp-en.svg`; Arabic images carry the Arabic stamp.
- Mascot moves live in `assets/mascot/` (140 to 180 px wide, alt text in the page's language): `welcome-wave.gif` on the front page. Reuse files; never add duplicates.
- Regenerate the images with `npm run assets`.

## Before you open a pull request

```bash
node --test
python3 -m unittest discover -s tests -p "test_*.py"
```

Both must pass. `tests/repo-structure.test.mjs` checks manifests, frontmatter, the Arabic mirror and source citations.

Describe what changed and link the official source for any regulatory change. Update `CHANGELOG.md`.

By contributing you agree that your code is licensed under MIT and your written content under CC BY 4.0, and that you follow the [code of conduct](CODE_OF_CONDUCT.md).
