import { LocaleLink } from '@/components/common/locale-link';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';
import type { Translator } from '@/lib/i18n';
import { CORPORATE_SECTIONS, type CorporateNavId } from './corporate-sections';
import { TabsScroller } from './tabs-scroller';

const LINK_BASE =
  'inline-flex min-h-11 items-center gap-2 rounded-sm px-2.5 text-on-inverse-dim transition-colors duration-fast hover:text-on-inverse aria-[current=page]:text-on-inverse';
const LINK = `${LINK_BASE} type-body-sm aria-[current=page]:font-semibold`;

/**
 * The corporate register's own band under the site header: the section links (a disclosure on
 * phones, a row from `lg`), the current page marked with `aria-current` and an underline, and a
 * way back to the passenger site. Server-rendered: the current page comes from the caller.
 *
 * Round 14 (spec 2.6): no gold. The band's lower edge is a neutral `line` hairline; in the phone
 * list the current page is the system's selected pill (`fill`, `ink`, 600); in the desktop row it
 * keeps a 2 px underline in the band's own ink (`on-inverse`: the spec's `ink` would be navy on
 * navy here), drawn in CanvasText in forced colours.
 */
export function CorporateNav({ current, t }: { current: CorporateNavId; t: Translator }) {
  const items = [
    { id: 'overview' as const, href: '/corporate', label: t('corporatePages.nav.overview') },
    ...CORPORATE_SECTIONS.map((section) => ({ id: section.id, href: section.href, label: t(section.label) })),
  ];
  const currentLabel = items.find((item) => item.id === current)?.label ?? items[0].label;

  const passenger = (
    <LocaleLink href="/" className={cn(LINK, 'shrink-0 font-medium text-on-inverse')}>
      <Icon name="arrow-left" size="sm" strokeWidth={1.75} />
      {t('corporatePages.nav.passengerSite')}
    </LocaleLink>
  );

  return (
    <nav aria-label={t('corporatePages.nav.label')} className="relative bg-inverse text-on-inverse">
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-line" />
      <Container>
        {/* Phones, tablets and small laptops: register name, way back, and a disclosure with the sections.
            Round 11: up to 1280 px, since the tenth section (Leadership) no longer fits one row at 1024. */}
        <div className="xl:hidden">
          <div className="flex items-center justify-between gap-3">
            <LocaleLink
              href="/corporate"
              aria-current={current === 'overview' ? 'page' : undefined}
              className={cn(LINK_BASE, 'type-eyebrow -ml-2.5 text-on-inverse')}
            >
              {t('corporatePages.title')}
            </LocaleLink>
            {passenger}
          </div>
          <details className="group/cnav -mx-2.5 border-t border-on-inverse-dim/25 pb-1">
            <summary className="type-body-sm flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-sm px-2.5 text-on-inverse [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-baseline gap-2">
                <span className="text-on-inverse-dim">{t('corporatePages.nav.menu')}</span>
                <span className="font-semibold">{currentLabel}</span>
              </span>
              <Icon name="chevron-down" size="sm" strokeWidth={1.75} className="shrink-0 transition-transform duration-fast group-open/cnav:rotate-180" />
            </summary>
            <ul className="grid gap-x-4 pb-2 sm:grid-cols-2">
              {items.map((item) => (
                <li key={item.id}>
                  <LocaleLink href={item.href} aria-current={item.id === current ? 'page' : undefined} className={cn(LINK, 'flex w-full rounded-pill aria-[current=page]:bg-fill aria-[current=page]:text-ink')}>
                    {item.label}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </details>
        </div>

        {/* Desktop: one row of sections, the way back on the right. Polish X3: always one line, in both
            languages. The tabs are a little tighter (8 px sides, was 10), so the Malay row (1,002 px
            of tabs at 10 px) fits the 1,144 px band with the way back; where it still does not (a
            wider system font, larger text) the row scrolls sideways with a fade at the edge that has
            more, the current tab scrolled into view (it wrapped, leaving "Hubungi" alone on a second
            row). The focus ring is drawn inside each tab, so the scrolling row cannot clip it. */}
        <div className="hidden items-center justify-between gap-4 xl:flex">
          <TabsScroller className="scroll-fade-x -ml-2 min-w-0 flex-1 overflow-x-auto scroll-px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="flex items-center">
              {items.map((item) => (
                <li key={item.id} className="shrink-0">
                  <LocaleLink
                    href={item.href}
                    aria-current={item.id === current ? 'page' : undefined}
                    className={cn(
                      item.id === 'overview' ? cn(LINK_BASE, 'type-eyebrow mr-2 text-on-inverse') : LINK,
                      'relative px-2 whitespace-nowrap focus-visible:focus-ring-inset after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-pill after:bg-on-inverse after:opacity-0 after:forced-color-adjust-none aria-[current=page]:after:opacity-100 forced-colors:after:bg-[CanvasText]',
                    )}
                  >
                    {item.label}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </TabsScroller>
          {passenger}
        </div>
      </Container>
    </nav>
  );
}
