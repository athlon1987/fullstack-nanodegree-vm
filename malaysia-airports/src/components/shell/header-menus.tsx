'use client';

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type FocusEvent as ReactFocusEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '@/lib/cn';
import { useAirportContext } from '@/lib/hooks';
import { useUrlPathname } from '@/lib/hooks/use-url';
import { useT } from '@/lib/i18n/client';
import { useNavData } from '@/lib/nav/nav-data-context';
import { menuForPath, siteMenuModels, type MenuColumnModel, type MenuId, type MenuModel, type NavLink } from '@/lib/nav/site-tree';
import { stripLocale } from '@/lib/locale';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { MENUS_AT } from './header-breakpoints';
import { overlays } from './overlay-store';
import { useShellData } from './shell-context';

/** Spec 2.2: a mouse opens a menu after resting 150 ms on its button, and a menu opened that way closes 300 ms after the pointer leaves. */
const HOVER_OPEN_MS = 150;
const HOVER_GRACE_MS = 300;

/** The two index links, set as a quiet link with a chevron at the end of their column ("All 39 airports ›"). */
const INDEX_NODES = new Set(['airports', 'guides']);

const panelId = (id: MenuId) => `site-menu-${id}`;
const buttonId = (id: MenuId) => `site-menu-button-${id}`;

type OpenedBy = 'click' | 'hover';

/** Every focusable element inside a panel, in order. */
function focusables(root: HTMLElement | null): HTMLElement[] {
  return root ? [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')] : [];
}

/** A plain left click (no modifier): the Display settings link opens the panel in place. */
function plainClick(event: ReactMouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function YourAirport({ label }: { label: string }) {
  return <span className="type-caption ml-2 inline-flex items-center rounded-pill border border-line-strong px-2 py-0.5 align-middle font-semibold text-ink-2">{label}</span>;
}

/**
 * One entry of a panel. Every entry is a plain link in the server HTML (NV-T2); the Meeting someone
 * row with several airports is its label and one link per airport. Display settings is a link to
 * `/accessibility#settings` that opens the display panel in place once JavaScript runs.
 */
function MenuItem({ link, large, close, yourAirport }: { link: NavLink; large: boolean; close: (focusButton: boolean) => void; yourAirport: string }) {
  const index = link.node !== undefined && INDEX_NODES.has(link.node);
  const text = large && !index ? 'type-display-sm py-[0.3125rem]' : 'type-body-sm py-1.5';
  const linkClass = cn(
    'inline-flex min-h-8 items-center rounded-sm text-ink underline decoration-transparent underline-offset-4 transition-colors duration-fast hover:decoration-current touch:min-h-11',
    text,
  );
  if (link.links && link.links.length > 1) {
    return (
      <li className={cn(large && 'py-[0.3125rem]')}>
        <span className={cn('block text-ink', large ? 'type-display-sm' : 'type-body-sm')}>{link.label}</span>
        <span className="type-body mt-0.5 flex flex-wrap items-center gap-x-1.5 font-medium">
          {link.links.map((entry, position) => (
            <Fragment key={entry.airport}>
              {position > 0 ? (
                <span aria-hidden="true" className="text-ink-3">
                  ·
                </span>
              ) : null}
              <LocaleLink href={entry.href} onClick={() => close(false)} className="inline-flex min-h-8 items-center rounded-sm text-primary-ink underline decoration-transparent underline-offset-4 hover:decoration-current touch:min-h-11">
                {entry.label}
              </LocaleLink>
            </Fragment>
          ))}
        </span>
      </li>
    );
  }
  if (index) {
    return (
      <li className={cn(large ? 'mt-3.5' : 'mt-1')}>
        <LocaleLink href={link.href} onClick={() => close(false)} className="type-body-sm inline-flex min-h-8 items-center gap-1 rounded-sm font-semibold text-primary-ink underline decoration-transparent underline-offset-4 hover:decoration-current touch:min-h-11">
          {link.label}
          <Icon name="chevron-right" size="sm" strokeWidth={2} />
        </LocaleLink>
      </li>
    );
  }
  const onClick = (event: ReactMouseEvent) => {
    if (link.node === 'display-settings' && plainClick(event)) {
      event.preventDefault();
      close(false);
      overlays.openPreferences();
      return;
    }
    close(false);
  };
  return (
    <li>
      <LocaleLink href={link.href} onClick={onClick} className={linkClass}>
        {link.label}
      </LocaleLink>
      {link.yourAirport ? <YourAirport label={yourAirport} /> : null}
    </li>
  );
}

function MenuColumn({ menu, column, close, yourAirport }: { menu: MenuId; column: MenuColumnModel; close: (focusButton: boolean) => void; yourAirport: string }) {
  const titleId = `${panelId(menu)}-${column.id}`;
  return (
    <div className="min-w-0">
      <p id={titleId} className="type-eyebrow mb-3.5 text-ink-2">
        {column.title}
      </p>
      <ul aria-labelledby={titleId} className="flex flex-col">
        {column.items.map((link) => (
          <MenuItem key={link.key} link={link} large={column.large} close={close} yourAirport={yourAirport} />
        ))}
      </ul>
    </div>
  );
}

/**
 * The four global menus (spec 2.2, NV-2): Flights, At the airport, Travel guides and Help, rendered
 * from the site tree (`siteMenuModels`). Disclosure buttons, never ARIA menus: each
 * `<button aria-expanded aria-controls>` is followed in the DOM by its panel, a `<nav>` named after
 * it, so Tab runs from the button into the panel. Panels are in the server HTML, hidden; this one
 * small client component opens and closes them and, after hydration, swaps their section links to
 * the remembered airport under the network rule (items never disappear, the panels never change
 * shape; the server HTML carries the network links).
 *
 * Opening: click, Enter or Space; with a mouse also after resting 150 ms on the button (never on
 * touch). A hover-opened panel stays while the pointer is over its button or panel and closes 300 ms
 * after it leaves; a clicked one stays until dismissed. Escape, a click outside and Tab past the
 * last item close it and return focus to its button; moving between the buttons swaps the panels
 * at once (no close-open flash). The panel overlays the page under the header with a dimmed
 * backdrop, so nothing on the page moves (CLS-T2); the enter and exit motion is the shared
 * `data-overlay="menu"` rule (none under either reduced-motion setting, RM-T1).
 *
 * A panel closes on navigation, and when the header scrolls away on airport and corporate pages
 * (`data-scroll-chrome="hidden"`, spec LN-1b), since it hangs from the header.
 */
export function HeaderMenus({ className }: { className?: string }) {
  const t = useT();
  const nav = useNavData();
  const { selection } = useAirportContext();
  const { officialSiteUrl } = useShellData();
  const menus = useMemo<MenuModel[]>(() => siteMenuModels({ t, nav, selection, officialSiteUrl }), [t, nav, selection, officialSiteUrl]);
  const yourAirport = t('siteNav.localNav.yourAirport');

  const [open, setOpen] = useState<MenuId | null>(null);
  const [swapping, setSwapping] = useState(false);
  const openedBy = useRef<OpenedBy>('click');
  const rootRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const graceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** After Escape, the pointer resting on a button does not reopen its menu until it leaves. */
  const suppressHover = useRef<MenuId | null>(null);
  /** The open menu for event handlers and timers; set together with the state (only `show` and `close` change it). */
  const openRef = useRef<MenuId | null>(null);

  const clearTimers = useCallback(() => {
    clearTimeout(hoverTimer.current);
    clearTimeout(graceTimer.current);
  }, []);

  const show = useCallback((id: MenuId, by: OpenedBy) => {
    clearTimers();
    const current = openRef.current;
    if (current === id) {
      // A click on a button whose menu the pointer opened keeps it open (and pins it).
      if (by === 'click') openedBy.current = 'click';
      return;
    }
    // Switching from one open menu to another: no exit and enter transition, just the new panel.
    if (current !== null) setSwapping(true);
    openedBy.current = by;
    openRef.current = id;
    setOpen(id);
  }, [clearTimers]);

  const close = useCallback((focusButton: boolean) => {
    clearTimers();
    const current = openRef.current;
    if (current === null) return;
    openRef.current = null;
    setOpen(null);
    if (focusButton) document.getElementById(buttonId(current))?.focus();
  }, [clearTimers]);

  // The swap flag lasts one frame: long enough for the new panel to appear without a transition.
  useEffect(() => {
    if (!swapping) return;
    const frame = requestAnimationFrame(() => setSwapping(false));
    return () => cancelAnimationFrame(frame);
  }, [swapping, open]);

  // Close on navigation (Back and Forward included: the layout and its state survive).
  const pathname = useUrlPathname();
  // The category of the current page keeps the round-14 current mark (a 2 px ink rule) while no menu
  // is open; known after hydration only, and the mark is a pseudo-element, so nothing moves.
  const category = pathname ? menuForPath(stripLocale(pathname)) : null;
  const seenPath = useRef(pathname);
  useEffect(() => {
    if (seenPath.current === pathname) return;
    seenPath.current = pathname;
    close(false);
  }, [pathname, close]);

  // Escape, a click outside and the header scrolling away, while a menu is open.
  useEffect(() => {
    if (open === null) return;
    const html = document.documentElement;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      if (openedBy.current === 'hover') suppressHover.current = openRef.current;
      close(true);
    };
    // A click (not a pointer-down: the press itself would move focus on to the page afterwards).
    const onClickOutside = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const root = rootRef.current;
      if (!root || !target) return;
      const backdrop = target.closest('[data-menu-backdrop]');
      if (!backdrop && root.contains(target)) return;
      // Focus goes back to the button unless the click lands on something that takes focus itself.
      const takesFocus = !backdrop && target.closest('a[href], button, input, select, textarea, [tabindex]');
      close(!takesFocus);
    };
    const observer = new MutationObserver(() => {
      if (html.dataset.scrollChrome === 'hidden') close(false);
    });
    observer.observe(html, { attributes: true, attributeFilter: ['data-scroll-chrome'] });
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClickOutside, true);
    return () => {
      observer.disconnect();
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClickOutside, true);
    };
  }, [open, close]);

  useEffect(() => clearTimers, [clearTimers]);

  const onPointerEnter = (id: MenuId) => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(graceTimer.current);
    if (suppressHover.current === id) return;
    if (openRef.current === id) return;
    clearTimeout(hoverTimer.current);
    // Another menu is open: swap at once (as a hover-opened menu, so a click that follows pins it
    // instead of closing it). None is: open after the pointer rests.
    if (openRef.current !== null) show(id, 'hover');
    else hoverTimer.current = setTimeout(() => show(id, 'hover'), HOVER_OPEN_MS);
  };
  const onPointerLeave = (id: MenuId) => (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer.current);
    if (suppressHover.current === id) suppressHover.current = null;
    if (openRef.current === id && openedBy.current === 'hover') {
      clearTimeout(graceTimer.current);
      graceTimer.current = setTimeout(() => close(false), HOVER_GRACE_MS);
    }
  };
  const onPanelPointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType === 'mouse') clearTimeout(graceTimer.current);
  };

  const onButtonClick = (id: MenuId) => () => {
    if (openRef.current === id && openedBy.current === 'click') close(false);
    else show(id, 'click');
  };

  // Tab past the last item closes the panel and returns focus to its button (spec 2.2).
  const onPanelKeyDown = (id: MenuId) => (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab' || event.shiftKey) return;
    const items = focusables(event.currentTarget);
    if (items.length > 0 && document.activeElement === items[items.length - 1]) {
      event.preventDefault();
      if (openRef.current === id) close(true);
    }
  };

  // Focus leaving a button and its panel (Shift+Tab out of the button, or into the page) closes it.
  const onBlurWithin = (event: ReactFocusEvent<HTMLElement>) => {
    const current = openRef.current;
    if (current === null) return;
    const next = event.relatedTarget as Node | null;
    if (!next) return;
    const button = document.getElementById(buttonId(current));
    const panel = document.getElementById(panelId(current));
    if (button?.contains(next) || panel?.contains(next)) return;
    close(false);
  };

  return (
    <nav ref={rootRef} aria-label={t('siteNav.menus.label')} data-site-menus="" data-swapping={swapping ? '' : undefined} onBlur={onBlurWithin} className={cn('h-full items-stretch', MENUS_AT[t.lang], className)}>
      <div className="flex h-full items-stretch gap-7">
        {menus.map((menu) => {
          const expanded = open === menu.id;
          return (
            // `data-site-menu` marks each menu's wrapper (the button and its panel), as S0's attribute
            // contract says (`test-attributes.ts`); the budget script counts the visible ones (BU-4).
            // The wrapper is not positioned, so the panel still spans the header.
            <div key={menu.id} data-site-menu={menu.id} className="flex h-full items-stretch">
              <button
                type="button"
                id={buttonId(menu.id)}
                aria-expanded={expanded}
                aria-controls={panelId(menu.id)}
                aria-current={category === menu.id ? 'true' : undefined}
                data-site-menu-button={menu.id}
                onClick={onButtonClick(menu.id)}
                onPointerEnter={onPointerEnter(menu.id)}
                onPointerLeave={onPointerLeave(menu.id)}
                className={cn(
                  'relative flex h-full items-center text-sm whitespace-nowrap text-ink-2 transition-colors duration-fast hover:text-ink',
                  // The open menu, and the current page's category while none is open: full ink and the
                  // round-14 current mark, a 2 px rule in ink on the header's lower edge, over its 1 px
                  // border (CanvasText in forced colours).
                  'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-pill after:bg-ink after:opacity-0 after:forced-color-adjust-none forced-colors:after:bg-[CanvasText]',
                  'aria-expanded:text-ink aria-expanded:after:opacity-100',
                  open === null && 'aria-[current]:text-ink aria-[current]:after:opacity-100',
                )}
              >
                {menu.label}
              </button>
              <nav
                id={panelId(menu.id)}
                aria-label={menu.label}
                data-site-menu-panel=""
                data-overlay="menu"
                hidden={!expanded}
                onPointerEnter={onPanelPointerEnter}
                onPointerLeave={onPointerLeave(menu.id)}
                onKeyDown={onPanelKeyDown(menu.id)}
                className="site-menu-panel absolute inset-x-0 top-[calc(100%+1px)] z-10 bg-(--menu-panel-bg) text-ink shadow-(--menu-panel-shadow)"
              >
                <div className="mx-auto max-w-wide px-6">
                  <div className="site-menu-columns flex gap-x-(--menu-panel-col-gap) pt-(--menu-panel-pad-top) pb-(--menu-panel-pad-bottom)">
                    {menu.columns.map((column) => (
                      <MenuColumn key={column.id} menu={menu.id} column={column} close={close} yourAirport={yourAirport} />
                    ))}
                  </div>
                </div>
              </nav>
            </div>
          );
        })}
      </div>
      <div
        aria-hidden="true"
        data-overlay="backdrop"
        data-menu-backdrop=""
        hidden={open === null}
        className="site-menu-backdrop absolute inset-x-0 top-[calc(100%+1px)] h-dvh"
      />
    </nav>
  );
}
