'use client';

import { usePathname } from 'next/navigation';
import { useMemo, type MouseEvent as ReactMouseEvent } from 'react';
import { cn } from '@/lib/cn';
import { useAirportContext } from '@/lib/hooks';
import { getAirport } from '@/content/airports';
import { useLang, useT } from '@/lib/i18n/client';
import { localeHref, stripLocale } from '@/lib/locale';
import { JsonLd } from '@/lib/seo/json-ld';
import { absoluteUrl } from '@/lib/seo/site';
import { useNavData } from '@/lib/nav/nav-data-context';
import { resolveItems, sectionLinkHref, type SectionId } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { footerTrail } from './footer-trail';
import { overlays } from './overlay-store';

/*
 * Round 15 (spec 2.7): the footer's few client parts. The directory itself is server-rendered
 * (`site-footer.tsx`); only what follows the remembered airport (the section links and the Meeting
 * row), Display settings (it opens the panel in place) and the breadcrumb (it reads the path) run
 * in the browser, so the footer adds little to every page's script and hydration.
 */

/** The footer's link style (on the midnight band: secondary ink, underlined on hover). */
export const FOOTER_LINK =
  'rounded-sm text-ink-2 underline decoration-transparent underline-offset-4 transition-colors duration-fast hover:text-ink hover:decoration-current';

/**
 * A section link under the network rule (spec 2.2, 2.7): the server HTML carries the network link
 * (the picker, or the one airport that offers the section); after hydration it points into the
 * remembered airport where that airport offers the section, else it keeps the network link. Same
 * label, same size: nothing moves.
 */
export function FooterSectionLink({ section, href, label, className }: { section: SectionId; href: string; label: string; className?: string }) {
  const nav = useNavData();
  const { selection } = useAirportContext();
  return (
    <LocaleLink href={selection ? sectionLinkHref(section, { nav, selection }) : href} className={className}>
      {label}
    </LocaleLink>
  );
}

/**
 * The Meeting someone row (spec 2.2, 2.7): "Meeting someone at: KLIA · Penang · Kota Kinabalu" with
 * none chosen (or with an airport that has no meeting page), "Meeting someone at KLIA" with KLIA,
 * Penang or Kota Kinabalu chosen. Each separator stays on the line of the airport before it.
 */
export function FooterMeetingRow({ rowClass }: { rowClass: string }) {
  const t = useT();
  const nav = useNavData();
  const { selection } = useAirportContext();
  const link = useMemo(() => resolveItems(['meeting'], { t, nav, selection })[0], [t, nav, selection]);
  if (!link) return null;
  if (!link.links || link.links.length < 2) {
    return (
      <li className="flex">
        <LocaleLink href={link.href} className={cn(FOOTER_LINK, rowClass)}>
          {link.label}
        </LocaleLink>
      </li>
    );
  }
  return (
    <li className="flex flex-wrap items-center gap-x-1.5">
      <span className={cn(rowClass, 'text-ink-2')}>{link.label}</span>
      {/* V5-05: each separator stays with the airport before it ("Penang ·"), so a wrapped line
          never starts with "·". */}
      {link.links.map((entry, position, all) => (
        <span key={entry.airport} className="inline-flex items-center gap-x-1.5 whitespace-nowrap">
          <LocaleLink href={entry.href} className={cn(FOOTER_LINK, rowClass)}>
            {entry.label}
          </LocaleLink>
          {position < all.length - 1 ? (
            <span aria-hidden="true" data-separator="" className="text-ink-3">
              ·
            </span>
          ) : null}
        </span>
      ))}
    </li>
  );
}

/** Display settings: a link to `/accessibility#settings` (it works without JavaScript) that opens the display panel in place on a plain click. */
export function DisplaySettingsLink({ href, label, className }: { href: string; label: string; className?: string }) {
  const onClick = (event: ReactMouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    overlays.openPreferences();
  };
  return (
    <LocaleLink href={href} onClick={onClick} className={className}>
      {label}
    </LocaleLink>
  );
}

/**
 * The breadcrumb at the top of the footer, desktop only (spec 2.7, 3.1: it replaces the breadcrumbs
 * in the content area; the pages keep their breadcrumb JSON-LD). Derived from the path and the site
 * tree (`footerTrail`); nothing on the home page or on a path the tree does not name. It reads
 * `usePathname`, so the footer renders it inside `<Suspense>`: on routes whose params are not all
 * prerendered (a flight) it arrives with the page's stream, far below the first screen.
 */
export function FooterBreadcrumb() {
  const t = useT();
  const lang = useLang();
  const pathname = usePathname();
  const path = stripLocale(pathname ?? '/');
  const trail = useMemo(() => footerTrail(path, t), [path, t]);
  if (trail.length === 0) return null;
  // The airport pages (hub, sections, Meeting, a flight, an outlet) lost their content-area breadcrumb
  // and its BreadcrumbList with it (spec 3.1); the trail's own JSON-LD keeps it in the page for them
  // (spec 2.7: "breadcrumb JSON-LD stays in the page", A-30; I2). The network pages emit their own.
  const airportPage = Boolean(getAirport(path.split('/').filter(Boolean)[0] ?? ''));
  const structured = airportPage
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        // The current page, last, is listed without a link of its own (as `Breadcrumbs` did).
        itemListElement: trail.map((step, index) => ({ '@type': 'ListItem', position: index + 1, name: step.label, ...(step.current ? {} : { item: absoluteUrl(localeHref(lang, step.href)) }) })),
      }
    : null;
  return (
    <nav aria-label={t('nav.breadcrumbLabel')} data-footer-breadcrumb="" className="mb-6 border-b border-[rgb(255_255_255/0.14)] pb-4 max-md:hidden">
      {structured ? <JsonLd data={structured} /> : null}
      <ol className="type-body-sm flex flex-wrap items-center gap-x-1.5 gap-y-1 text-ink-2">
        {trail.map((step, index) => (
          <li key={step.href} className="flex min-h-6 items-center gap-1.5">
            {index > 0 ? <Icon name="chevron-right" size="xs" strokeWidth={2} className="text-ink-3" /> : null}
            {step.current ? (
              <span aria-current="page" className="text-ink">
                {step.label}
              </span>
            ) : (
              <LocaleLink href={step.href} className={FOOTER_LINK}>
                {step.label}
              </LocaleLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
