'use client';

import { memo, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Reveal } from '@/lib/motion';
import { AnimatePresence, EASE_OUT, LayoutGroup, RouteMotion, SPRING_LAYOUT, m, prefersReducedMotion, useMotionReady } from '@/lib/motion/client';
import { GRID_CLASS, GroupFrame, GroupHeading, TILE_ITEM_CLASS, type GroupsProps } from './directory-groups';
import { OutletTile } from './outlet-tile';

/**
 * The directory's glide (B6, spec 7.4), in a chunk of its own (polish X2). `outlet-directory.tsx`
 * loads it only once a result has at most `GLIDE_LIMIT` tiles and motion is allowed, the only time a
 * change can glide; above it the plain groups are shown and no Motion code is fetched. So the
 * directory's first load carries no Motion components, and Motion's layout features (`domMax`) are
 * fetched only for a reader whose result is small (they used to load on every visit).
 *
 * When a filter, the kind, the terminal or the search changes between two small results, tiles that
 * stay glide to their new places (spring 380/38), new tiles fade and scale in from 0.96 (200 ms) and
 * leaving tiles fade out (150 ms). Plays once (spec 7.5 rule 6, polish X2):
 *
 * - Motion measures a tile only when `changeCount` (the reader's changes) moves (`layoutDependency`),
 *   never on another render. A render while `<Activity>` hid the route (an external store, the
 *   clock) used to measure the hidden, unlaid-out tiles, and showing the route again glided every
 *   tile 150 to 600 px into place.
 * - A tile's entry is a Web Animation decided when it mounts and guarded by a flag that survives the
 *   route being hidden (as the board's rows, `BoardRowItem`), not Motion's `initial`, which Motion
 *   replays when `<Activity>` shows the route again.
 */
export interface DirectoryGlideProps extends GroupsProps {
  /** The change in progress glides (both results small, the reader's own change, motion allowed). */
  glide: boolean;
  /** How many changes the reader has made: Motion measures the tiles only when it moves. */
  changeCount: number;
}

export default function DirectoryGlide(props: DirectoryGlideProps) {
  return (
    <RouteMotion features="layout">
      <GlideGroups {...props} />
    </RouteMotion>
  );
}

/** Leaving tiles and groups: fade out, or go at once when the change does not glide. */
const EXIT_VARIANTS = {
  exit: (glide: boolean) => ({ opacity: 0, transition: { duration: glide ? 0.15 : 0, ease: EASE_OUT } }),
};
const LAYOUT_TRANSITION = { layout: SPRING_LAYOUT };
/** A new tile's fade and scale (spec 7.4: 200 ms). */
const ENTER_MS = 200;

/**
 * Every tile and group is an `m.li` / `m.div` with `layout="position"` in `AnimatePresence` under
 * one `LayoutGroup` (Motion needs the place before a change to glide from it).
 */
const GlideGroups = memo(function GlideGroups({ groups, glide, changeCount, showTerminal, defaultProvenance }: DirectoryGlideProps) {
  const enter = useMotionReady() && glide;
  return (
    <LayoutGroup>
      <div className="flex flex-col gap-10">
        <AnimatePresence initial={false} mode={glide ? 'popLayout' : 'sync'} custom={glide}>
          {groups.map((group) => (
            <m.div
              key={group.id}
              data-directory-group={group.id}
              layout="position"
              layoutDependency={changeCount}
              transition={LAYOUT_TRANSITION}
              initial={false}
              exit="exit"
              variants={EXIT_VARIANTS}
              className="relative"
            >
              <GroupFrame group={group}>
                <GroupHeading group={group} />
                <Reveal as="ul" stagger data-proportion="directory" className={GRID_CLASS}>
                  <AnimatePresence initial={false} mode={glide ? 'popLayout' : 'sync'} custom={glide}>
                    {group.items.map((item) => (
                      <TileItem key={item.id} enter={enter} changeCount={changeCount}>
                        <OutletTile outlet={item} showTerminal={showTerminal} defaultProvenance={defaultProvenance} />
                      </TileItem>
                    ))}
                  </AnimatePresence>
                </Reveal>
              </GroupFrame>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
});

/**
 * A tile's list item. It enters (fades and scales in from 0.96, 200 ms) only when it mounts during a
 * change that glides, with motion allowed: decided at mount, played once in its life (the flag
 * survives `<Activity>` hiding the route; the effect runs again when the route is shown and finds it
 * set). `scale`, not `transform`, so the entry never fights Motion's layout transform.
 */
function TileItem({ enter, changeCount, children }: { enter: boolean; changeCount: number; children: ReactNode }) {
  const [entry] = useState(enter);
  const ref = useRef<HTMLLIElement>(null);
  const played = useRef(false);
  useLayoutEffect(() => {
    if (!entry || played.current) return;
    played.current = true;
    const item = ref.current;
    if (!item || typeof item.animate !== 'function' || prefersReducedMotion()) return;
    item.animate([{ opacity: 0, scale: '0.96' }, { opacity: 1, scale: '1' }], {
      duration: ENTER_MS,
      easing: `cubic-bezier(${EASE_OUT.join(', ')})`,
      fill: 'backwards',
    });
  }, [entry]);
  return (
    <m.li
      ref={ref}
      // Measured only when the reader changes something (see the module's doc).
      layout="position"
      layoutDependency={changeCount}
      transition={LAYOUT_TRANSITION}
      initial={false}
      exit="exit"
      variants={EXIT_VARIANTS}
      className={TILE_ITEM_CLASS}
    >
      {children}
    </m.li>
  );
}
