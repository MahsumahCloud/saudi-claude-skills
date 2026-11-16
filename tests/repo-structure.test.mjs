// Structural checks that stand in for `claude plugin validate` in CI:
// manifests parse, every skill has a well-formed SKILL.md and an Arabic mirror,
// and regulatory skills carry the "verify with the official source" notice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = join(root, 'skills');
const skills = readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory());

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

test('plugin.json and marketplace.json are valid and consistent', () => {
  const plugin = JSON.parse(readFileSync(join(root, '.claude-plugin/plugin.json'), 'utf8'));
  const market = JSON.parse(readFileSync(join(root, '.claude-plugin/marketplace.json'), 'utf8'));
  assert.match(plugin.name, /^[a-z0-9-]+$/);
  assert.match(market.name, /^[a-z0-9-]+$/);
  assert.ok(market.owner && market.owner.name);
  const entry = market.plugins.find((p) => p.name === plugin.name);
  assert.ok(entry, 'marketplace lists the plugin');
  assert.equal(entry.source, './');
  assert.equal(entry.version, plugin.version);
});

test('there are seven skills', () => {
  assert.deepEqual(skills.sort(), [
    'arabic-code-review', 'arabic-copywriting', 'arabic-rtl-ui', 'hijri-dates',
    'saudi-pdpl-review', 'saudi-validators', 'zatca-einvoicing-guide',
  ]);
});

for (const name of skills) {
  test(`skill ${name}: SKILL.md frontmatter and Arabic mirror`, () => {
    const md = readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8');
    const fm = frontmatter(md);
    assert.ok(fm, 'has YAML frontmatter');
    assert.deepEqual(Object.keys(fm).sort(), ['description', 'name']);
    assert.equal(fm.name, name, 'name matches folder');
    assert.ok(fm.description.length >= 100 && fm.description.length <= 1024, `description length ${fm.description.length}`);
    assert.match(fm.description, /Use when/);
    assert.match(md, /SKILL\.ar\.md/, 'links to the Arabic version');
    const ar = join(skillsDir, name, 'SKILL.ar.md');
    assert.ok(existsSync(ar), 'SKILL.ar.md exists');
    const arText = readFileSync(ar, 'utf8');
    assert.ok(!arText.startsWith('---'), 'Arabic mirror has no frontmatter (not a second skill)');
    assert.match(arText, /[؀-ۿ]/, 'Arabic mirror contains Arabic');
  });
}

for (const name of ['zatca-einvoicing-guide', 'saudi-pdpl-review', 'saudi-validators']) {
  test(`regulatory skill ${name} cites official sources and says to verify`, () => {
    const md = readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8');
    assert.match(md, /verify with the official source/i);
    assert.match(md, /https:\/\/(zatca|dgp\.sdaia|rulebook\.sama|www\.cst|spa|www\.spa)\.gov\.sa/);
    const ar = readFileSync(join(skillsDir, name, 'SKILL.ar.md'), 'utf8');
    assert.match(ar, /(التحقق|تحقّق|تحقق) من المصدر الرسمي/);
  });
}

test('no internal hosts, secrets or company product code', () => {
  const bad = [/mahsumah\.com/i, /ccos\.mahsumaah/i, /\b(?:sk|pk)_(?:live|test)_[A-Za-z0-9]{8,}/, /BEGIN (?:RSA |EC )?PRIVATE KEY/, /\b80\.238\.\d+\.\d+\b/];
  const walk = (d) => readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    if (f === '.git' || f === 'node_modules') return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  for (const file of walk(root).filter((f) => /\.(md|mjs|py|json|svg|yml)$/.test(f))) {
    if (file.endsWith('repo-structure.test.mjs')) continue;
    const text = readFileSync(file, 'utf8');
    for (const re of bad) assert.doesNotMatch(text, re, `${file} matches ${re}`);
  }
});
