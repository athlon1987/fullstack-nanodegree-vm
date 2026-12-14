'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { stripLocale } from '@/lib/locale';
import { LocaleLink } from '@/components/common/locale-link';
import { Tile, TileGrid } from '@/components/common/tile-grid';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import type { CorporateNavModel } from './corporate-nav-model';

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

const pathOf = (href: string): string => href.split(/[?#]/)[0];

/**
 * Round 15 (spec 3.24, 2.4 LN-1 and LN-2): the corporate local nav, on every corporate page, the
 * company overview included (LN-1e). Two items (BU-4): "Malaysia Airports", the place's name, a link
 * to the company overview; and **Sections**, which opens every corporate destination at a glance:
 * "Company overview ›", the eight pages and Contact Malaysia Airports as equal tiles, and "Malaysia
 * Airports website ↗". The bar is sticky (`[data-local-nav]`, S0); the site header scrolls away above
 * it and returns on an upward scroll (page type `corporate`, D-8).
 *
 * The panel overlays the page under the bar with the page dimmed; nothing moves (CLS-T2). Focus
 * moves to its first link on open; Escape closes it and returns focus to Sections. Below 48rem it is
 * a modal sheet (everything outside the bar is `inert`); from 48rem a flyout without a focus trap
 * (a press outside or focus leaving the bar closes it). Motion: `data-overlay="panel"` (S0): none
 * under either reduced-motion source. Without JavaScript the overview's grid (and the footer) name
 * the same destinations.
 */
export function CorporateLocalNav({ model }: { model: CorporateNavModel }) {
  const path = stripLocale(usePathname() ?? '/corporate');
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const phone = useSyncExternalStore(subscribePhone, phoneSnapshot, phoneServerSnapshot);
  const modal = open && phone;

  // A navigation closes the panel (state adjusted during render), and so does hiding the page.
  const [shownPath, setShownPath] = useState(path);
  if (shownPath !== path) {
    setShownPath(path);
    if (open) setOpen(false);
  }
  useLayoutEffect(() => () => setOpen(false), []);

  const scope = useCallback((): Element | null => button.current?.closest('[data-local-nav]') ?? null, []);

  // While open, the bar is lifted above the site header and the phone bar (its panel dims them).
  useEffect(() => {
    scope()?.toggleAttribute('data-open', open);
  }, [open, scope]);

  // Opening: size the panel to the window below the bar, and move focus in.
  useLayoutEffect(() => {
    if (!open) return;
    const element = panel.current;
    const bar = scope();
    if (element && bar) element.style.setProperty('--corp-panel-max-h', `${Math.max(160, window.innerHeight - bar.getBoundingClientRect().bottom)}px`);
    element?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });
  }, [open, scope]);

  // Modal sheet on phones: the rest of the page is inert and does not scroll behind the sheet.
  useEffect(() => {
    if (!modal) return;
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
  }, [modal, scope]);

  // Escape (anywhere), a press outside the bar and focus leaving the bar (flyout only) close it.
  useEffect(() => {
    if (!open) return;
    const bar = scope();
    const close = (restore: boolean) => {
      setOpen(false);
      if (restore) button.current?.focus({ preventScroll: true });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close(true);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || bar?.contains(target)) return;
      close(false);
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (modal || !target || bar?.contains(target) || target === document.body) return;
      close(false);
    };
    const onPop = () => close(false);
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
  }, [open, modal, scope]);

  const onLink = () => setOpen(false);
  const onPanelKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') event.stopPropagation();
  };

  return (
    <Container className="corp-nav-bar">
      <LocaleLink href={model.overview.href} aria-current={path === model.overview.href ? 'page' : undefined} className="corp-nav-name">
        {model.name}
      </LocaleLink>
      <span className="corp-nav-actions">
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="dialog"
          onClick={() => setOpen((value) => !value)}
          className="corp-nav-sections"
        >
          {model.sections}
          <Icon name="chevron-down" strokeWidth={2} className={cn('size-4 motion-ok:transition-transform motion-ok:duration-fast', open && 'rotate-180')} />
        </button>
        <div
          ref={panel}
          id={panelId}
          hidden={!open}
          role="dialog"
          aria-modal={modal ? true : undefined}
          aria-label={model.label}
          data-sections-panel=""
          data-overlay="panel"
          onKeyDown={onPanelKey}
          className="corp-panel"
        >
          <div className="corp-panel-surface">
            <Container className="corp-panel-grid">
              <LocaleLink href={model.overview.href} aria-current={path === model.overview.href ? 'page' : undefined} onClick={onLink} className="corp-panel-overview">
                {model.overview.label}
                <Icon name="chevron-right" strokeWidth={2} className="size-4" />
              </LocaleLink>
              <TileGrid label={model.label} block="sections-tiles" className="corp-panel-tiles">
                {model.tiles.map((tile) => (
                  <Tile key={tile.id} href={tile.href} icon={tile.icon} label={tile.label} current={path === pathOf(tile.href)} onClick={onLink} data-corporate-tile={tile.id} />
                ))}
              </TileGrid>
              {model.official ? (
                <a href={model.official.href} target="_blank" rel="noopener noreferrer" className="corp-panel-official">
                  {model.official.label}
                  <Icon name="arrow-up-right" strokeWidth={2} className="size-4" />
                  <span className="sr-only"> ({model.official.newTab})</span>
                </a>
              ) : null}
            </Container>
          </div>
          {/* The page below the panel, dimmed; pressing it closes the panel (Escape does too). */}
          <div
            aria-hidden="true"
            className="corp-panel-dim"
            onClick={() => {
              setOpen(false);
              button.current?.focus({ preventScroll: true });
            }}
          />
        </div>
      </span>
    </Container>
  );
}
