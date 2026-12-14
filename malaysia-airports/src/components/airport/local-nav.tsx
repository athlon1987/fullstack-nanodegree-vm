'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { useLang, useT } from '@/lib/i18n/client';
import { stripLocale } from '@/lib/locale';
import { airportName, airportNav } from '@/lib/nav/site-tree';
import { useNavData } from '@/lib/nav/nav-data-context';
import { sectionPath } from '@/components/shell/sections';
import { LocaleLink } from '@/components/common/locale-link';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { SectionsSheet } from './sections-sheet';
import { useTerminalParam } from './use-terminal-filter';

export interface AirportLocalNavProps {
  /** Airport slug (`kul`). */
  slug: string;
}

/**
 * Round 15 (spec 2.4 LN-1; mockups kul and transport-sections): the one sticky bar of every page
 * under an airport, hub and flight detail included. It replaces round 14's airport band and its
 * tab strip. Three items on desktop, two on phones (BU-4):
 *
 * - the airport's name ("KLIA"), a link to its hub (underlined on hover and focus; `aria-current`
 *   on the hub), then the terminal as plain text when one is set ("T1"; no code chip);
 * - **Sections**, which opens the Sections panel (`SectionsSheet`, the same list as the hub's grid);
 * - on desktop the **Flights** pill to the airport's board, filled on the board itself.
 *
 * An airport that offers no section (Pangkor and the other directory-only airports, LN-1d) shows its
 * name alone. The bar is sticky (`[data-local-nav]` in globals.css, S0): the site header scrolls away
 * above it on airport pages and returns on an upward scroll (`ScrollChrome`, D-8).
 */
export function AirportLocalNav({ slug }: AirportLocalNavProps) {
  const t = useT();
  const lang = useLang();
  const nav = useNavData();
  const terminal = useTerminalParam(slug);
  const path = stripLocale(usePathname() ?? `/${slug}`);
  const model = airportNav(slug, nav);
  const name = airportName(model.airport, lang);
  const hasFlights = model.sections.some((section) => section.id === 'flights');
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // The bar persists across the airport's pages: a navigation closes the panel (state adjusted
  // during render, not in an effect), and so does hiding the page (Next.js keeps it mounted).
  const [shownPath, setShownPath] = useState(path);
  if (shownPath !== path) {
    setShownPath(path);
    if (open) setOpen(false);
  }
  useLayoutEffect(() => () => setOpen(false), []);
  // While open, the bar is lifted above the site header and the phone bar (its panel dims them).
  useEffect(() => {
    const bar = button.current?.closest('[data-local-nav]');
    if (!bar) return;
    bar.toggleAttribute('data-open', open);
  }, [open]);

  const board = sectionPath(model.airport, 'flights');
  const onBoard = path === board;
  const terminalNumber = terminal?.replace(/^T/, '');

  return (
    <Container className="local-nav-bar">
      <span className="local-nav-place">
        <LocaleLink href={`/${model.airport}`} aria-current={path === `/${model.airport}` ? 'page' : undefined} className="local-nav-name">
          {name}
        </LocaleLink>
        {terminalNumber ? (
          <span className="local-nav-terminal" data-local-nav-terminal="">
            <span aria-hidden="true">{terminal}</span>
            <span className="sr-only">{t('airportPages.localNav.terminal', { number: terminalNumber })}</span>
          </span>
        ) : null}
      </span>
      {model.sections.length > 0 ? (
        <span className="local-nav-actions">
          <button
            ref={button}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-haspopup="dialog"
            onClick={() => setOpen((value) => !value)}
            className="local-nav-sections"
          >
            {t('siteNav.localNav.sections')}
            <Icon name="chevron-down" strokeWidth={2} className={cn('size-4 motion-ok:transition-transform motion-ok:duration-fast', open && 'rotate-180')} />
          </button>
          {/* Round 15 verify (L-8): without JavaScript the button cannot open its panel, so a link to the
              hub's sections grid takes its place (the button is hidden by `@media (scripting: none)`).
              React renders a <noscript> on the server and leaves its content alone when hydrating. */}
          <noscript>
            <a href={`/${lang}/${model.airport}#hub-everything`} className="local-nav-sections" data-sections-fallback="">
              {t('siteNav.localNav.sections')}
            </a>
          </noscript>
          <SectionsSheet
            id={panelId}
            airport={model.airport}
            terminal={terminal}
            currentPath={path}
            open={open}
            onClose={() => setOpen(false)}
            triggerRef={button}
          />
          {hasFlights ? (
            <LocaleLink href={board} aria-current={onBoard ? 'page' : undefined} className="local-nav-pill">
              <Icon name="plane-takeoff" strokeWidth={1.75} className="size-4" />
              {t('siteNav.localNav.flights')}
            </LocaleLink>
          ) : null}
        </span>
      ) : null}
    </Container>
  );
}
