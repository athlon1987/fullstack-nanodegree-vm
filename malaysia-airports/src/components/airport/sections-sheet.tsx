'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type RefObject } from 'react';
import type { TerminalId } from '@/content/types';
import { cn } from '@/lib/cn';
import { useLang, useT } from '@/lib/i18n/client';
import { airportName, airportNav } from '@/lib/nav/site-tree';
import { useNavData } from '@/lib/nav/nav-data-context';
import { LocaleLink } from '@/components/common/locale-link';
import { Tile, TileGrid } from '@/components/common/tile-grid';
import { overlays } from '@/components/shell/overlay-store';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { MeetingRow } from './meeting-row';

/**
 * Round 15 (spec 2.4 LN-2, 7.3; mockups transport-sections-phone and -desktop): the Sections panel of
 * an airport. "{Airport} · Overview ›", then every section the airport offers as equal tiles in the
 * one display order, "Meeting someone at {airport} ›" where that page exists, and "Change airport ›".
 * The list is `airportNav(airport)` from the site tree, the same list the hub's first screen draws,
 * so the two name exactly the same destinations (LN-T2). No terminal switch, no Travel notices tile,
 * no "Not at X yet" line.
 *
 * Public contract (spec 7.3, used by A4 on pages outside an airport): `airport`, `terminal`,
 * `currentPath`, plus the open state its trigger owns. Render it inside the positioned bar that
 * opens it (the airport local nav, or the site header): the panel hangs from that bar's bottom
 * edge across its full width (`position: absolute; top: 100%`), so it follows the bar when the bar
 * sticks or slides, and the page is dimmed below it. Nothing on the page moves (CLS-T2).
 *
 * Behaviour: focus moves to the first link on open; Escape closes and returns focus to the trigger;
 * any link closes it. Below 48rem it is a modal sheet: everything outside the bar is `inert` (so
 * focus stays in the bar and the panel) and the page does not scroll behind it. From 48rem it is a
 * flyout without a focus trap: a click outside the bar, or focus leaving it, closes it.
 * Motion: `data-overlay="panel"` (globals.css, S0): 240 ms in, 160 ms out, none under either
 * reduced-motion source.
 *
 * @example
 *   const [open, setOpen] = useState(false);
 *   <button ref={button} aria-expanded={open} aria-controls={id} aria-haspopup="dialog" onClick={() => setOpen(!open)}>…</button>
 *   <SectionsSheet id={id} airport="kul" currentPath="/kul/transport" open={open} onClose={() => setOpen(false)} triggerRef={button} />
 */
export interface SectionsSheetProps {
  /** Airport slug (`kul`). */
  airport: string;
  /** The KLIA terminal to keep on the section links (`?t=T1`), when one is set. */
  terminal?: TerminalId;
  /** The current page without the locale (`/kul/transport`): its tile is marked `aria-current="page"`. */
  currentPath: string;
  open: boolean;
  /** Close it. `restoreFocus`: Escape and the dim return focus to the trigger; a link or an outside click does not. */
  onClose: (options?: { restoreFocus?: boolean }) => void;
  /** The panel's id, for the trigger's `aria-controls`. */
  id: string;
  /** The button that opened it: focus returns there, and a click on it is not an "outside" click. */
  triggerRef?: RefObject<HTMLElement | null>;
  /** "Change airport ›": opens the airport chooser by default (a link to All airports without JavaScript). */
  onChangeAirport?: () => void;
  className?: string;
}

/** Phones (below 48rem): the panel is a modal sheet. */
const PHONE_QUERY = '(width < 48rem)';

function subscribePhone(onChange: () => void): () => void {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const phoneSnapshot = () => window.matchMedia(PHONE_QUERY).matches;
/** The server (and the first hydrating render) knows no width: the flyout until the browser says otherwise. */
const phoneServerSnapshot = () => false;

/** Make everything outside `scope` inert (each sibling on the way up to `<body>`); returns the undo. */
function inertOutside(scope: Element): () => void {
  const changed: Element[] = [];
  let node: Element | null = scope;
  while (node && node.parentElement && node !== document.body) {
    for (const sibling of Array.from(node.parentElement.children)) {
      if (sibling === node || sibling.hasAttribute('inert') || sibling.tagName === 'SCRIPT' || sibling.tagName === 'STYLE') continue;
      sibling.setAttribute('inert', '');
      changed.push(sibling);
    }
    node = node.parentElement;
  }
  return () => {
    for (const element of changed) element.removeAttribute('inert');
  };
}

/** A path without its query or fragment. */
const pathOf = (href: string): string => href.split(/[?#]/)[0];

/** A click the browser should handle itself (a new tab or window). */
const modifiedClick = (event: ReactMouseEvent) => event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

export function SectionsSheet({ airport, terminal, currentPath, open, onClose, id, triggerRef, onChangeAirport, className }: SectionsSheetProps) {
  const t = useT();
  const lang = useLang();
  const nav = useNavData();
  const model = airportNav(airport, nav, { terminal });
  const name = airportName(model.airport, lang);
  const panel = useRef<HTMLDivElement>(null);
  const phone = useSyncExternalStore(subscribePhone, phoneSnapshot, phoneServerSnapshot);
  const modal = open && phone;
  const current = pathOf(currentPath);
  // The panel's content is rendered once it is first opened (I1, stream B's request 1 of B6): the
  // airport layout's Suspense boundary then holds only the bar's name, Sections and pill, small
  // enough for React to inline it in the HTML, so the bar is complete without JavaScript (round 14's
  // band was; a large boundary was moved into place by the inline `$RC` script only). Without
  // JavaScript the panel cannot open anyway; the empty panel keeps its id for `aria-controls`.
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);

  // The latest `onClose`, for listeners that are attached once per opening.
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });

  const scope = useCallback((): Element | null => {
    const element = panel.current;
    return element?.parentElement?.closest('[data-local-nav], [data-site-header]') ?? element?.parentElement ?? null;
  }, []);

  // Opening: size the panel to the window below the bar, and move focus in.
  useLayoutEffect(() => {
    if (!open) return;
    const element = panel.current;
    const bar = scope();
    if (element && bar) {
      const below = Math.max(160, window.innerHeight - bar.getBoundingClientRect().bottom);
      element.style.setProperty('--sections-max-h', `${below}px`);
    }
    const first = element?.querySelector<HTMLElement>('a[href]');
    first?.focus({ preventScroll: true });
  }, [open, scope]);

  // Modal sheet on phones: the rest of the page is inert and does not scroll behind the sheet.
  useEffect(() => {
    if (!open || !modal) return;
    const bar = scope();
    if (!bar) return;
    const undo = inertOutside(bar);
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      undo();
      root.style.overflow = overflow;
    };
  }, [open, modal, scope]);

  // Escape (anywhere), a press outside the bar and focus leaving the bar (flyout only) close it.
  useEffect(() => {
    if (!open) return;
    const bar = scope();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close.current({ restoreFocus: true });
      triggerRef?.current?.focus({ preventScroll: true });
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || bar?.contains(target) || triggerRef?.current?.contains(target)) return;
      close.current();
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (modal || !target || bar?.contains(target) || target === document.body) return;
      close.current();
    };
    const onPop = () => close.current();
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('focusin', onFocus);
    window.addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer, true);
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('popstate', onPop);
    };
  }, [open, modal, scope, triggerRef]);

  const onLink = () => onClose();
  const onChange = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (modifiedClick(event)) return;
    event.preventDefault();
    onClose();
    (onChangeAirport ?? (() => overlays.openAirportSwitcher()))();
  };
  const onPanelKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // Escape is handled once, by the document listener (which also returns focus).
    if (event.key === 'Escape') event.stopPropagation();
  };

  return (
    <div
      ref={panel}
      id={id}
      hidden={!open}
      role="dialog"
      aria-modal={modal ? true : undefined}
      aria-label={t('siteNav.localNav.airportLabel', { airport: name })}
      data-sections-panel=""
      data-overlay="panel"
      onKeyDown={onPanelKey}
      className={cn('sections-panel', className)}
    >
      {opened ? (
        <>
          <div className="sections-panel-surface">
            <Container className="sections-panel-grid">
              <LocaleLink href={model.overview.href} aria-current={current === pathOf(model.overview.href) ? 'page' : undefined} onClick={onLink} className="sections-panel-overview">
                {t(model.overview.labelKey, { airport: name })}
                <Icon name="chevron-right" strokeWidth={2} className="size-4" />
              </LocaleLink>
              {model.sections.length > 0 ? (
                <TileGrid label={t('siteNav.localNav.everythingAt', { airport: name })} block="sections-tiles" className="sections-panel-tiles">
                  {model.sections.map((section) => {
                    const label = t(section.tileLabelKey);
                    return (
                      <Tile
                        key={section.id}
                        href={section.href}
                        icon={section.icon}
                        label={label}
                        name={label}
                        current={current === pathOf(section.href)}
                        onClick={onLink}
                        data-section={section.id}
                      />
                    );
                  })}
                </TileGrid>
              ) : null}
              {model.meeting ? (
                <MeetingRow
                  href={model.meeting.href}
                  label={t(model.meeting.labelKey, { airport: name })}
                  current={current === pathOf(model.meeting.href)}
                  onClick={onLink}
                  className="sections-panel-meeting"
                />
              ) : null}
              <LocaleLink href="/airports" onClick={onChange} data-change-airport="" className="sections-panel-change">
                <Icon name="map-pin" strokeWidth={2} className="size-4.5" />
                {t(model.changeAirportKey)}
                <Icon name="chevron-right" strokeWidth={2} className="size-4" />
              </LocaleLink>
            </Container>
          </div>
          {/* The page below the panel, dimmed; pressing it closes the panel (Escape does too). */}
          <div
            aria-hidden="true"
            className="sections-panel-dim"
            onClick={() => {
              onClose({ restoreFocus: true });
              triggerRef?.current?.focus({ preventScroll: true });
            }}
          />
        </>
      ) : null}
    </div>
  );
}
