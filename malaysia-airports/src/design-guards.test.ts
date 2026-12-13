/**
 * Design guards (round 14, spec 2.7 "Guard (T-9)", acceptance test T-T6): no ornament, serif or
 * mono class under `src/`. The owner's complaint was that short gold dashes before labels, gold
 * bars on the left edge of boxes and gold hairlines "make it look Claude generated"; spec 2.6
 * removed every one of them, and this test keeps them out.
 *
 * Each rule is checked against **class strings**: every string literal and template literal in
 * `src/**\/*.{ts,tsx}` (found with the TypeScript parser, so comments never count), split into
 * class tokens, each token split into its variants (`lg:`, `hover:`, `aria-[current]:`, `after:`)
 * and its utility. A rule that names two classes ("`rotate-45` with `bg-gold`") fails only when
 * both are in the same string, that is on the same element. Every hit is reported with its file
 * and line.
 *
 * Kept on purpose (spec 2.6, last row), and not matched: the journey timeline's current-step rail
 * and ring (a state), the guide hero's gold ring art (an illustration), gold-soft badges and
 * chips, the gold button, airport code pills and count badges.
 *
 * Polish X3: the left-edge rule covers every colour (a 3 px blue rule had survived on the airport's
 * notice card), with an explicit allowlist (`EDGE_BAR_ALLOWED`) for the timeline rails.
 *
 * **On for every run since step A7 (integration, both streams merged).** The whole of `src/` is
 * scanned; a path filter still narrows a run on demand, and the rule tests below always run:
 *
 *   DESIGN_GUARDS=stream-a npx vitest run src/design-guards.test.ts   Stream A's files (spec 9.1)
 *   DESIGN_GUARDS=all npx vitest run src/design-guards.test.ts        the whole of src/
 *   DESIGN_GUARDS='src/components/shell,!src/components/shell/panels.tsx' ...   any path prefixes:
 *       comma-separated, relative to the app folder, `!` excludes, the last matching entry wins.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/** Step A7 (integration, with Stream B merged) turned the whole-tree scan on for every run. */
const ENFORCED = true;

const APP = fileURLToPath(new URL('..', import.meta.url));
const SELF = 'src/design-guards.test.ts';

/* ------------------------------------------------------------------------------------------
 * Class strings
 * --------------------------------------------------------------------------------------- */

export interface ClassString {
  /** 1-based line of the literal's first character. */
  line: number;
  text: string;
}

/** Every string and template literal in a TypeScript or TSX source, with its line. Comments are not literals. */
export function classStrings(source: string, fileName = 'file.tsx'): ClassString[] {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
  const found: ClassString[] = [];
  const add = (node: ts.Node, text: string) => {
    found.push({ line: file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1, text });
  };
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      add(node, node.text);
    } else if (ts.isTemplateExpression(node)) {
      // A placeholder separates classes, as `${cond ? 'a' : 'b'}` does; the literals inside the
      // placeholders are visited on their own.
      add(node, [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(' '));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

interface Token {
  /** The whole token, as written (`lg:hover:border-gold`). */
  raw: string;
  /** Its variants, outermost first (`['lg', 'hover']`). */
  variants: string[];
  /** The utility without variants or the important mark (`border-gold`). */
  utility: string;
}

/** Splits `aria-[current=page]:after:bg-gold!` into variants and utility; colons inside brackets stay. */
export function parseToken(raw: string): Token {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index];
    if (char === '[' || char === '(') depth += 1;
    else if (char === ']' || char === ')') depth = Math.max(0, depth - 1);
    else if (char === ':' && depth === 0) {
      parts.push(raw.slice(start, index));
      start = index + 1;
    }
  }
  const utility = raw.slice(start).replace(/^!/, '').replace(/!$/, '');
  return { raw, variants: parts, utility };
}

const tokensOf = (text: string): Token[] => text.split(/\s+/).filter(Boolean).map(parseToken);

/* ------------------------------------------------------------------------------------------
 * Rules (spec 2.7, both paragraphs)
 * --------------------------------------------------------------------------------------- */

/** A gold background: `bg-gold`, `bg-gold-ink`, `bg-gold/60`, or an arbitrary value drawn in a gold token. */
const isGoldBg = (utility: string) => /^bg-gold(?![\w])|^bg-gold-|^bg-\[.*--color-gold/.test(utility);
const isGoldText = (utility: string) => /^text-gold(?:$|[-/])/.test(utility);
const has = (tokens: Token[], test: (token: Token) => boolean) => tokens.some(test);

export interface Rule {
  id: string;
  /** What it stands for, in the spec's words. */
  why: string;
  /** The offending tokens, or none. */
  match: (tokens: Token[]) => Token[];
  /** Explicit exceptions: a file and the class string's tokens that the spec keeps on purpose. */
  allow?: (file: string, tokens: Token[]) => boolean;
}

const single = (id: string, why: string, test: (utility: string, token: Token) => boolean): Rule => ({
  id,
  why,
  match: (tokens) => tokens.filter((token) => test(token.utility, token)),
});

const pair = (id: string, why: string, first: (token: Token) => boolean, second: (token: Token) => boolean): Rule => ({
  id,
  why,
  match: (tokens) => (has(tokens, first) && has(tokens, second) ? tokens.filter((token) => first(token) || second(token)) : []),
});

export const RULES: readonly Rule[] = [
  single('font-mono', 'Geist Mono is retired: times and codes use the sans family with tabular figures', (u) => u === 'font-mono'),
  single('font-serif', 'Fraunces is retired', (u) => u === 'font-serif'),
  single('font-display', 'Fraunces is retired (`font-display` was its alias)', (u) => u === 'font-display'),
  single('type-serif', 'the serif scale is retired: type-display-xl / md / sm', (u) => u.startsWith('type-serif-')),
  single('type-overline', 'the capitalised kicker is retired: type-eyebrow', (u) => u === 'type-overline'),
  single('rule-gold', 'the gold hairline utility is deleted', (u) => u === 'rule-gold'),
  single('reveal-rule', 'the gold rule draw animation is deleted', (u) => u === 'reveal-rule'),
  single('draw-in', 'the gold rule draw animation is deleted', (u) => u === 'draw-in'),
  single('after:bg-gold', 'no gold underline drawn with ::after (the current item uses ink)', (u, t) => t.variants.includes('after') && isGoldBg(u)),
  single('decoration-gold', 'no gold underline on links', (u) => /^decoration-gold/.test(u)),
  pair('rotate-45 + bg-gold', 'no gold diamond', (t) => t.utility === 'rotate-45', (t) => isGoldBg(t.utility)),
  // Covers the spec's `h-px w-[5-8]` with `bg-gold` (the dash before an eyebrow) and `h-px bg-gold` (a gold hairline).
  pair('h-px + bg-gold', 'no gold dash or hairline', (t) => t.utility === 'h-px', (t) => isGoldBg(t.utility)),
  pair('type-eyebrow + text-gold', 'eyebrows are never gold (ink-2, or on-midnight-dim on media)', (t) => t.utility === 'type-eyebrow', (t) => isGoldText(t.utility)),
  pair('border-t/b + border-gold', 'no gold section boundary', (t) => /^border-[tby]$/.test(t.utility), (t) => /^border-gold/.test(t.utility)),
  pair('border-l + gold', 'no gold bar on the left edge', (t) => /^border-[ls](?:$|-)/.test(t.utility) && !/^border-[ls]-gold/.test(t.utility), (t) => /^border-(?:[ls]-)?gold/.test(t.utility)),
  single('border-l-gold', 'no gold bar on the left edge', (u) => /^border-[ls]-gold/.test(u)),
  // Polish X3: the gold-only rules let a 3 px blue rule on the left of the airport's notice card
  // through (`flights/ops-status.tsx`), the same pattern in another colour. Any colour now: a left
  // (or start) border of 2 px or more that the right (or end) edge does not share.
  {
    id: 'left edge bar',
    why: 'no bar on the left edge of a box, in any colour (spec 2.6; polish X3): show a state with an icon and a label, or a full 1 px border',
    match: (tokens) => {
      const bars = tokens.filter((token) => isEdgeBar(token.utility));
      const bothSides = tokens.some((token) => /^border-(?:[re]|x)-(?:[2-8]|\[)/.test(token.utility));
      return bothSides ? [] : bars;
    },
    allow: (file, tokens) => EDGE_BAR_ALLOWED.some((entry) => entry.file === file && entry.tokens.every((name) => tokens.some((token) => token.raw === name))),
  },
];

/** `border-l-2`, `border-s-4`, `border-l-[3px]`, `border-l-[0.25rem]`: a left or start border of at least 2 px. */
function isEdgeBar(utility: string): boolean {
  const named = /^border-[ls]-([2-8])$/.exec(utility);
  if (named) return true;
  const arbitrary = /^border-[ls]-\[(\d+(?:\.\d+)?)(px|rem)\]$/.exec(utility);
  if (!arbitrary) return false;
  const px = Number(arbitrary[1]) * (arbitrary[2] === 'rem' ? 16 : 1);
  return px >= 2;
}

/**
 * The only left-edge lines the spec keeps (2.6, last row: the journey timeline's rail, a state),
 * matched by file and by the exact classes of the line. Nothing else may be added here without an
 * owner's decision in the fix log.
 */
const EDGE_BAR_ALLOWED: readonly { file: string; tokens: readonly string[]; why: string }[] = [
  { file: 'src/components/flights/journey-timeline.tsx', tokens: ['border-l-2', 'border-dotted'], why: 'the journey timeline\'s dotted rail to the next step (spec 2.6, kept)' },
  { file: 'src/components/ui/timeline.tsx', tokens: ['border-l-2', 'border-dotted'], why: 'the same dotted rail between the steps of the generic timeline (a w-px thread, not a box edge)' },
  {
    file: 'src/components/flights/flight-status-hero.tsx',
    tokens: ['@3xl:border-l-2', 'border-dashed'],
    why: 'the dashed perforation between the two halves of the flight card (border-t-2 across the top on phones); a divider, not a box edge. Recorded for the owner in round14-fix-shell.md',
  },
];

export interface Hit {
  file: string;
  line: number;
  rule: string;
  tokens: string;
}

export function scanSource(source: string, file: string): Hit[] {
  const hits: Hit[] = [];
  for (const { line, text } of classStrings(source, file)) {
    const tokens = tokensOf(text);
    for (const rule of RULES) {
      const matched = rule.match(tokens);
      if (matched.length > 0 && !rule.allow?.(file, tokens)) hits.push({ file, line, rule: rule.id, tokens: matched.map((token) => token.raw).join(' ') });
    }
  }
  return hits;
}

/* ------------------------------------------------------------------------------------------
 * Which files
 * --------------------------------------------------------------------------------------- */

/**
 * Stream B's paths (spec 9.1). Stream A owns everything else, including `flights/my-journey.tsx`.
 * `src/assets/logos/**` holds no TypeScript.
 */
const STREAM_B = [
  'src/components/flights',
  'src/lib/providers',
  'src/components/commerce',
  'src/app/[lang]/[airport]/flights',
  'src/app/[lang]/[airport]/shop-dine',
  'src/app/[lang]/[airport]/lounges',
  'src/app/[lang]/credits',
  'src/lib/i18n/features/flights.ts',
  'src/lib/i18n/features/commerce.ts',
  'src/lib/i18n/features/credits.ts',
  'src/content/logos.ts',
  'src/content/logos.generated.ts',
  'src/content/brand-marks.ts',
  'src/content/logos.test.ts',
  'src/lib/logos',
];

const PRESETS: Record<string, string[]> = {
  all: ['src'],
  'stream-a': ['src', ...STREAM_B.map((path) => `!${path}`), 'src/components/flights/my-journey.tsx'],
};

/** Expands a `DESIGN_GUARDS` value into ordered entries; the last entry that matches a file decides. */
export function pathFilter(spec: string): (file: string) => boolean {
  const entries = spec
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => PRESETS[entry] ?? [entry])
    .map((entry) => ({ exclude: entry.startsWith('!'), path: entry.replace(/^!/, '').replace(/\/+$/, '') }));
  const startIncluded = entries.every((entry) => entry.exclude);
  return (file) => {
    let included = startIncluded;
    for (const entry of entries) {
      if (file === entry.path || file.startsWith(`${entry.path}/`)) included = !entry.exclude;
    }
    return included;
  };
}

function sourceFiles(): string[] {
  return (readdirSync(`${APP}src`, { recursive: true }) as string[])
    .map((path) => `src/${path.split('\\').join('/')}`)
    .filter((path) => /\.tsx?$/.test(path) && path !== SELF)
    .sort();
}

const requested = process.env.DESIGN_GUARDS?.trim();
const scanSpec = requested || (ENFORCED ? 'all' : '');

/* ------------------------------------------------------------------------------------------
 * Tests
 * --------------------------------------------------------------------------------------- */

const rulesHit = (code: string) => scanSource(code, 'fixture.tsx').map((hit) => hit.rule);

describe('design guards: the rules (always on)', () => {
  it('catches every ornament the spec removed, as it was written in round 13', () => {
    const cases: [string, string][] = [
      ['<span className="font-mono tabular-nums">MH 2610</span>', 'font-mono'],
      ["cn('type-display-sm mt-3 font-display italic')", 'font-display'],
      ['<p className="font-serif">x</p>', 'font-serif'],
      ["cn(feature ? 'type-serif-xl' : 'type-serif-lg')", 'type-serif'],
      ['<p className="type-overline mb-4 text-ink-2">x</p>', 'type-overline'],
      ['<span aria-hidden="true" className="rule-gold absolute inset-x-0 top-0" />', 'rule-gold'],
      ['<span className="reveal-rule h-px w-7 bg-gold" />', 'reveal-rule'],
      ['<span className="draw-in h-px w-8 bg-gold-bright" />', 'draw-in'],
      // The header navigation's and the corporate tabs' current-item underline (spec 2.6, revised rows).
      ["'aria-[current]:after:absolute aria-[current]:after:h-0.5 aria-[current]:after:bg-gold-ink'", 'after:bg-gold'],
      ["'figures ? type-display-md after:mt-3 after:block after:h-0.5 after:w-8 after:bg-gold'", 'after:bg-gold'],
      ["const LINK = 'underline hover:decoration-gold-bright';", 'decoration-gold'],
      ['<span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-gold-bright" />', 'rotate-45 + bg-gold'],
      ['<span aria-hidden="true" className="h-px w-5 bg-gold" />', 'h-px + bg-gold'],
      ['<span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gold/60" />', 'h-px + bg-gold'],
      ['<span className="h-px bg-[linear-gradient(90deg,transparent,var(--color-gold)_30%,transparent)]" />', 'h-px + bg-gold'],
      ['<h2 className="type-eyebrow mb-4 text-gold-ink">x</h2>', 'type-eyebrow + text-gold'],
      ['<p className="type-eyebrow flex text-gold-bright">x</p>', 'type-eyebrow + text-gold'],
      ["const TONES = { ivory: 'bg-ivory border-t border-gold/35' };", 'border-t/b + border-gold'],
      ["'lg:-ml-px lg:border-l-2 lg:border-transparent lg:hover:border-gold lg:hover:text-ink'", 'border-l + gold'],
      ['<div className="border-l-4 border-l-gold-ink" />', 'border-l-gold'],
      // Polish X3: the airport overview's notice card, as round 14 left it (a blue rule), and the other spellings.
      ["'flex min-w-0 flex-col gap-2 rounded-xl border-l-[3px] bg-surface py-4 pr-4 pl-4 shadow-sm', warning ? 'border-l-warning-border' : 'border-l-info-border'", 'left edge bar'],
      ['<div className="border-l-2 border-primary pl-4">quote</div>', 'left edge bar'],
      ['<div className="sm:border-s-4 border-line-strong" />', 'left edge bar'],
      ['<div className="border-l-[0.25rem] border-info-border" />', 'left edge bar'],
      ['<aside className="hover:border-l-8 border-critical-border" />', 'left edge bar'],
    ];
    for (const [code, rule] of cases) expect(rulesHit(code), code).toContain(rule);
  });

  it('keeps what marks a thing, not a label (spec 2.5, 2.6 last row), and the replacements', () => {
    const kept = [
      // The gold button, gold-soft badges and chips, code pills and count badges.
      "gold: 'bg-gold text-on-gold shadow-sm hover:bg-gold-hover hover:shadow-md'",
      "gold: 'border-gold bg-gold-soft text-gold-ink'",
      '<span className="type-data-xs absolute top-1 right-0.5 flex h-4.5 min-w-4.5 rounded-pill bg-gold px-1 font-bold text-on-gold">3</span>',
      '<span className="type-caption flex size-9 rounded-xl bg-gold-soft font-semibold text-gold-ink">KUL</span>',
      // The journey timeline's current-step rail (its dotted rail is on the allowlist: see the polish X3
      // test below) and the guide hero's ring (kept on purpose).
      "current ? 'w-0.5 bg-[linear-gradient(to_bottom,var(--color-gold),var(--color-line-control))]' : 'w-px bg-line-strong'",
      '<span className="absolute inset-5 rounded-full border border-gold/50" />',
      // A full outline, a hairline divider, a one-sided border on both edges, and 1 px on the left.
      "'rounded-xl border bg-surface p-4 border-warning-border'",
      '<li className="border-l border-line pl-4">x</li>',
      '<div className="border-x-2 border-l-2 border-line" />',
      // What replaced the ornaments.
      "'aria-[current]:after:h-0.5 aria-[current]:after:bg-ink forced-colors:aria-[current]:after:bg-[CanvasText]'",
      '<p className="type-eyebrow mb-2 text-ink-2">x</p>',
      '<span className="absolute inset-x-0 top-0 border-t border-[rgb(255_255_255/0.12)]" />',
      "const LINK = 'underline decoration-transparent hover:decoration-current';",
      // A CSS custom property and words that merely contain a banned name.
      '`::before{font-family:var(--font-mono);font-variant-numeric:tabular-nums}`',
      "'route-draw withdraw-in network-route'",
      // A comment is not a class string.
      "// was: <span className=\"h-px w-7 bg-gold\" />\nexport const x = 1;",
      '/* rule-gold, reveal-rule and draw-in are gone */ export const y = 2;',
    ];
    for (const code of kept) expect(rulesHit(code), code).toEqual([]);
  });

  it('allows only the left-edge lines the spec keeps, in their own files (polish X3)', () => {
    const rail = "gone ? 'w-0.5 bg-ink-3' : 'border-l-2 border-dotted border-line-control'";
    expect(scanSource(rail, 'src/components/flights/journey-timeline.tsx')).toEqual([]);
    // The same classes anywhere else are a bar on a box.
    expect(scanSource(rail, 'src/components/home/home-sections.tsx').map((hit) => hit.rule)).toEqual(['left edge bar']);
    // A solid bar in the timeline's file is not the rail.
    expect(scanSource("'border-l-2 border-primary'", 'src/components/flights/journey-timeline.tsx').map((hit) => hit.rule)).toEqual(['left edge bar']);
  });

  it('reads template literals and reports the line of each hit', () => {
    const code = ['const a = 1;', 'const chip = `${base} font-mono`;', '', "const b = cn(open && 'rule-gold');"].join('\n');
    expect(scanSource(code, 'fixture.ts')).toEqual([
      { file: 'fixture.ts', line: 2, rule: 'font-mono', tokens: 'font-mono' },
      { file: 'fixture.ts', line: 4, rule: 'rule-gold', tokens: 'rule-gold' },
    ]);
  });

  it('splits variants outside brackets only', () => {
    expect(parseToken('aria-[current=page]:after:bg-gold!')).toEqual({ raw: 'aria-[current=page]:after:bg-gold!', variants: ['aria-[current=page]', 'after'], utility: 'bg-gold' });
    expect(parseToken('[@media(max-height:46rem)]:hidden').variants).toEqual(['[@media(max-height:46rem)]']);
  });

  it("the stream-a filter keeps Stream A's files and drops Stream B's (spec 9.1)", () => {
    const keep = pathFilter('stream-a');
    for (const file of ['src/components/shell/site-footer.tsx', 'src/components/flights/my-journey.tsx', 'src/app/[lang]/[airport]/page.tsx', 'src/lib/i18n/en.ts', 'src/lib/motion/reveal.tsx']) {
      expect(keep(file), file).toBe(true);
    }
    for (const file of ['src/components/flights/flight-row.tsx', 'src/components/commerce/category-art.tsx', 'src/app/[lang]/[airport]/shop-dine/page.tsx', 'src/lib/i18n/features/flights.ts', 'src/app/[lang]/credits/page.tsx']) {
      expect(keep(file), file).toBe(false);
    }
    const custom = pathFilter('src/components/shell,!src/components/shell/panels.tsx');
    expect([custom('src/components/shell/site-header.tsx'), custom('src/components/shell/panels.tsx'), custom('src/components/home/home-sections.tsx')]).toEqual([true, false, false]);
    expect(pathFilter('!src/components/commerce')('src/components/home/home-sections.tsx')).toBe(true);
  });
});

describe.skipIf(!scanSpec)(`design guards: T-T6, no ornament, serif or mono class under src/ (${scanSpec || 'off'})`, () => {
  it('finds none', () => {
    const keep = pathFilter(scanSpec);
    const files = sourceFiles().filter(keep);
    // A filter that selects nothing would pass for the wrong reason.
    expect(files.length).toBeGreaterThan(50);
    const hits = files.flatMap((file) => scanSource(readFileSync(`${APP}${file}`, 'utf8'), file));
    const report = hits.map((hit) => `${hit.file}:${hit.line}  ${hit.rule}  (${hit.tokens})`);
    expect(report, `${files.length} files scanned`).toEqual([]);
  });
});
