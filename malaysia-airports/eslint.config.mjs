import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Round 14 (spec 7.1, M-T1): one gateway for motion. Only `src/lib/motion/**` imports the `motion`
 * package, and only its `motion/react`, `motion/react-mini`, (single elements, by name)
 * `motion/react-m` and `motion/mini` entries (the last, A5: `Reveal`'s animator, loaded on demand
 * in reveal-animator.ts); everything else imports from `@/lib/motion`. `framer-motion` (the package
 * `motion` wraps) is never imported directly, and the `motion` component (47.8 KB) never at all:
 * inside `RouteMotion`'s strict `LazyMotion` it is `m`, assembled in src/lib/motion/components.ts.
 */
/** The elements `m` offers (src/lib/motion/components.ts): named imports of `motion/react-m`, never its namespace. */
const M_ELEMENTS = ['a', 'article', 'button', 'div', 'figure', 'h2', 'h3', 'img', 'li', 'ol', 'p', 'section', 'span', 'time', 'ul'];
const MOTION_OUTSIDE = 'Import motion from `@/lib/motion` (spec 7.1): only src/lib/motion/** imports the motion package.';
const MOTION_INSIDE = 'Inside src/lib/motion/** use `motion/react`, `motion/react-mini`, `motion/mini` or named elements of `motion/react-m` only (spec 7.1, A5).';
const motionGateway = [
  {
    name: 'motion-gateway/outside',
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'motion', message: MOTION_OUTSIDE },
            { name: 'framer-motion', message: MOTION_OUTSIDE },
          ],
          patterns: [{ group: ['motion/*', 'framer-motion/*'], message: MOTION_OUTSIDE }],
        },
      ],
    },
  },
  {
    name: 'motion-gateway/inside',
    files: ['src/lib/motion/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'motion', message: MOTION_INSIDE },
            { name: 'framer-motion', message: MOTION_INSIDE },
            {
              name: 'motion/react',
              importNames: ['motion', 'm'],
              message: 'Use `m` from ./components (spec 7.1, A4): the `motion` component throws inside the strict `LazyMotion`, and `m` from motion/react ships it whole (+59 KB) under Turbopack.',
            },
            {
              name: 'motion/react-m',
              allowImportNames: M_ELEMENTS,
              message: 'Import single elements by name from motion/react-m (A4): its namespace is 16.6 KB.',
            },
          ],
          patterns: [{ group: ['motion/*', '!motion/react', '!motion/react-mini', '!motion/react-m', '!motion/mini', 'framer-motion/*'], message: MOTION_INSIDE }],
        },
      ],
    },
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...motionGateway,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Isolated builds (NEXT_DIST_DIR=.next-<name>, docs/engineering/next16-notes.md) are output too.
    ".next-*/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Research and design artefacts: captured pages, probe scripts and static concept mock-ups.
    "docs/**",
    "test-results/**",
    "playwright-report/**",
  ]),
]);

export default eslintConfig;
