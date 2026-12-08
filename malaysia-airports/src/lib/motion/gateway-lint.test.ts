/**
 * M-T1 (spec 7.1): the motion gateway is enforced by ESLint. These fixtures are linted with the
 * project's own `eslint.config.mjs` under file names outside and inside `src/lib/motion/**`; a
 * fixture outside the folder that imports `motion/*` must be rejected.
 */
import { ESLint } from 'eslint';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const cwd = fileURLToPath(new URL('../../..', import.meta.url));
let eslint: ESLint;

beforeAll(() => {
  eslint = new ESLint({ cwd });
});

async function restricted(code: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((message) => message.ruleId === 'no-restricted-imports').map((message) => message.message);
}

const OUTSIDE = 'src/components/home/motion-fixture.tsx';
const INSIDE = 'src/lib/motion/motion-fixture.tsx';

describe('motion gateway (no-restricted-imports)', () => {
  it('rejects motion/* and framer-motion outside src/lib/motion/**', async () => {
    for (const code of [
      "import { m } from 'motion/react';\nexport const x = m;",
      "import { useAnimate } from 'motion/react-mini';\nexport const x = useAnimate;",
      "import { animate } from 'motion/mini';\nexport const x = animate;",
      "import { animate } from 'motion';\nexport const x = animate;",
      "import { motion } from 'framer-motion';\nexport const x = motion;",
      "export { m } from 'motion/react';",
    ]) {
      const messages = await restricted(code, OUTSIDE);
      expect(messages, code).toHaveLength(1);
      expect(messages[0]).toContain('@/lib/motion');
    }
  }, 30_000);

  it('accepts the gateway outside the folder', async () => {
    expect(await restricted("import { Reveal, m, DUR } from '@/lib/motion';\nexport const x = [Reveal, m, DUR];", OUTSIDE)).toEqual([]);
    expect(await restricted("import { RouteMotion, m, RISE_ROW } from '@/lib/motion/client';\nexport const x = [RouteMotion, m, RISE_ROW];", OUTSIDE)).toEqual([]);
  }, 30_000);

  it('inside the folder allows motion/react, motion/react-mini, motion/mini and named motion/react-m elements only, never the motion component', async () => {
    expect(
      await restricted(
        "import { LazyMotion, AnimatePresence } from 'motion/react';\nimport { useAnimate } from 'motion/react-mini';\nimport { animate } from 'motion/mini';\nimport { li, div } from 'motion/react-m';\nexport const x = [LazyMotion, AnimatePresence, useAnimate, animate, li, div];",
        INSIDE,
      ),
    ).toEqual([]);
    for (const code of [
      "import { motion } from 'motion/react';\nexport const x = motion;",
      // `m` from motion/react ships the whole motion component under Turbopack (A4: +59 KB).
      "import { m } from 'motion/react';\nexport const x = m;",
      "import * as everything from 'motion/react';\nexport const x = everything;",
      "import * as m from 'motion/react-m';\nexport const x = m;",
      "import { create } from 'motion/react-m';\nexport const x = create;",
      "import { animate } from 'motion';\nexport const x = animate;",
      "import { animate } from 'motion/dom';\nexport const x = animate;",
      "import { m } from 'framer-motion';\nexport const x = m;",
    ]) {
      expect(await restricted(code, INSIDE), code).toHaveLength(1);
    }
  }, 30_000);
});
