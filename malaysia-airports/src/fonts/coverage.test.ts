/**
 * Round 14 (T-T3, T-T9): the Inter subset covers every character the site's content and
 * dictionaries use, and carries its licence. `scripts/fonts/subset-inter.py` writes the font and
 * `inter-coverage.json`; this test reads both, so a new character in a notice or a dictionary
 * that the font cannot draw fails here instead of falling back silently in a heading.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import coverage from './inter-coverage.json';

const FONTS = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(FONTS, '..');
const SCAN_DIRS = ['content', 'lib/i18n'];
const SCAN_SUFFIXES = new Set(['.ts', '.tsx', '.json']);

/**
 * Characters accepted from the fallback font, each with its reason. Anything else used in the
 * content or the dictionaries must be in the subset (re-run the subset script to add it).
 */
const ALLOWED_FROM_FALLBACK: Record<string, string> = {
  // `[̀-ͯ]` in src/content/places/index.ts: the end of a regular-expression range that
  // strips combining accents for matching. Never displayed.
  'U+036F': 'regular-expression range end, never displayed',
  // A photographer's name in Persian script in a photo credit (src/content/images.ts), shown on
  // the credits page in the system's Arabic font. Inter has no Arabic.
  'U+0627': 'photo credit name in Persian script',
  'U+0641': 'photo credit name in Persian script',
  'U+0645': 'photo credit name in Persian script',
  'U+0646': 'photo credit name in Persian script',
  'U+06CC': 'photo credit name in Persian script',
};

const label = (cp: number) => `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;

/** The same rule as the subset script: /* *\/ blocks and whole-line // comments are not text. */
function stripComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');
}

/** Code points in `text` that are neither covered nor allowed (tabs and line breaks ignored). */
function uncovered(text: string, covered: ReadonlySet<number>, allowed: ReadonlySet<string>): string[] {
  const out = new Set<string>();
  for (const ch of stripComments(text)) {
    if (ch === '\n' || ch === '\r' || ch === '\t') continue;
    const cp = ch.codePointAt(0)!;
    if (!covered.has(cp) && !allowed.has(label(cp))) out.add(label(cp));
  }
  return [...out].sort();
}

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const file = path.join(dir, entry);
    if (statSync(file).isDirectory()) sourceFiles(file, out);
    else if (SCAN_SUFFIXES.has(path.extname(entry)) && !entry.includes('.test.')) out.push(file);
  }
  return out;
}

const covered = new Set<number>(coverage.codePoints);
const allowed = new Set(Object.keys(ALLOWED_FROM_FALLBACK));

describe('Inter subset coverage (T-T3)', () => {
  it('keeps every printable ASCII character and the typographic punctuation the copy uses', () => {
    for (let cp = 0x20; cp <= 0x7e; cp++) expect(covered.has(cp), label(cp)).toBe(true);
    for (const ch of '·–—‘’“”…€éçöü') expect(covered.has(ch.codePointAt(0)!), ch).toBe(true);
  });

  it('flags a character the subset does not have', () => {
    expect(uncovered("title: 'Gate → 12'", covered, allowed)).toEqual(['U+2192']);
    expect(uncovered("// Gate → 12\n/* ≤ */ title: 'Gate 12'", covered, allowed)).toEqual([]);
  });

  it('covers every character used in src/content and src/lib/i18n', () => {
    const files = SCAN_DIRS.flatMap((dir) => sourceFiles(path.join(SRC, dir)));
    expect(files.length).toBeGreaterThan(20);
    const missing: string[] = [];
    for (const file of files) {
      for (const cp of uncovered(readFileSync(file, 'utf8'), covered, allowed)) missing.push(`${cp} in ${path.relative(SRC, file)}`);
    }
    expect(missing).toEqual([]);
  });

  it('allows from the fallback only characters the source font really lacks', () => {
    for (const cp of Object.keys(ALLOWED_FROM_FALLBACK)) expect(coverage.notInSource).toContain(cp);
  });
});

describe('Inter subset file and licence (T-T9)', () => {
  it('is the file the subset script described', () => {
    const font = readFileSync(path.join(FONTS, 'inter-latin-wght-normal.woff2'));
    expect(font.subarray(0, 4).toString('latin1')).toBe('wOF2');
    expect(font.length).toBe(coverage.output.bytes);
    expect(createHash('sha256').update(font).digest('hex')).toBe(coverage.output.sha256);
    // Spec 7.3: one font file of about 43 KB (plus or minus 2 KB).
    expect(font.length).toBeGreaterThan(41 * 1024);
    expect(font.length).toBeLessThan(45 * 1024);
    expect(coverage.axes).toEqual([{ tag: 'wght', min: 100, max: 900 }]);
    expect(coverage.layoutFeatures.kept).toContain('tnum');
  });

  it('carries name IDs 0, 13 and 14 naming the SIL Open Font License 1.1', () => {
    expect(coverage.licence.nameId0).toMatch(/Copyright 2016 The Inter Project Authors/);
    expect(coverage.licence.nameId13).toMatch(/SIL Open Font License, Version 1\.1/);
    expect(coverage.licence.nameId14).toMatch(/openfontlicense\.org/);
  });

  it('ships the licence text beside the font', () => {
    const text = readFileSync(path.join(FONTS, 'OFL-Inter.txt'), 'utf8');
    expect(text).toMatch(/Copyright 2016 The Inter Project Authors/);
    expect(text).toMatch(/SIL OPEN FONT LICENSE Version 1\.1/);
  });
});
