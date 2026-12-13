'use client';

import { cn } from '@/lib/cn';
import { useSavedJourney } from '@/lib/hooks';
import { useT } from '@/lib/i18n/client';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Kbd } from '@/components/ui/kbd';
import { Tooltip } from '@/components/ui/tooltip';
import { overlays, useOverlayOpen } from './overlay-store';

/** Number of things saved in "My journey" (flights, places and the parked-car note). */
export function useSavedCount(): number {
  const { journey } = useSavedJourney();
  return journey.flights.length + journey.places.length + (journey.parkedCar ? 1 : 0);
}

/** Opens the search palette. The shortcut is shown in the tooltip. */
export function SearchButton({ className }: { className?: string }) {
  const t = useT();
  const open = useOverlayOpen('search');
  return (
    <Tooltip
      side="bottom"
      content={
        <span className="inline-flex items-center gap-2">
          {t('search.label')} <Kbd>Ctrl K</Kbd>
        </span>
      }
    >
      <IconButton
        icon="search"
        label={t('search.open')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+K Meta+K"
        data-early-overlay="search"
        onClick={() => overlays.openSearch()}
        className={className}
      />
    </Tooltip>
  );
}

/** "My journey" with a count of saved items. */
export function JourneyLink({ className }: { className?: string }) {
  const t = useT();
  const count = useSavedCount();
  return (
    <LocaleLink
      href="/journey"
      aria-label={count > 0 ? t.count('shell.journey.count', count) : t('shell.journey.empty')}
      className={cn(
        'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors duration-fast hover:bg-fill',
        className,
      )}
    >
      <Icon name={count > 0 ? 'bookmark-check' : 'bookmark'} />
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="type-data-xs absolute top-1 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-pill bg-gold px-1 font-bold text-on-gold"
        >
          {count}
        </span>
      ) : null}
    </LocaleLink>
  );
}

/**
 * Opens the Menu sheet (round 15, spec 2.1): on desktop windows narrower than the four menus need
 * (60rem English, 70rem Malay); phones open it from the bottom bar.
 */
export function MenuButton({ className }: { className?: string }) {
  const t = useT();
  const open = useOverlayOpen('menu');
  return (
    <IconButton
      icon="menu"
      label={t('common.actions.openMenu')}
      aria-haspopup="dialog"
      aria-expanded={open}
      data-early-overlay="menu"
      onClick={() => overlays.openMenu()}
      className={className}
    />
  );
}
