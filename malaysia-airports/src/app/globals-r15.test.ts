/**
 * Round 15 (S0.3, spec 7.3): the shared stylesheet's contract with streams A, B and C, frozen until
 * integration. The tokens, the cross-stream rules and the three stream layers are where the streams
 * expect them, and Tailwind 4 resolves the layers in place (at the end of the main stylesheet).
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { LOCAL_NAV_PAGE_TYPES, PAGE_TYPES } from '@/components/common/page-type-store';
import { OVERLAY_KINDS } from '@/components/common/test-attributes';
import { SCROLL_CHROME_STATES } from '@/components/shell/scroll-chrome-state';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'globals.css'), 'utf8');
/** The stylesheet without comments, so a rule cannot pass by being mentioned in prose. */
const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
const LAYERS = ['a', 'b', 'c'].map((stream) => `./styles/r15-${stream}.css`);

describe('the three stream layers', () => {
  it('are the last three statements of globals.css, in the order A, B, C, and exist', () => {
    const tail = rules.trim().split('\n').slice(-3).map((line) => line.trim());
    expect(tail).toEqual(LAYERS.map((path) => `@import '${path}';`));
    for (const path of LAYERS) expect(existsSync(join(here, path)), path).toBe(true);
  });

  it('Tailwind 4 resolves each one while compiling globals.css (inlined in place)', async () => {
    const { compile } = await import('@tailwindcss/node');
    const dependencies: string[] = [];
    const compiler = await compile(css, { base: here, onDependency: (path: string) => dependencies.push(path) });
    const output = compiler.build([]);
    for (const path of LAYERS) expect(dependencies, path).toContain(join(here, path));
    // The shared rules before the layers survive compilation (a cross-stream rule as a witness).
    expect(output).toContain('.switch-group');
    expect(output).not.toContain("@import './styles/r15-");
  }, 30_000);
});

describe('tokens (spec 7.3)', () => {
  const declared = (name: string, value: string) => new RegExp(`${name}:\\s*${value.replace(/[.()]/g, '\\$&')};`).test(rules);

  it('chrome heights: header 3.5rem / 3.75rem, local nav 3rem / 3.25rem, and the sticky stack', () => {
    expect(declared('--header-h', '3.5rem')).toBe(true);
    expect(declared('--header-h', '3.75rem')).toBe(true);
    expect(declared('--local-nav-h', '3rem')).toBe(true);
    expect(declared('--local-nav-h', '3.25rem')).toBe(true);
    expect(declared('--spacing-header', 'var(--header-h)')).toBe(true);
    expect(declared('--spacing-sticky', 'var(--sticky-stack)')).toBe(true);
    expect(rules).toMatch(/scroll-padding-top:\s*calc\(var\(--sticky-stack\) \+ var\(--sticky-extra\)/);
  });

  it('tiles: 88 px (106 px three-line) phone tiles, 112 px desktop tiles, 8 and 12 px gaps, the tile shadow', () => {
    for (const [name, value] of [
      ['--tile-h', '5.5rem'],
      ['--tile-h-3', '6.625rem'],
      ['--tile-h', '7rem'],
      ['--tile-h-3', '6.5rem'],
      ['--tile-gap', '0.5rem'],
      ['--tile-gap', '0.75rem'],
    ] as const) {
      expect(declared(name, value), `${name}: ${value}`).toBe(true);
    }
    expect(rules).toMatch(/--shadow-tile:/);
  });

  it('menu panel tokens', () => {
    for (const name of ['bg', 'shadow', 'pad-top', 'pad-bottom', 'col-gap', 'row', 'drop', 'backdrop', 'blur']) expect(rules).toMatch(new RegExp(`--menu-panel-${name}:`));
  });
});

describe('cross-stream rules (spec 7.3)', () => {
  it('scroll states: every state the component writes has a rule, and every local-nav page type is in the selectors', () => {
    for (const state of SCROLL_CHROME_STATES.filter((value) => value !== 'top')) expect(rules).toContain(`[data-scroll-chrome='${state}']`);
    for (const type of LOCAL_NAV_PAGE_TYPES) {
      expect(rules).toContain(`[data-page='${type}']`);
      expect(rules).toContain(`[data-page-type='${type}']`);
    }
    for (const type of PAGE_TYPES.filter((value) => !LOCAL_NAV_PAGE_TYPES.includes(value))) expect(rules).toContain(`[data-page='${type}']`);
  });

  it('moves the chrome with transforms only, and animates only when neither reduced-motion source is set', () => {
    expect(rules).toMatch(/html\[data-scroll-chrome='hidden'\] \[data-site-header\] \{\s*transform: translateY/);
    expect(rules).toMatch(/\[data-local-nav\] \{\s*transform: translateY/);
    const guard = "@media (prefers-reduced-motion: no-preference) {\n  html:not([data-motion='reduce'], [data-motion='reduced']) :is([data-site-header], [data-local-nav], [data-mobile-bar])";
    expect(rules).toContain(guard);
  });

  it('menus, panels and sheets: an enter and exit state for every overlay kind, transitions only under the motion guard', () => {
    for (const kind of OVERLAY_KINDS.filter((value) => value !== 'backdrop')) expect(rules).toContain(`[data-overlay='${kind}']`);
    expect(rules).toContain('@starting-style');
    const overlayTransition = rules.indexOf('transition-property: opacity, translate, display, overlay;');
    const lastGuardBefore = rules.lastIndexOf("@media (prefers-reduced-motion: no-preference) {\n  html:not([data-motion='reduce'], [data-motion='reduced']) [data-overlay]", overlayTransition);
    expect(overlayTransition).toBeGreaterThan(0);
    expect(lastGuardBefore).toBeGreaterThan(0);
  });

  it('shows a reveal group with scripting off, and hides the home-only alert strip elsewhere', () => {
    expect(rules).toMatch(/@media \(scripting: none\) \{\s*:where\(\[data-reveal-group\]\[hidden\]\)/);
    expect(rules).toContain("[data-alert-strip][data-alert-pages='home']");
  });

  it('the radio switch covers options 1 to 6', () => {
    for (let option = 1; option <= 6; option += 1) expect(rules).toContain(`.switch-group:has([data-switch-option='${option}']:checked) [data-switch-show]:not([data-switch-show~='${option}'])`);
  });

  it('the shared parts have their classes', () => {
    for (const name of ['.tile-grid', '.tile', '.tile-name', '.answer-list', '.answer-row', '.sources-disclosure']) expect(rules).toContain(`${name} {`);
  });
});
