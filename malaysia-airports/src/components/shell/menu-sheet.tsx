'use client';

import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useAirportContext } from '@/lib/hooks';
import { useUrlPathname } from '@/lib/hooks/use-url';
import { useT } from '@/lib/i18n/client';
import { stripLocale } from '@/lib/locale';
import { useNavData } from '@/lib/nav/nav-data-context';
import { SITE_MENUS, airportName, phoneMenuModel, siteNode, type NavLink, type PhoneGroupModel } from '@/lib/nav/site-tree';
import { MahbLogo } from '@/components/art/mahb-logo';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon, type IconName } from '@/components/ui/icon';
import { isAirportPath } from './airport-switcher';
import { LanguageSwitch } from './language-switch';
import { closeOverlay, currentOverlay, overlays, restoreOverlayFocus, useOverlayOpen } from './overlay-store';
import { useShellData } from './shell-context';

type GroupId = PhoneGroupModel['id'];

const levelId = (id: GroupId) => `menu-level-${id}`;

/** The column of the header menus each row comes from: a new column starts a new block of rows (the mockup's gaps). */
const COLUMN_OF = new Map<string, string>();
for (const menu of SITE_MENUS) {
  for (const column of menu.columns) {
    for (const item of column.items) {
      if (typeof item === 'string') COLUMN_OF.set(item, `${menu.id}:${column.id}`);
    }
  }
}

function columnOf(link: NavLink): string {
  if (link.key.startsWith('board:')) return 'flights:boards';
  if (link.key.startsWith('hub:') || link.key.startsWith('overview:')) return 'at-airport:airports';
  return (link.node && COLUMN_OF.get(link.node)) || 'other';
}

/** At the airport's rows carry their section icons (the mockup's level 2); the other groups are words alone. */
function rowIcon(link: NavLink): IconName | undefined {
  if (link.key.startsWith('overview:')) return 'building-2';
  if (link.node === 'airports') return 'globe';
  return link.node ? (siteNode(link.node).icon as IconName | undefined) : undefined;
}

/** A plain left click: the Display settings link opens the display panel in place. */
function plainClick(event: ReactMouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const ROW_TEXT = 'text-[1.0625rem] leading-snug font-medium';

/** "Close menu": a 44 px target, the phone's touch size (AX-T7 design target; V4-09). */
function CloseButton({ label, onClose, className }: { label: string; onClose: () => void; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClose} className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-fill text-ink transition-colors duration-fast hover:bg-fill-hover', className)}>
      <Icon name="x" size="md" />
    </button>
  );
}

function Chevron() {
  return <Icon name="chevron-right" size="sm" strokeWidth={2} className="ml-auto shrink-0 text-ink-3" />;
}

/** One row of a level 2: a single-column 48 px link (spec 2.6), or the Meeting someone row naming its airports. */
function LevelRow({ link, icon, gapBefore, yourAirport, onNavigate }: { link: NavLink; icon?: IconName; gapBefore: boolean; yourAirport: string; onNavigate: (event: ReactMouseEvent, link: NavLink) => void }) {
  const gap = gapBefore && 'mt-5 border-t border-line';
  if (link.links && link.links.length > 1) {
    return (
      <li className={cn('border-b border-line py-1', gap)}>
        <span className={cn('flex min-h-9 items-center gap-3.5 text-ink', ROW_TEXT)}>
          {icon ? <Icon name={icon} size="md" strokeWidth={1.75} className="text-primary-ink" /> : null}
          {link.label}
        </span>
        <span className={cn('flex flex-wrap items-center gap-x-2', ROW_TEXT, icon && 'pl-[2.125rem]')}>
          {link.links.map((entry, position) => (
            <Fragment key={entry.airport}>
              {position > 0 ? (
                <span aria-hidden="true" className="text-ink-3">
                  ·
                </span>
              ) : null}
              <LocaleLink href={entry.href} onClick={(event) => onNavigate(event, link)} className="inline-flex min-h-11 items-center text-primary-ink underline decoration-transparent underline-offset-4 hover:decoration-current">
                {entry.label}
              </LocaleLink>
            </Fragment>
          ))}
        </span>
      </li>
    );
  }
  const content: ReactNode = (
    <>
      {icon ? <Icon name={icon} size="md" strokeWidth={1.75} className="text-primary-ink" /> : null}
      <span className="min-w-0 py-2">{link.label}</span>
      {link.yourAirport ? <span className="type-caption shrink-0 rounded-pill border border-line-strong px-2 py-0.5 font-semibold text-ink-2">{yourAirport}</span> : null}
      {link.external ? null : <Chevron />}
    </>
  );
  const rowClass = cn('flex min-h-12 w-full items-center gap-3.5 border-b border-line text-ink transition-colors duration-fast hover:text-primary-ink', ROW_TEXT);
  return (
    <li className={cn(gap)}>
      {link.external ? (
        <ExternalLink href={link.href} variant="plain" className={rowClass}>
          {content}
        </ExternalLink>
      ) : (
        <LocaleLink href={link.href} onClick={(event) => onNavigate(event, link)} className={rowClass}>
          {content}
        </LocaleLink>
      )}
    </li>
  );
}

/** The airport row of level 1: "Choose airport" (gold edge) until an airport is chosen, then that airport. Opens the chooser. */
function AirportRow({ onChoose, onSections }: { onChoose: () => void; onSections: () => void }) {
  const t = useT();
  const { choice, selection, hydrated } = useAirportContext();
  const pathname = useUrlPathname();
  const onAirportPage = pathname !== null && isAirportPath(stripLocale(pathname));
  // The header button's three states (spec 2.3, 2.6): "Choose airport" (the chooser); with an airport
  // chosen, off airport pages, "KLIA · Sections" (its Sections sheet, which ends with "Change
  // airport"); on a page under `/[airport]`, whose local nav carries Sections, "Change airport".
  const state: 'choose' | 'change' | 'sections' = onAirportPage ? 'change' : choice ? 'sections' : 'choose';
  const place = choice ? airportName(choice.airport, t.lang) : '';
  const placeLabel = selection?.terminal ? t('siteNav.airportButton.withTerminal', { airport: place, terminal: selection.terminal }) : place;
  const label = state === 'sections' ? t('siteNav.phoneMenu.airportSections', { airport: placeLabel }) : state === 'change' ? t('siteNav.airportButton.changeName') : t('siteNav.airportButton.choose');
  const unset = hydrated && !choice && state === 'choose';
  return (
    <button
      type="button"
      // No aria-expanded: the Menu closes as the chooser or the Sections sheet opens, so this row
      // never shows an open state.
      aria-haspopup="dialog"
      data-menu-airport={state}
      onClick={state === 'sections' ? onSections : onChoose}
      className={cn(
        'mt-1 flex h-12 w-full shrink-0 items-center gap-2 rounded-pill border pr-3.5 pl-3 text-left text-sm font-semibold transition-colors duration-fast',
        unset ? 'border-[1.5px] border-gold bg-gold-soft text-ink hover:border-gold-ink' : 'border-line-strong bg-surface text-ink hover:border-line-control',
      )}
    >
      <Icon name="map-pin" size="sm" strokeWidth={2} className={cn('shrink-0', unset ? 'text-gold-ink' : 'text-ink-3')} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <Icon name="chevron-down" size="sm" strokeWidth={2} className="shrink-0 text-ink-2" />
    </button>
  );
}

/**
 * The Menu sheet (round 15, spec 2.6, NV-4): the phone's whole navigation in two levels, and the
 * desktop's in place of the four menus below their width.
 *
 * Level 1 (one screen at 390 x 664 and 390 x 844, 9 controls): close, the airport row, the four
 * groups (a 28 px title and a 14 px preview line), "More from Malaysia Airports", "About this site"
 * and the other language. Level 2 replaces it: one 52 px header row ("‹ Menu", the group's title,
 * a link where the group has an index page, and close) over single-column 48 px rows in the display
 * order, without column headings or cross-references, in blocks by the header menu's columns. Every
 * footer link is reachable here, except Search (the bar's Search › "Open the search page").
 *
 * A native modal `<dialog>`: the page is inert behind it and Escape closes it; Tab cycles inside it;
 * focus moves to a level's heading as it opens, "‹ Menu" returns it to the row that opened the
 * level, and closing returns it to whatever opened the sheet. Every level's rows are in the DOM
 * while the sheet is open (hidden, behind the `aria-controls` of their row). The levels slide on x
 * (`data-overlay="level"`, 240 ms, instant under either reduced-motion setting).
 */
export function MenuSheet() {
  const t = useT();
  const nav = useNavData();
  const { selection } = useAirportContext();
  const { officialSiteUrl } = useShellData();
  const groups = useMemo(() => phoneMenuModel({ t, nav, selection, officialSiteUrl }), [t, nav, selection, officialSiteUrl]);
  const open = useOverlayOpen('menu');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [level, setLevel] = useState<GroupId | null>(null);
  /** Where focus goes after the next render (a level's heading, or the row that opened it). */
  const focusNext = useRef<string | null>(null);
  const yourAirport = t('siteNav.localNav.yourAirport');
  const closeLabel = t('siteNav.phoneMenu.close');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const selector = focusNext.current;
    if (!selector) return;
    focusNext.current = null;
    dialogRef.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [level]);

  const closeSheet = () => dialogRef.current?.close();

  /** The dialog closed (close button, Escape, a link, another overlay opening): tidy up and return focus. */
  const onClose = () => {
    setLevel(null);
    closeOverlay('menu');
    // Another overlay took over (the chooser, the display settings): it keeps focus.
    if (currentOverlay() === null) restoreOverlayFocus();
  };

  const openLevel = (id: GroupId) => {
    focusNext.current = `#${levelId(id)}-title`;
    setLevel(id);
  };
  const back = () => {
    if (level) focusNext.current = `[data-menu-level="${level}"]`;
    setLevel(null);
  };

  const onNavigate = (event: ReactMouseEvent, link: NavLink) => {
    if (link.node === 'display-settings' && plainClick(event)) {
      event.preventDefault();
      closeSheet();
      overlays.openPreferences();
      return;
    }
    closeSheet();
  };

  const onChooseAirport = () => {
    // Close first, so the chooser's focus trap does not start inside an inert page.
    closeSheet();
    overlays.openAirportSwitcher();
  };
  // "KLIA · Sections" (spec 2.6): the header button's Sections sheet, hanging from the header.
  const onSections = () => {
    closeSheet();
    overlays.openSections();
  };

  // Tab and Shift+Tab cycle inside the visible level (the page behind is inert anyway).
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;
    const root = event.currentTarget.querySelector<HTMLElement>(level ? `#${levelId(level)}` : '[data-menu-level-1]');
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((element) => element.getClientRects().length > 0);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };

  const menuGroups = groups.filter((group) => group.preview !== undefined);
  const moreGroups = groups.filter((group) => group.preview === undefined);

  return (
    <dialog
      ref={dialogRef}
      // The implicit role, spelled out: tests and tools that look for `[role=dialog]` find it.
      role="dialog"
      aria-modal="true"
      aria-label={t('siteNav.phoneMenu.label')}
      data-overlay="sheet"
      data-menu-sheet=""
      onClose={onClose}
      onKeyDown={onKeyDown}
      className="menu-sheet fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-surface p-0 text-ink md:left-auto md:w-[min(28rem,100vw)] md:border-l md:border-line md:shadow-xl dark:bg-midnight"
    >
      <div data-menu-level-1="" hidden={level !== null} className="flex h-full flex-col overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex h-14 shrink-0 items-center justify-between">
          <MahbLogo plate="dark" lazy className="h-[1.875rem]" plateClassName="-ml-1.5 p-1.5 dark:ml-0" />
          <CloseButton label={closeLabel} onClose={closeSheet} />
        </div>
        <AirportRow onChoose={onChooseAirport} onSections={onSections} />
        <ul className="mt-3">
          {menuGroups.map((group) => (
            <li key={group.id}>
              <button
                type="button"
                data-menu-level={group.id}
                aria-controls={levelId(group.id)}
                onClick={() => openLevel(group.id)}
                className="grid w-full grid-cols-[minmax(0,1fr)_1.5rem] gap-x-2 py-2.5 text-left text-ink"
              >
                <span className="type-display-md">{group.label}</span>
                <Icon name="chevron-right" strokeWidth={1.75} className="col-start-2 row-start-1 size-[1.375rem] self-center text-ink-3" />
                <span className="type-body-sm col-start-1 mt-[0.1875rem] text-ink-2">{group.preview}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="mt-3 border-t border-line pt-1.5">
          {moreGroups.map((group) => (
            <li key={group.id}>
              <button type="button" data-menu-level={group.id} aria-controls={levelId(group.id)} onClick={() => openLevel(group.id)} className={cn('flex h-12 w-full items-center text-left text-ink', ROW_TEXT)}>
                {group.label}
                <Chevron />
              </button>
            </li>
          ))}
          <li>
            <LanguageSwitch variant="other" />
          </li>
        </ul>
      </div>

      {groups.map((group) => {
        const icons = group.id === 'at-airport';
        return (
          <div
            key={group.id}
            id={levelId(group.id)}
            role="group"
            aria-labelledby={`${levelId(group.id)}-title`}
            data-overlay="level"
            hidden={level !== group.id}
            className="absolute inset-0 flex flex-col overflow-y-auto overscroll-contain bg-surface px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] dark:bg-midnight"
          >
            <div className="-mx-4 grid h-13 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-x-2 border-b border-line px-4">
              <button type="button" onClick={back} className="inline-flex h-11 items-center gap-0.5 justify-self-start text-[1.0625rem] font-medium text-primary-ink">
                <Icon name="chevron-left" size="sm" strokeWidth={2} />
                {t('siteNav.phoneMenu.back')}
              </button>
              <h2 id={`${levelId(group.id)}-title`} tabIndex={-1} className="type-title-sm text-center outline-none">
                {group.titleHref ? (
                  <LocaleLink href={group.titleHref} onClick={() => closeSheet()} className="text-primary-ink underline decoration-transparent underline-offset-4 hover:decoration-current">
                    {group.label}
                  </LocaleLink>
                ) : (
                  group.label
                )}
              </h2>
              <CloseButton label={closeLabel} onClose={closeSheet} className="justify-self-end" />
            </div>
            <ul className="mt-1">
              {group.rows.map((link, position) => (
                <LevelRow
                  key={link.key}
                  link={link}
                  icon={icons ? rowIcon(link) : undefined}
                  gapBefore={position > 0 && columnOf(link) !== columnOf(group.rows[position - 1])}
                  yourAirport={yourAirport}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </div>
        );
      })}
    </dialog>
  );
}
