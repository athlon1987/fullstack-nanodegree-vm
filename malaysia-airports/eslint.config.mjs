import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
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
