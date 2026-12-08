// Registers ts-hooks.mjs (see there). Usage: node --import ./scripts/logos/register-ts.mjs script.mjs
import { register } from 'node:module';

register('./ts-hooks.mjs', import.meta.url);
