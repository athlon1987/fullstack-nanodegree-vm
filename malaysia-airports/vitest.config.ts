import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Unit tests: pure logic only (content validation, providers, flights, journey, parking,
 * transport, map, search, i18n, storage). Tests live next to the code as `*.test.ts` and run in
 * a Node environment. End-to-end tests are Playwright's job (`e2e/`).
 *
 * Round 14: a test that needs a DOM (the motion library's reduced-motion store and `Reveal`) opts in
 * with a `// @vitest-environment jsdom` comment at its top, and may be a `*.test.tsx`.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // `server-only` throws outside a React Server Components build; unit tests run server
      // modules directly, so they get an empty stand-in. The real guard still applies to builds.
      'server-only': fileURLToPath(new URL('./src/lib/testing/server-only.ts', import.meta.url)),
      // `next/root-params` is likewise replaced by the compiler (round 2: `I18nPageScope`).
      'next/root-params': fileURLToPath(new URL('./src/lib/testing/root-params.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    // Round 16: the build's default is no demonstration alert (`MA_DEMO_ALERT=off`); the alert tests
    // describe the demonstration itself, so they run in the round-15 `home` mode unless they stub it.
    env: { MA_DEMO_ALERT: 'home' },
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    exclude: ['node_modules', '.next', 'e2e'],
  },
});
