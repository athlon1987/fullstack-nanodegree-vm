'use client';

import { getAirport } from '@/content/airports';
import type { TerminalId } from '@/content/types';
import { cn } from '@/lib/cn';
import { Reveal } from '@/lib/motion';
import { useAirportContext, useJourneyMode } from '@/lib/hooks';
import { useT } from '@/lib/i18n/client';
import { QuickAction } from '@/components/common/quick-action';
import { hasSection, isSectionMissing, sectionHref } from '@/components/shell/sections';
import { useSectionAvailability } from '@/components/shell/shell-context';
import { JOURNEY_ACTIONS, actionHintKey, actionTitleKey } from './journey-actions';

export interface ModeQuickActionsProps {
  /**
   * Fix the actions to this airport (airport pages): only actions whose section exists there are
   * shown. Omit it on network pages: links follow the remembered airport, or lead to the
   * section's network page when none is set (round 10; before, the airport chooser).
   */
  airport?: string;
  terminal?: TerminalId;
  /** `media`: glass tiles over the home hero. Default: white tiles on the page. */
  tone?: 'default' | 'media';
  className?: string;
}

/**
 * Compact tiles for the first screen. On phones, and on short windows (720px-high laptops), the
 * one-line hint is hidden so that the whole first screen stays above the fold.
 */
const TILE =
  'w-full gap-1.5 p-2.5 sm:gap-2.5 sm:p-3.5 ' +
  'max-sm:[&_.type-body-sm]:hidden max-sm:[&_[data-emphasis-label]]:hidden max-sm:[&_.type-title-sm]:text-sm max-sm:[&_.type-title-sm]:leading-tight max-sm:[&_svg]:size-5 max-sm:[&_[data-action-badge]]:size-8 ' +
  'sm:[&_.type-title-sm]:text-base sm:[&_.type-title-sm]:leading-snug sm:[&_.type-body-sm]:text-xs ' +
  '[@media(max-height:50rem)]:[&_.type-body-sm]:hidden [&>svg]:hidden';

/**
 * Polish 1b (critique-redesign1b item 2): over the home photograph on a phone, each tile is a
 * compact pill (the icon beside the title) in one row that scrolls sideways, about 52 px tall
 * instead of two rows of 76 px tiles.
 */
const MEDIA_PHONE_TILE = 'max-sm:flex-row max-sm:items-center max-sm:gap-2 max-sm:rounded-pill max-sm:py-2 max-sm:pr-4 max-sm:pl-2 max-sm:whitespace-nowrap';

const LG_COLUMNS: Record<number, string> = { 1: 'lg:grid-cols-3', 2: 'lg:grid-cols-3', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' };

/**
 * Six quick actions, ordered and worded for the current journey mode. The first one is marked
 * "Start here".
 */
export function ModeQuickActions({ airport, terminal, tone = 'default', className }: ModeQuickActionsProps) {
  const t = useT();
  const { effectiveMode } = useJourneyMode();
  const context = useAirportContext();
  const availability = useSectionAvailability();
  const fixed = airport ? getAirport(airport) : undefined;
  const selection = fixed ? { airport: fixed.slug, terminal } : context.selection;
  const actions = JOURNEY_ACTIONS[effectiveMode].filter((action) => !fixed || hasSection(availability, fixed.slug, action.section));
  if (actions.length === 0) return null;

  const listProps = {
    'aria-label': t('home.actions.label'),
    'data-journey-mode': effectiveMode,
    'data-proportion': tone === 'media' ? undefined : 'quick-actions',
    className: cn(
      // Round 4 (layout package): on phones, three tiles a row only while each is wide enough (rem
      // follows the text size), so Malay titles and 125% text drop to two a row instead of breaking
      // mid-word. Polish X3: 6.25rem still split "Pengangkuta|n" at 390 px and "Penerbangan" at 360
      // (a 94 px title line for a 96 px word at 14/600); 8rem holds the longest title word, with
      // room for San Francisco's wider letters (two a row up to about 430 px, three from 440).
      // `grid-uniform` (spec 4.2): every row as tall as the tallest, so a two-line title in one row
      // no longer leaves the other row shorter (76 vs 93 px at 390).
      'grid-uniform grid-cols-3 gap-2 max-sm:grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] sm:gap-3',
      LG_COLUMNS[Math.min(actions.length, 6)],
      // Polish 1b (critique-redesign1b item 2): over the home photograph on a phone, one row that
      // scrolls sideways (from edge to edge, snapping to each tile) instead of two rows of three,
      // so the photograph keeps the top of the first screen.
      tone === 'media' &&
        'max-sm:-mx-gutter max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-gutter max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-gutter max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden',
      className,
    ),
  };
  const items = actions.map((action, index) => {
    // A section the chosen airport does not publish says so on the tile itself (the hint is
    // hidden on phones) and leads to its coming-soon page (round 10), not the overview (A-07).
    const missing = isSectionMissing(action.section, selection, availability) && context.airport;
    const title = t(actionTitleKey(action.copy));
    return (
      <li key={action.copy} className={cn('flex min-w-0', tone === 'media' && 'max-sm:shrink-0 max-sm:snap-start')}>
        <QuickAction
          icon={action.icon}
          title={missing ? t('shellExtras.comingSoon.navSuffix', { section: title, airport: context.airport!.shortName }) : title}
          hint={missing ? undefined : t(actionHintKey(action.copy))}
          href={sectionHref(action.section, selection, availability)}
          emphasis={index === 0 && !missing}
          emphasisLabel={t('home.actions.startHere')}
          tone={tone}
          /* Polish X3 (spec 4.2): on phones, where a tile is its badge and its title (the hint is
             hidden), the title keeps two lines, so every tile is the same and the titles line up.
             Not over the home photograph, where a phone tile is a one-line pill. */
          titleClassName={tone === 'media' ? undefined : 'max-sm:slot-2'}
          /* Compact tiles for the first screen: on phones the hint is hidden and the type is smaller. */
          className={cn(TILE, tone === 'media' && MEDIA_PHONE_TILE, missing && 'after:pointer-events-none after:absolute after:inset-1 after:rounded-[calc(var(--radius-2xl)-0.25rem)] after:border after:border-dashed after:border-current/45')}
        />
      </li>
    );
  });
  // Round 14 (spec 7.4, M-5 rule 1): over the home hero (`media`) the row is part of the hero, which
  // never animates in. On a page (the airport overview, below its header) the tiles settle into
  // place in turn as they scroll into view (`Reveal stagger`; left as they are when already in view).
  return tone === 'media' ? (
    <ul {...listProps}>{items}</ul>
  ) : (
    <Reveal as="ul" stagger {...listProps}>
      {items}
    </Reveal>
  );
}
