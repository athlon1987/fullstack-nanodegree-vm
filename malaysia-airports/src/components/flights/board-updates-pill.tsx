'use client';

/**
 * The board's "{n} updates · Refresh list" pill with its motion (spec 5.6 and 7.4): it drops 12 px
 * and fades in (240 ms) when a refresh has changes, and fades out (160 ms) once they are applied.
 *
 * Polish X1 (M-T9): a chunk of its own, loaded by `UpdatesPill` (board-motion.tsx) once the list
 * exists, never in the board's first load. It brings `RouteMotion features="animation"` (whose
 * `domAnimation` features follow after the browser's first idle moment, as before), `AnimatePresence`
 * and `m.div`, which nothing else on the board uses (the rows animate with Web Animations). Until it
 * arrives, and if it never does, `StaticUpdatesPill` shows the same button without motion; under
 * reduced motion (either setting) it appears and goes at once.
 */
import { AnimatePresence, DUR, EASE_OUT, RISE_ROW, RouteMotion, m, useMotionReady } from '@/lib/motion/client';
import { PILL_FRAME, UpdatesPillButton, type UpdatesPillProps } from './board-motion';

export default function MotionUpdatesPill(props: UpdatesPillProps) {
  return (
    <RouteMotion features="animation">
      <Pill {...props} />
    </RouteMotion>
  );
}

function Pill({ count, ...button }: UpdatesPillProps) {
  const ready = useMotionReady();
  return (
    // `initial={false}`: a pill already showing when this chunk arrives (the static one) stays put.
    <AnimatePresence initial={false}>
      {count > 0 ? (
        <m.div
          key="updates"
          className={PILL_FRAME}
          initial={ready ? { opacity: 0, y: -RISE_ROW } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={ready ? { opacity: 0, transition: { duration: DUR.crossfade } } : undefined}
          transition={{ duration: DUR.base, ease: EASE_OUT }}
        >
          <UpdatesPillButton {...button} />
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
