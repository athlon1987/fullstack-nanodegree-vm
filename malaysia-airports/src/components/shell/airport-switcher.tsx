'use client';

import { Suspense, lazy, useEffect, useId, useRef } from 'react';
import { getAirport, localizeAirport } from '@/content/airports';
import { pick } from '@/content/values';
import { cn } from '@/lib/cn';
import { useAirportContext } from '@/lib/hooks';
import { useUrlPathname } from '@/lib/hooks/use-url';
import { useLang, useT } from '@/lib/i18n/client';
import { stripLocale } from '@/lib/locale';
import { airportName } from '@/lib/nav/site-tree';
import { retryingImport } from '@/lib/retrying-import';
import { AirportCode } from '@/components/common/airport-code';
import { Icon } from '@/components/ui/icon';
import { closeOverlay, overlays, useOverlayOpen } from './overlay-store';
import type { AirportSectionId } from './sections';
import { FIRST_PAINT_AIRPORT_ATTRIBUTES } from './first-paint-attributes';

/**
 * Stream B's Sections sheet (spec 2.3, LN-2), the same component as the airport local nav's. It is
 * loaded only once the button is in its "sections" state (an airport chosen, a page outside
 * `/[airport]`, known after hydration), so it stays out of every page's first-load script.
 */
const SectionsSheet = lazy(() => retryingImport(() => import('@/components/airport/sections-sheet')).then((module) => ({ default: module.SectionsSheet })));

/* ---- Trigger -------------------------------------------------------------------------------- */

export interface AirportSwitcherButtonProps {
  /**
   * `header`: the compact control in the site header.
   * `desk`: the large two-line selector on the search desk.
   * `row`: a full-width row for the phone menu.
   */
  variant?: 'header' | 'desk' | 'row';
  /** Continue to this section after choosing (the "choose an airport first" step). */
  then?: AirportSectionId;
  className?: string;
}

/** True on a page under `/[airport]` (hub, section, flight, outlet, meeting, coming-soon pages). */
export function isAirportPath(pathname: string): boolean {
  const [first] = pathname.split(/[?#]/)[0].split('/').filter(Boolean);
  return Boolean(first && getAirport(first));
}

/**
 * Opens the airport switcher. No airport is ever assumed: until the visitor chooses, the control
 * is a solid, clearly highlighted "Choose airport".
 */
export function AirportSwitcherButton({ variant = 'header', then, className }: AirportSwitcherButtonProps) {
  const t = useT();
  const lang = useLang();
  const { choice, selection, hydrated } = useAirportContext();
  const open = useOverlayOpen('airport');
  const sectionsOpen = useOverlayOpen('sections');
  const sectionsId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  // The path is known after hydration only (the header is shared by every page and prerendered).
  const pathname = useUrlPathname();
  const onAirportPage = pathname !== null && isAirportPath(stripLocale(pathname));
  const airport = choice ? getAirport(choice.airport) : undefined;
  // KLIA without a chosen terminal is just "KLIA": never imply Terminal 1.
  const terminal = selection?.terminal;
  const label = choice ? (terminal || !airport ? pick(choice.label, lang) : localizeAirport(airport, lang).shortName) : t('airportSwitcher.none');
  const unset = hydrated && !choice;
  // The first-paint script's airport facts (L-9, V4-08) bridge the time before this button knows the
  // path and the stored choice; once it renders its real state they would only go stale on the next
  // client navigation, so they are cleared.
  const settled = variant === 'header' && pathname !== null && hydrated;
  useEffect(() => {
    if (!settled) return;
    for (const name of FIRST_PAINT_AIRPORT_ATTRIBUTES) document.documentElement.removeAttribute(name);
    document.documentElement.style.removeProperty('--chosen-airport-label');
  }, [settled]);
  // The header row's `data-no-airport` (see `SiteHeader`) follows the stored choice once it is known.
  const headerVariant = variant === 'header';
  useEffect(() => {
    if (!headerVariant || !hydrated) return;
    buttonRef.current?.closest('[data-header-row]')?.toggleAttribute('data-no-airport', !choice);
  }, [headerVariant, hydrated, choice]);
  const common = {
    type: 'button' as const,
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': open,
    onClick: () => overlays.openAirportSwitcher(then),
  };

  if (variant === 'desk' || variant === 'row') {
    return (
      <button
        {...common}
        data-airport-switcher={variant}
        className={cn(
          'group flex w-full min-w-0 items-center gap-3 rounded-2xl border text-left transition-colors duration-fast',
          variant === 'desk' ? 'min-h-13 px-2.5 py-1.5' : 'min-h-16 px-3 py-2.5',
          unset ? 'border-gold bg-gold-soft text-ink shadow-xs hover:border-gold-hover' : 'border-line-control bg-surface text-ink hover:border-ink hover:bg-page-subtle',
          className,
        )}
      >
        <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', unset ? 'bg-gold text-on-gold' : 'bg-fill text-ink')}>
          <Icon name="map-pin" size="md" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="type-eyebrow block text-ink-2">{t('shell.switcher.eyebrow')}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="type-title-sm sm:text-lg">{label}</span>
            {choice ? <AirportCode code={choice.code} name={airport?.name} size="sm" className="text-ink-2" /> : null}
          </span>
        </span>
        <Icon name="chevrons-up-down" size="sm" strokeWidth={1.75} className="text-ink-3" />
      </button>
    );
  }

  // Round 15 (spec 2.3, AX-T10): three states. With none chosen, "Choose airport" with the gold edge
  // (once the stored choice has been read, so a remembered airport never flashes gold). On a page
  // under `/[airport]`, a quiet "Change": the local nav already names the airport and carries
  // Sections, so the airport is not named three times at the top and no two controls open the
  // Sections sheet (BU-6e). Elsewhere with an airport chosen, the airport ("KLIA", "KLIA · T1").
  const state: 'choose' | 'change' | 'sections' = onAirportPage ? 'change' : choice ? 'sections' : 'choose';
  const place = choice ? airportName(choice.airport, lang) : '';
  const placeLabel = terminal ? t('siteNav.airportButton.withTerminal', { airport: place, terminal }) : place;
  // Accessible names (AX-T10), each holding the words the button shows (WCAG 2.5.3, label in name):
  // "Change airport", "KLIA: sections and change airport". With none chosen the name is the visible
  // "Choose airport" itself: the spec's "Choose an airport" would not contain the words a speech
  // user reads on the button (axe: label-content-name-mismatch).
  const name = state === 'change' ? t('siteNav.airportButton.changeName') : state === 'sections' ? t('siteNav.airportButton.sectionsName', { airport: placeLabel }) : undefined;
  // With an airport chosen, off airport pages, the button opens that airport's Sections sheet (spec
  // 2.3, NV-T6), which ends with "Change airport ›" (the chooser). It hangs from the site header, the
  // positioned bar the sheet expects, across its full width; on phones it is modal. The other two
  // states open the chooser.
  const sections = state === 'sections' && Boolean(choice);
  const onClick = () => {
    if (!sections) overlays.openAirportSwitcher(then);
    else if (sectionsOpen) closeOverlay('sections');
    else overlays.openSections();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={sections ? sectionsOpen : open}
        aria-controls={sections ? sectionsId : undefined}
        aria-label={name}
        onClick={onClick}
        data-airport-switcher="header"
        data-airport-state={state}
        data-early-overlay={then || sections ? undefined : 'airport'}
        className={cn(
          // The mockups' `.apt`: a 40 px pill, 14 px semibold, pin and chevron at 16 px; `.apt.quiet`
          // (Change): 36 px, white, a 1 px line, medium weight, no chevron.
          'inline-flex max-w-full min-w-0 items-center gap-2 rounded-pill border pr-3.5 pl-3 text-left text-sm transition-colors duration-fast',
          state === 'change'
            ? 'min-h-9 border-line-strong bg-surface font-medium text-ink-2 hover:border-line-control hover:text-ink'
            : unset
              ? // Redesign round one (critique item 13, less gold): unset has a gold edge and a gold pin.
                'min-h-10 border-[1.5px] border-gold bg-gold-soft font-semibold text-ink hover:border-gold-ink hover:bg-fill-hover'
              : 'min-h-10 border-line-strong bg-surface font-semibold text-ink hover:border-line-control hover:bg-fill',
          className,
        )}
      >
        <Icon name="map-pin" size="sm" strokeWidth={2} data-airport-pin="" className={cn('shrink-0', state === 'change' ? 'text-ink-3' : unset ? 'text-gold-ink' : 'text-ink-2')} />
        {/* All three labels are always in the HTML and CSS shows the state's one: before hydration the
            header cannot know the path, so on an airport page `r15-a.css` shows "Change" from the page
            type marker, and the first paint is already final (no swap, no shift). */}
        {/* At 320 px and 125% text the header shows the logo's symbol alone to make room, and "Choose
            airport" wraps between words if it must, never letter by letter (A-16); one line from 36rem. */}
        <span data-airport-label="choose" className={cn('min-w-0 leading-tight @[36rem]:whitespace-nowrap', state !== 'choose' && 'hidden')}>
          {t('siteNav.airportButton.choose')}
        </span>
        <span data-airport-label="sections" className={cn('min-w-0 leading-tight whitespace-nowrap', state !== 'sections' && 'hidden')}>
          {placeLabel}
        </span>
        <span data-airport-label="change" className={cn('min-w-0 leading-tight whitespace-nowrap', state !== 'change' && 'hidden')}>
          {t('siteNav.airportButton.change')}
        </span>
        <Icon name="chevron-down" size="sm" strokeWidth={2} data-airport-chevron="" className={cn('shrink-0 opacity-70 @max-[22.5rem]:hidden', state === 'change' && 'hidden', sections && sectionsOpen && 'rotate-180')} />
      </button>
      {sections && choice ? (
        <Suspense fallback={null}>
          <SectionsSheet
            id={sectionsId}
            airport={choice.airport}
            terminal={terminal}
            currentPath={pathname ? stripLocale(pathname) : '/'}
            open={sectionsOpen}
            onClose={() => closeOverlay('sections')}
            triggerRef={buttonRef}
            className="header-sections-panel"
          />
        </Suspense>
      ) : null}
    </>
  );
}
