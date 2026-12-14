import type { CSSProperties } from 'react';
import type { Translator } from '@/lib/i18n/translate';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { Reveal } from '@/lib/motion';
import type { GuideIndexGroup } from './guide-views.server';

/**
 * Long Malay words that do not fit a phone tile's line at 14 px (or a 1440 tile at 17 px), with a soft
 * hyphen (U+00AD) where they may break. It is not part of the accessible name.
 */
const SOFT_HYPHENS: Readonly<Record<string, string>> = {
  Ketidakupayaan: 'Ketidak­upayaan',
};

function withSoftHyphens(label: string): string {
  return label.replace(/\p{L}+/gu, (word) => SOFT_HYPHENS[word] ?? word);
}

/**
 * The Travel guides index (round 15, spec 3.18): 12 equal compact tiles, each an icon, the guide's
 * name in reserved lines and its number of steps, under 4 small headings (the Travel guides menu's
 * columns, and "Changing planes" with "Transit at KLIA"). Phones: 3 columns per group. From 64rem the
 * groups share one 7-column grid (5 + 2, then 4 + 1), so all 12 tiles are on the first screen at 1440.
 *
 * Each tile is one link named by its visible words ("Departing 6 steps"). A server component: no JavaScript.
 */
export function GuideTiles({ groups, t }: { groups: readonly GuideIndexGroup[]; t: Translator }) {
  return (
    <div className="guides-index" data-block="guides">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`guides-${group.id}`} className="guides-group" style={{ '--guides-span': group.tiles.length } as CSSProperties}>
          <h2 id={`guides-${group.id}`} className="guides-group-title">
            {group.title}
          </h2>
          {/* Round 14 Reveal (spec 3.1): a group wholly below the fold rises in when scrolled to; one already
              in the window is left as it is (all of them at 1440). */}
          <Reveal as="ul" stagger className="guides-tiles" data-tile-grid="">
            {group.tiles.map((tile) => {
              const steps = tile.steps ? t.count('guidePages.hub.steps', tile.steps) : '';
              const shown = withSoftHyphens(tile.label);
              return (
                <li key={tile.key}>
                  {/* Named by its visible words, "Departing 6 steps" (WCAG 2.5.3). No aria-label: a soft hyphen in the
                      text is not part of the computed name, and an aria-label would no longer contain the visible
                      text (axe label-content-name-mismatch). */}
                  <LocaleLink href={tile.href} className="tile guide-tile" data-guide-tile={tile.key}>
                    <Icon name={tile.icon} strokeWidth={1.75} className="tile-icon size-(--tile-icon)" />
                    <span className="tile-name guide-tile-name">
                      <span>{shown}</span>
                    </span>
                    <span className="guide-tile-steps">{steps}</span>
                  </LocaleLink>
                </li>
              );
            })}
          </Reveal>
        </section>
      ))}
    </div>
  );
}
