'use client';

import { useRouter } from 'next/navigation';
import { useDeferredValue, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { AIRPORTS, AIRPORT_CHOICES, getAirport, localizeAirport, type AirportChoice, type AirportSelection } from '@/content/airports';
import { pick } from '@/content/values';
import { cn } from '@/lib/cn';
import { useAirportContext } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import { useUrlPathname } from '@/lib/hooks/use-url';
import { localeHref, stripLocale } from '@/lib/locale';
import { useNavData } from '@/lib/nav/nav-data-context';
import { AirportCode } from '@/components/common/airport-code';
import { LocaleLink } from '@/components/common/locale-link';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { SearchField } from '@/components/ui/search-field';
import { isAirportPath } from './airport-switcher';
import { closeOverlay, useOverlayDialog } from './overlay-store';
import { chooseAirportPath, getSection, isAirportSection, isOffered, sameSectionPath, sectionPath } from './sections';

/* ---- Dialog --------------------------------------------------------------------------------- */

// Its own module (round 2): `GlobalOverlays` loads it when the switcher is first opened (or once
// the page is idle), so Radix Dialog and the switcher are not in every page's first-load script.

const normalise = (value: string): string => value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

interface Option {
  choice: AirportChoice;
  label: string;
  name: string;
  detail: string;
  haystack: string;
}

interface Group {
  id: string;
  title: string;
  items: Option[];
}

/** Groups rendered with the dialog itself; the others follow straight after (see `OptionGroups`). */
const FIRST_GROUPS = new Set(['main', 'matches']);

/**
 * Opening the switcher renders the search and the main airports at once; the longer lists follow in
 * an interruptible background render right after the first paint (round 2, A-09: opening took 280
 * to 330 ms at 4x CPU, most of it creating some 600 elements for all 39 airports before anything
 * was shown). It mounts with the dialog's content, so this happens on every opening.
 */
function OptionGroups({ groups, children }: { groups: readonly Group[]; children: (group: Group) => ReactNode }) {
  const complete = useDeferredValue(true, false);
  return <>{(complete ? groups : groups.filter((group) => FIRST_GROUPS.has(group.id))).map(children)}</>;
}

/**
 * The choices, KLIA as one (D-9): "KLIA · Terminals 1 and 2", chosen with terminal All. The
 * terminal is set on the pages where it matters (board, map, directory), as `?t=` and the stored
 * preference do. Every other airport is one choice already.
 */
const CHOICES: readonly AirportChoice[] = AIRPORT_CHOICES.filter((choice, index, all) => all.findIndex((other) => other.airport === choice.airport) === index).map((choice) =>
  choice.terminal ? { ...choice, id: choice.airport, terminal: undefined } : choice,
);

/** True when the chooser is open on a page under `/[airport]` (its title is then "Choose an airport", else "Go to an airport"). */
function useOnAirportPage(): boolean {
  const pathname = useUrlPathname();
  return pathname !== null && isAirportPath(stripLocale(pathname));
}

/**
 * The airport chooser (round 15, spec 2.3, NV-3): a dialog on desktop, a bottom sheet on phones.
 * A search over all 39 airports (name, city, state, code), then the 6 main airports (KLIA as one
 * choice), the other airports as rows and the STOLports behind "Show 17 STOLports" (closed); its
 * footer links to All 39 airports.
 *
 * One behaviour (D-7): choosing an airport anywhere remembers it and goes there, to the same
 * section at the new airport where it offers it, otherwise to its hub (`sameSectionPath` with the
 * site tree's availability). Mounted once by `GlobalOverlays`.
 */
export function AirportSwitcherDialog() {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const dialog = useOverlayDialog('airport');
  const nav = useNavData();
  const onAirportPage = useOnAirportPage();
  const { selection, set, clear } = useAirportContext();
  const isSelected = (choice: AirportChoice): boolean => Boolean(selection && choice.airport === selection.airport);
  const [query, setQuery] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const then = dialog.payload.then;

  const options = useMemo<Option[]>(
    () =>
      CHOICES.map((choice) => {
        const airport = getAirport(choice.airport);
        const multi = Boolean(airport && airport.terminals.length > 1);
        const label = multi ? t('siteNav.chooser.klia') : pick(choice.label, lang);
        // Names in the page language (D-09, round 2); search matches both languages.
        const local = airport ? localizeAirport(airport, lang) : undefined;
        const name = local?.name ?? label;
        const terminals = multi && airport ? airport.terminals.flatMap((terminal) => [terminal.id, terminal.shortName, terminal.name.en, terminal.name.ms]) : [];
        return {
          choice,
          label,
          name,
          detail: pick(choice.detail, lang),
          haystack: normalise(
            [label, name, airport?.name, airport?.shortName, local?.shortName, airport?.city, local?.city, airport?.state, local?.state, choice.code, airport?.icao, ...terminals, multi ? 'klia2' : '']
              .filter(Boolean)
              .join(' '),
          ),
        };
      }),
    [lang, t],
  );

  const terms = normalise(query).split(/\s+/).filter(Boolean);
  const filtering = terms.length > 0;
  const matches = filtering ? options.filter((option) => terms.every((term) => option.haystack.includes(term))) : options;
  const stolports = options.filter((option) => !option.choice.featured && option.choice.classification === 'stolport');

  const groups: Group[] = filtering
    ? [{ id: 'matches', title: t.count('shell.switcher.matches', matches.length), items: matches }]
    : [
        { id: 'main', title: t('siteNav.chooser.main'), items: options.filter((option) => option.choice.featured) },
        { id: 'other', title: t('siteNav.chooser.other'), items: options.filter((option) => !option.choice.featured && option.choice.classification !== 'stolport') },
      ].filter((group) => group.items.length > 0);

  const choose = (choice: AirportChoice) => {
    // KLIA is chosen with terminal All (D-9): the choice carries no terminal.
    const next: AirportSelection = { airport: choice.airport };
    set(next);
    const path = stripLocale(window.location.pathname);
    const param = new URLSearchParams(window.location.search).get('then');
    const target = then ?? (path === '/airports' && isAirportSection(param) ? param : undefined);
    // D-7: a section the visitor asked for ("choose an airport first"), where the airport offers it;
    // otherwise the same section here, or the hub.
    const destination =
      target && target !== 'overview'
        ? isOffered(nav.offered, next.airport, target)
          ? sectionPath(next.airport, target)
          : sectionPath(next.airport)
        : path === '/airports' || target === 'overview'
          ? sectionPath(next.airport)
          : sameSectionPath(path, next, nav.offered, nav.meeting);
    // Choices made before the airport (home shop and dine filters) travel with the visitor (A-29).
    const carried =
      then && dialog.payload.thenQuery && destination && destination.startsWith(`/${next.airport}/`)
        ? `${destination}${destination.includes('?') ? '&' : '?'}${dialog.payload.thenQuery}`
        : destination;
    setQuery('');
    closeOverlay('airport');
    if (carried) router.push(localeHref(lang, carried));
  };

  /** The rows a visitor can reach now (the STOLports' rows only while their group is open). */
  const optionButtons = (): HTMLButtonElement[] =>
    Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[data-airport-option]') ?? []).filter((button) => button.getClientRects().length > 0);

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      optionButtons()[0]?.focus();
    } else if (event.key === 'Enter' && filtering && matches.length > 0) {
      event.preventDefault();
      choose(matches[0].choice);
    }
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
    const buttons = optionButtons();
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    if (event.key === 'ArrowUp' && index === 0) {
      listRef.current?.closest('[role="dialog"]')?.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
      return;
    }
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : index + (event.key === 'ArrowDown' ? 1 : -1);
    buttons[Math.max(0, Math.min(buttons.length - 1, next))]?.focus();
  };

  const row = (groupId: string, { choice, label, name, detail }: Option) => {
    const selected = isSelected(choice);
    return (
      <li key={`${groupId}-${choice.id}`}>
        <button
          type="button"
          data-airport-option={choice.id}
          aria-current={selected ? 'true' : undefined}
          onClick={() => choose(choice)}
          className={cn(
            'flex min-h-13 w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors duration-fast hover:bg-page-subtle',
            selected && 'bg-primary-soft hover:bg-primary-soft',
          )}
        >
          <AirportCode code={choice.code} variant="boxed" className="w-13 shrink-0 justify-center text-center" />
          <span className="min-w-0 flex-1">
            <span className="type-title-sm block text-ink">{label}</span>
            <span className="type-body-sm block text-ink-2">
              {name} <span aria-hidden="true">·</span> {detail}
            </span>
          </span>
          {selected ? (
            <span className="flex shrink-0 items-center gap-1 text-primary-ink">
              <Icon name="check" size="sm" strokeWidth={2.25} />
              <span className="sr-only">{t('shell.switcher.selected')}</span>
            </span>
          ) : (
            <Icon name="chevron-right" size="sm" className="shrink-0 text-ink-3" />
          )}
        </button>
      </li>
    );
  };

  return (
    <Dialog
      open={dialog.open}
      onOpenChange={(next) => {
        if (!next) setQuery('');
        dialog.onOpenChange(next);
      }}
    >
      {/* Round 11: up to 48rem tall (was 44rem): at 1440 x 900 a region's results ("sabah", seven
          airports and the closing line) ran 25 px past the list's scroll area, under the footer. */}
      <DialogContent
        title={onAirportPage ? t('siteNav.chooser.title') : t('siteNav.chooser.titleGo')}
        description={t('airportSwitcher.remembered')}
        size="md"
        onCloseAutoFocus={dialog.onCloseAutoFocus}
        className="max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:max-h-[92dvh] max-sm:translate-y-0 max-sm:rounded-b-none max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom)] sm:max-h-[min(48rem,calc(100dvh-3rem))]"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <LocaleLink href={chooseAirportPath(then)} onClick={() => closeOverlay('airport')} className="link-action">
              {t('siteNav.labels.airports', { count: AIRPORTS.length })}
              <Icon name="chevron-right" size="sm" strokeWidth={2} />
            </LocaleLink>
            {selection ? (
              <Button variant="quiet" size="sm" onClick={() => clear()}>
                {t('airportSwitcher.clear')}
              </Button>
            ) : null}
          </div>
        }
      >
        <SearchField
          label={t('shell.switcher.searchLabel')}
          placeholder={t('siteNav.chooser.search')}
          value={query}
          onValueChange={setQuery}
          onKeyDown={onSearchKeyDown}
          autoFocus
          enterKeyHint="go"
        />
        {then && then !== 'overview' ? (
          <p className="type-body-sm mt-3 flex items-start gap-2 text-ink-2">
            <Icon name="arrow-right" size="sm" className="mt-1 text-primary-ink" />
            {t('shell.switcher.continueTo', {
              section: t(getSection(then).labelKey),
            })}
          </p>
        ) : null}
        <p role="status" className="sr-only">
          {filtering ? t.count('shell.switcher.matches', matches.length) : ''}
        </p>

        <div ref={listRef} onKeyDown={onListKeyDown} className="mt-4 flex flex-col gap-5">
          <OptionGroups groups={groups}>
            {(group) => (
              <section key={group.id} aria-labelledby={`airport-group-${group.id}`} data-airport-group={group.id}>
                <h3 id={`airport-group-${group.id}`} className="type-eyebrow mb-1.5 text-ink-2">
                  {group.title}
                </h3>
                <ul className="-mx-2 flex flex-col">{group.items.map((option) => row(group.id, option))}</ul>
              </section>
            )}
          </OptionGroups>
          {/* The 17 STOLports, closed (spec 2.3): one row to open them; a search reaches them too. */}
          {!filtering && stolports.length > 0 ? (
            <details data-airport-group="stolports" className="group/stol">
              <summary className="-mx-2 flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-2 font-semibold text-primary-ink hover:bg-page-subtle [&::-webkit-details-marker]:hidden">
                {t('siteNav.chooser.showStolports', { count: stolports.length })}
                <Icon name="chevron-down" size="sm" strokeWidth={2} className="group-open/stol:rotate-180" />
              </summary>
              <ul className="-mx-2 mt-1 flex flex-col">{stolports.map((option) => row('stolports', option))}</ul>
            </details>
          ) : null}
          {matches.length === 0 ? (
            <p className="type-body flex items-start gap-2.5 rounded-md border border-line bg-page-subtle p-4 text-ink-2">
              <Icon name="search-x" className="mt-0.5 text-ink-3" />
              {t('airportSwitcher.noMatch')}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
