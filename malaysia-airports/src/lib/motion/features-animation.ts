/**
 * The animation features for `RouteMotion features="animation"` (the flights board): `animate`,
 * `initial`, `exit`, variants, hover and tap, no layout. Loaded in its own chunk after hydration,
 * never in first-load JavaScript (spec 7.2 item 2, 7.3). Only `route-motion.tsx` imports it.
 */
import { domAnimation } from 'motion/react';

export default domAnimation;
