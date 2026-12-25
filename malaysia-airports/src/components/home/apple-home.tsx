import type { ReactNode } from 'react';
import { getAirport, localizeAirport } from '@/content/airports';
import { IMAGES } from '@/content/images';
import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import type { homePagesEn } from '@/lib/i18n/features/home';
import { LocaleLink } from '@/components/common/locale-link';
import { DeferredImage } from '@/components/ui/deferred-image';
import { HomeFlightField } from './home-flight-field';
import { HOME_PANEL_IMAGES } from './home-media';

/*
 * Round 16 home (the Apple-style mockups, `1-home-desktop.jpg`, `3-phone-home-klia-menu.jpg`):
 * a white headline block with the one flight field, full-width photo panels whose words sit on a
 * plain ground above the photograph (never over it), then the airports as a plain list. No icon
 * tiles, no badges, no video.
 */


/** The airports the list names, in the mockup's order, then "See all 39 airports". */
const LISTED_AIRPORTS = ['kul', 'pen', 'bki', 'kch', 'lgk', 'szb', 'myy', 'kbr'] as const;

/** Apple's text link: blue, a chevron after it, underlined on hover. */
export function AppleLink({ href, children, onDark, className }: { href: string; children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <LocaleLink
      href={href}
      className={cn(
        'inline-flex min-h-11 items-center gap-1 text-[1.0625rem] tracking-[-0.01em] underline decoration-transparent underline-offset-4 transition-colors duration-fast hover:decoration-current md:text-[1.1875rem]',
        onDark ? 'text-[#2997ff]' : 'text-primary-ink',
        className,
      )}
    >
      {children}
      <span aria-hidden="true">›</span>
    </LocaleLink>
  );
}

export function AppleHomeHero({ lang }: { lang: Lang }) {
  const t = getT(lang);
  return (
    <section aria-labelledby="home-title" data-block="hero" className="px-4 pt-12 pb-12 text-center md:pt-22 md:pb-18">
      <h1 id="home-title" className="text-[2.75rem] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-ink md:text-[5rem]">
        {t('homePages.apple.title')}
      </h1>
      <p className="mx-auto mt-3.5 max-w-[40rem] text-[1.1875rem] leading-snug tracking-[-0.01em] text-balance text-ink md:text-2xl">{t('homePages.apple.lead')}</p>
      <HomeFlightField tone="page" className="mx-auto mt-7 w-full max-w-[40rem] text-left md:mt-10" />
      <div className="mt-3 flex flex-wrap justify-center gap-x-8">
        <AppleLink href="/kul/flights">{t('homePages.apple.flightsLink')}</AppleLink>
        <AppleLink href="/airports">{t('homePages.apple.chooseLink')}</AppleLink>
      </div>
    </section>
  );
}

interface PanelProps {
  title: string;
  lead: string;
  links: { href: string; label: string }[];
  image: (typeof HOME_PANEL_IMAGES)[number];
  dark?: boolean;
  wide?: boolean;
  position?: string;
  lang: Lang;
}

/** One photo panel: the words centred on a plain ground (black or light grey), the photograph below them. */
function Panel({ title, lead, links, image, dark, wide, position }: PanelProps) {
  return (
    <li className={cn('flex flex-col overflow-hidden text-center', dark ? 'bg-midnight text-[#f5f5f7]' : 'bg-page-subtle text-ink', wide ? 'h-[32.5rem] md:col-span-2 md:h-[43.75rem]' : 'h-[32.5rem] md:h-[37.5rem]')}>
      <div className="px-6 pt-10 md:pt-13">
        <h2 className={cn('leading-[1.1] font-semibold tracking-[-0.02em]', wide ? 'text-[2.25rem] md:text-[3.5rem]' : 'text-[1.875rem] md:text-[2.5rem]')}>{title}</h2>
        <p className="mt-1.5 text-[1.1875rem] leading-snug tracking-[-0.01em] md:text-2xl">{lead}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-x-8">
          {links.map((link) => (
            <AppleLink key={link.href} href={link.href} onDark={dark}>
              {link.label}
            </AppleLink>
          ))}
        </div>
      </div>
      <div className="relative mt-7 min-h-0 flex-1 md:mt-10">
        <DeferredImage
          src={IMAGES[image].src}
          alt=""
          sizes={wide ? '100vw' : '(min-width: 48rem) 50vw, 100vw'}
          quality={65}
          blurDataURL={IMAGES[image].blurDataURL}
          style={position ? { objectPosition: position } : undefined}
          className="object-cover"
        />
      </div>
    </li>
  );
}

export function AppleHomePanels({ lang }: { lang: Lang }) {
  const t = getT(lang);
  type AppleKey = keyof typeof homePagesEn.apple;
  const a = (key: AppleKey) => t(`homePages.apple.${key}`);
  return (
    <ul aria-label={a('kliaExplore')} className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3 md:px-3">
      <Panel lang={lang} wide dark image="klia-t1-canopy" title="KLIA" lead={a('kliaLead')} links={[{ href: '/kul', label: a('kliaExplore') }, { href: '/kul/map', label: a('kliaMap') }]} />
      <Panel lang={lang} dark image="klia-ekspres" position="50% 70%" title={a('transportTitle')} lead={a('transportLead')} links={[{ href: '/kul/transport', label: a('transportLink') }]} />
      <Panel lang={lang} dark image="nasi-lemak" title={a('shopsTitle')} lead={a('shopsLead')} links={[{ href: '/kul/shop-dine', label: a('shopsLink') }]} />
      <Panel lang={lang} image="klia-t1-roof" position="50% 85%" title={a('guidesTitle')} lead={a('guidesLead')} links={[{ href: '/guides', label: a('guidesLink') }]} />
      <Panel lang={lang} dark image="pen-terminal" title={a('penangTitle')} lead={a('penangLead')} links={[{ href: '/pen', label: a('penangLink') }]} />
    </ul>
  );
}

export function AppleHomeAirports({ lang }: { lang: Lang }) {
  const t = getT(lang);
  return (
    <section aria-labelledby="home-airports-title" data-block="airports" className="px-4 py-16 text-center md:py-24">
      <h2 id="home-airports-title" className="text-[2rem] leading-[1.08] font-semibold tracking-[-0.025em] text-ink md:text-5xl">
        {t('homePages.apple.airportsTitle')}
      </h2>
      <p className="mx-auto mt-2.5 max-w-[40rem] text-[1.1875rem] leading-snug text-ink-3 md:text-2xl">{t('homePages.apple.airportsLead')}</p>
      <ul className="mx-auto mt-10 grid max-w-[56rem] grid-cols-2 gap-y-5 md:mt-11 md:grid-cols-4">
        {LISTED_AIRPORTS.map((slug) => {
          const record = getAirport(slug);
          if (!record) return null;
          const airport = localizeAirport(record, lang);
          const place = airport.city && airport.city !== airport.shortName ? airport.city : airport.state;
          return (
            <li key={slug}>
              <LocaleLink href={`/${slug}`} className="group inline-block rounded-sm px-2 py-1 text-ink">
                <span className="block text-[1.125rem] font-medium tracking-[-0.01em] group-hover:text-primary-ink md:text-[1.3125rem]">{airport.shortName}</span>
                <span className="block text-sm text-ink-3">{place}</span>
              </LocaleLink>
            </li>
          );
        })}
      </ul>
      <div className="mt-7">
        <AppleLink href="/airports">{t('homePages.apple.airportsAll')}</AppleLink>
      </div>
    </section>
  );
}
