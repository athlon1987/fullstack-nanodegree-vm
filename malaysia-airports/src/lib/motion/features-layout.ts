/**
 * The full feature set for `RouteMotion features="layout"` (the shops directory): everything in
 * `features-animation.ts` plus layout animation (`layout`, `LayoutGroup`) and drag. Loaded in its own
 * chunk after hydration, never in first-load JavaScript (spec 7.2 item 2, 7.3). Only
 * `route-motion.tsx` imports it.
 */
import { domMax } from 'motion/react';

export default domMax;
