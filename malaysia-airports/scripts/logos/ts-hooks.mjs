/**
 * Module hooks that let a plain Node script (Node 22.18 or later, which strips TypeScript types
 * itself) import this app's TypeScript modules, such as src/content/logos.ts:
 *   - `@/…` resolves to `src/…` (the tsconfig path alias);
 *   - an extensionless relative or aliased path tries `.ts`, `.tsx` and `/index.ts`;
 *   - a static asset import (`.svg`, `.png`) becomes its absolute file path, standing in for the
 *     `{ src }` object Next.js gives it.
 * Registered by `register-ts.mjs`: `node --import ./scripts/logos/register-ts.mjs script.mjs`.
 */
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const ASSET = /\.(svg|png)$/i;

function candidates(path) {
  return [path, `${path}.ts`, `${path}.tsx`, join(path, 'index.ts')];
}

export async function resolve(specifier, context, next) {
  let base = null;
  if (specifier.startsWith('@/')) base = join(SRC, specifier.slice(2));
  else if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:')) base = join(dirname(fileURLToPath(context.parentURL)), specifier);
  if (base) {
    const found = candidates(base).find((path) => existsSync(path) && statSync(path).isFile());
    if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.startsWith('file:') && ASSET.test(url)) {
    return { format: 'module', source: `export default ${JSON.stringify(fileURLToPath(url))};`, shortCircuit: true };
  }
  return next(url, context);
}
