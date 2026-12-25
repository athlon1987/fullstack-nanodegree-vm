import type { ReactNode } from 'react';
import { CLASSIFICATION_LABELS, airportSlugs, getNotices, getSource, pick, resolveSources, type Airport, type Lang, type Provenance } from '@/content';
import { GROUP_CONTACTS } from '@/content/airports';
import { heroForAirport, type ImageId } from '@/content/images';
import { airportMotionFor, type VideoId } from '@/content/videos';
import { cn } from '@/lib/cn';
import type { Translator } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { SECTION_NODE, airportName, airportNav, siteNode, type AirportNav } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { JsonLd, airportJsonLd } from '@/lib/seo';
import { HubClock, HubStatusLine, type StatusNotice } from '@/components/airport/hub-live';
import { hubFacts } from '@/components/airport/hub-facts';
import { airportSectionMetadata, loadAirportPage, type AirportPageParams } from '@/components/airport/section-page';
import { AnswerList, AnswerRow } from '@/components/common/answer-row';
import { AddressText } from '@/components/common/address-text';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { MissingPage } from '@/components/common/missing-page';
import { PageCredits } from '@/components/common/page-credits';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { DeparturesPreview } from '@/components/flights/departures-preview';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { objectPosition, toMediaImage, videoPosterImage, type MediaImage } from '@/components/ui/media';
import { blurBackground, photoAttributes } from '@/components/ui/photo';

/** Every airport in the registry gets a hub, including directory-only ones. */
export function generateStaticParams() {
  return airportSlugs().map((airport) => ({ airport }));
}

/**
 * The hub is fully static for every listed airport. An unknown code then waits for the complete
 * render instead of serving the fallback shell, so its first response is already a 404.
 */
export const ensureStatic = 'navigation';

export function generateMetadata({ params }: PageProps<'/[lang]/[airport]'>) {
  return airportSectionMetadata(params, 'overview');
}

/**
 * The airport hub (round 15, spec 3.3 to 3.5; mockup kul): the glance first, then a few calm screens.
 *
 * - **Full** (three or more offered sections: KLIA, Penang, Kota Kinabalu): the title (on desktop over
 *   the airport's still photograph), every offered section as equal tiles and the Meeting row (one
 *   phone screen), the next five departures, "Good to know" (at most three facts, each with its tag,
 *   the fact the link), "About {airport}" and "Sources and dates", both closed.
 * - **Short** (one or two sections: Kuching, Langkawi, Subang and the other board airports): the
 *   title, the tiles in one row, the next departures, the one plain line naming what is not here
 *   yet, About.
 * - **Directory only** (no section: Pangkor and 17 more): the title, one honest sentence, where to
 *   check today, the airports with a full guide, About. No tiles, no empty block (round 14's Pangkor
 *   bug was an empty section).
 *
 * The tiles and the Meeting row are `airportNav(slug)`, the list the Sections panel shows (LN-T2,
 * PG-T2). Missing sections are named once, here only, as plain text with one link to the gaps list
 * (LN-T6). `params` is awaited without a page-level `<Suspense>` (round 2): every airport is listed
 * by `generateStaticParams` and `ensureStatic` refuses any other, so nothing waits on a request.
 */
export default function AirportPage({ params }: PageProps<'/[lang]/[airport]'>) {
  return <Hub params={params} />;
}

type Template = 'full' | 'short' | 'directory';

/** Which hub template an airport gets (spec 3.3 to 3.5), from the sections it offers. */
function templateFor(nav: AirportNav): Template {
  if (nav.sections.length === 0) return 'directory';
  return nav.sections.length <= 2 ? 'short' : 'full';
}

/** The build's time (a constant from next.config.ts, never the clock): notices that ended before it are left out. */
const BUILD_TIME = Date.parse(process.env.MA_BUILD_TIME ?? '');

/** A notice the status line may show: an advisory or warning of this airport that has not ended by the build. */
function statusNotices(slug: string, lang: Lang): { notices: StatusNotice[]; initial?: string } {
  const notices = getNotices(slug)
    .filter((notice) => notice.airport === slug && (notice.severity === 'advisory' || notice.severity === 'warning'))
    .filter((notice) => !notice.validTo || !Number.isFinite(BUILD_TIME) || Date.parse(notice.validTo) >= BUILD_TIME)
    .map((notice) => ({ id: notice.id, title: pick(notice.title, lang), validFrom: notice.validFrom, validTo: notice.validTo }));
  const live = (notice: StatusNotice) =>
    Number.isFinite(BUILD_TIME) && (!notice.validFrom || BUILD_TIME >= Date.parse(notice.validFrom)) && (!notice.validTo || BUILD_TIME <= Date.parse(notice.validTo));
  return { notices, initial: notices.find(live)?.id };
}

/** The still photograph of a full hub on desktop: the video's poster frame where the airport has a clip, else its photograph. */
function hubStill(airport: Airport, lang: Lang): { image: MediaImage; credit: ImageId | VideoId } | undefined {
  const video = airportMotionFor(airport.slug)?.video;
  if (video) return { image: videoPosterImage(video, lang, { decorative: true }), credit: video.id as VideoId };
  const photo = heroForAirport(airport.slug);
  return photo ? { image: toMediaImage(photo, lang, { decorative: true }), credit: photo.id as ImageId } : undefined;
}

async function Hub({ params }: { params: AirportPageParams }) {
  if (!airportSlugs().includes((await params).airport)) return <MissingPage />;
  const { lang, t, airport, content } = await loadAirportPage(params);
  const nav = airportNav(airport.slug, navData());
  const template = templateFor(nav);
  const name = airportName(airport.slug, lang);
  const place = airport.city === airport.state ? airport.city : `${airport.city}, ${airport.state}`;
  const still = template === 'full' ? hubStill(airport, lang) : undefined;
  const status = statusNotices(airport.slug, lang);
  const facts = template === 'full' ? hubFacts(airport.slug, t) : [];
  const hasFlights = nav.sections.some((section) => section.id === 'flights');
  const gaps = gapsHref(airport.slug);
  const tag = (provenance: Provenance) => ({ provenance, label: t(`provenance.${provenance}.short`) });

  // Missing sections, named once (spec 2.5): "Not in this prototype yet: shops and food, transit."
  const missing =
    nav.missing.length > 0 ? (
      <p data-block="not-yet" className="type-body-sm text-ink-2">
        {t('siteNav.localNav.missing', { sections: nav.missing.map((id) => t(siteNode(SECTION_NODE[id]).labelKey).toLocaleLowerCase(lang)).join(', ') })}{' '}
        {/* `min-h-6`: the link ends the sentence (an inline target, 24 px tall), so its line is not a
            44 px box on phones (BU-1, I4). */}
        <LocaleLink href={gaps} className="link-action min-h-6 whitespace-nowrap">
          {t('siteNav.localNav.soFar')}
          <Icon name="chevron-right" size="xs" strokeWidth={2} />
        </LocaleLink>
      </p>
    ) : null;

  const airlineNames = content.airlines.map((airline) => airline.name);
  const airlineSources = resolveSources([...new Set(content.airlines.flatMap((airline) => airline.sources))]);
  const sources = [
    { heading: t('airportPages.hub.about', { airport: name }), sources: [...resolveSources(airport.sources), ...airlineSources] },
    ...(facts.length > 0 ? [{ heading: t('airportPages.hub.goodToKnow', { airport: name }), sources: resolveSources([...new Set(facts.flatMap((fact) => fact.sources))]) }] : []),
  ];

  return (
    <>
      <JsonLd data={airportJsonLd(airport, lang)} />
      <HubTitle
        shortName={name}
        name={airport.name}
        line={
          template === 'directory' ? (
            `${pick(CLASSIFICATION_LABELS[airport.classification], lang)}\u00a0· ${place}`
          ) : (
            <>
              {/* Round 15 verify (V5-05): the separator stays with the place (a no-break space before it),
                  so a wrapped line starts with the time, never with "·". */}
              {place}
              {'\u00a0· '}
              <HubClock timeZone={airport.timezone} />
            </>
          )
        }
        still={still?.image}
        status={status.notices.length > 0 ? <HubStatusLine notices={status.notices} initial={status.initial} href={`/notices#notices-${airport.slug}`} onPhoto={false} /> : null}
        chapters={template === 'directory' ? null : (
          <ChapterNav t={t} name={name} sections={nav.sections} meeting={nav.meeting ? { href: nav.meeting.href, label: t(nav.meeting.labelKey, { airport: name }) } : undefined} />
        )}
      />

      {template === 'directory' ? <DirectoryOnly t={t} lang={lang} gaps={gaps} /> : null}

      {hasFlights ? (
        <Container className={template === 'short' ? 'mt-6 md:mt-18' : 'mt-14 md:mt-18'}>
          {/* With the "Not in this prototype yet" line below, that line's link is the hub's one link to
              About this prototype besides the banner and the footer (BU-6d, I4). */}
          <DeparturesPreview airport={airport.slug} heading="next" demoLink={!missing} />
        </Container>
      ) : null}

      {/* After the departures on every template (spec 3.4 block 5), so the first phone screen keeps to
          the airport's own sections. */}
      {missing && template !== 'directory' ? <Container className="mt-6 md:mt-10">{missing}</Container> : null}

      {facts.length > 0 ? (
        <Container as="section" aria-labelledby="hub-good-to-know" data-block="good-to-know" className="mt-14 md:mt-18">
          <h2 id="hub-good-to-know" className="mb-6 text-[2rem] leading-[1.08] font-semibold tracking-[-0.025em] text-balance text-ink md:mb-8 md:text-5xl">
            {t('airportPages.hub.goodToKnow', { airport: name })}
          </h2>
          <AnswerList layout="columns" labelledBy="hub-good-to-know">
            {facts.map((fact) => (
              <AnswerRow key={fact.id} href={fact.href} fact={fact.text} tag={tag(fact.provenance)} />
            ))}
          </AnswerList>
        </Container>
      ) : null}

      {/* A short hub's About follows its not-yet line closely (I4: BU-1, 1,800 px at 390). */}
      <Container
        data-block="closers"
        className={cn('flex flex-col gap-2 md:pb-6', template === 'full' ? 'mt-14 pb-8 md:mt-16' : template === 'short' ? cn(missing ? 'mt-3' : 'mt-6', 'pb-2 md:mt-14') : 'mt-8 pb-6 md:mt-14')}
      >
        <AboutAirport
          t={t}
          lang={lang}
          airport={airport}
          name={name}
          place={place}
          template={template}
          airlineNames={airlineNames}
          airlinesOfficial={content.airlines.length > 0 && content.airlines.every((airline) => airline.basis !== 'third-party')}
        >
          {/* A short or directory-only hub has a few facts (codes, place, airlines), so their sources sit
              inside "About {airport}": one closed row, not two (spec 3.5's drawing; BU-1 and BU-2, I4). */}
          {template !== 'full' ? <SourcesDisclosure t={t} airport={{ name, gapsHref: gaps }} groups={sources} id="hub-sources" className="mt-4" /> : null}
        </AboutAirport>
        {template !== 'full' ? null : <SourcesDisclosure t={t} airport={{ name, gapsHref: gaps }} groups={sources} id="hub-sources" />}
        {still ? <PageCredits lang={lang} ids={[still.credit]} className="mt-4 max-md:hidden" /> : null}
      </Container>
    </>
  );
}

/** A 1 × 1 transparent GIF: what a phone's `<img>` shows, so the desktop photograph is never fetched there. */
/**
 * The hub's title (spec 3.3 block 2): the h1 (the place's full name, P11) and one line (place and
 * airport time; a directory-only airport's type and place). Phones: a plain block, no image. Desktop:
 * a full hub sits on its still photograph (400 px, the title over a scrim), fetched only from 48rem
 * (`<picture>`), never on a phone.
 */
/**
 * Round 16 (the Apple-style mockups): the airport's name large and centred, its full name and place
 * under it, then the row of its sections (the whole airport at a glance), then the photograph full
 * width with nothing over it.
 */
function HubTitle({ shortName, name, line, still, status, chapters }: { shortName: string; name: string; line: ReactNode; still?: MediaImage; status: ReactNode; chapters: ReactNode }) {
  return (
    <div data-block="hub-title" className="relative">
      <Container className="pt-10 text-center md:pt-16">
        <h1 className="text-[3rem] leading-none font-semibold tracking-[-0.03em] text-balance text-ink md:text-[6rem]">{shortName}</h1>
        {name !== shortName ? <p className="mt-3 text-[1.1875rem] leading-snug tracking-[-0.01em] text-balance text-ink md:mt-4 md:text-2xl">{name}</p> : null}
        <p className="type-body mt-1 text-ink-3">{line}</p>
        {status}
      </Container>
      {chapters}
      {still ? (
        <div className="relative mt-10 h-[17.5rem] overflow-hidden bg-page-subtle md:mt-14 md:h-[37.5rem]">
          <HubStill image={still} />
        </div>
      ) : null}
    </div>
  );
}

/**
 * The airport's sections as Apple's chapter row: a thin icon over a short label, no boxes. It keeps
 * the `hub-everything` anchor that the local nav's no-script Sections link points to (L-8).
 */
function ChapterNav({ t, name, sections, meeting }: { t: Translator; name: string; sections: AirportNav['sections']; meeting?: { href: string; label: string } }) {
  return (
    <Container as="section" aria-labelledby="hub-everything" data-block="hub-grid" className="mt-8 md:mt-12">
      <h2 id="hub-everything" className="sr-only">
        {t('siteNav.localNav.everythingAt', { airport: name })}
      </h2>
      <ul aria-labelledby="hub-everything" className="mx-auto flex max-w-[60rem] flex-wrap justify-center gap-x-1 gap-y-5 md:gap-x-4">
        {sections.map((section) => (
          <li key={section.id} data-section={section.id}>
            <LocaleLink href={section.href} className="group flex w-[5.25rem] flex-col items-center gap-2 rounded-lg py-1 text-center text-ink md:w-24">
              <Icon name={section.icon} size="xl" strokeWidth={1.25} className="text-ink transition-colors duration-fast group-hover:text-primary-ink" />
              <span className="text-xs leading-tight tracking-[-0.01em] group-hover:text-primary-ink">{t(section.tileLabelKey)}</span>
            </LocaleLink>
          </li>
        ))}
      </ul>
      {meeting ? (
        <p className="mt-5 text-center">
          <LocaleLink href={meeting.href} className="link-action">
            {meeting.label}
            <Icon name="chevron-right" size="xs" strokeWidth={2} />
          </LocaleLink>
        </p>
      ) : null}
    </Container>
  );
}

function HubStill({ image }: { image: MediaImage }) {
  const attributes = photoAttributes(image.src, '100vw', { quality: 65 });
  const position = objectPosition(image.focal);
  return (
    <div aria-hidden="true" className="absolute inset-0" style={blurBackground(image.blurDataURL, position)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the site's own srcset (`photoAttributes`), as before */}
      <img src={attributes.src} srcSet={attributes.srcSet} sizes="100vw" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: position }} />
    </div>
  );
}

/** A directory-only airport (spec 3.5): one honest sentence, where to check today, the airports with a full guide. */
function DirectoryOnly({ t, lang, gaps }: { t: Translator; lang: Lang; gaps: string }) {
  const official = getSource('mahb-airports-site');
  const group = GROUP_CONTACTS[0];
  const full = Object.entries(navData().offered)
    .filter(([, sections]) => sections.length >= 3)
    .map(([slug]) => slug);
  return (
    <Container data-block="directory-only" className="mt-5 flex flex-col gap-8">
      <p className="type-body max-w-reading text-ink">
        {t('airportPages.hub.directoryOnly')}{' '}
        <LocaleLink href={gaps} className="link-action whitespace-nowrap">
          {t('siteNav.localNav.soFar')}
          <Icon name="chevron-right" size="xs" strokeWidth={2} />
        </LocaleLink>
      </p>
      <section aria-labelledby="hub-check-today" data-where-to-check="">
        <h2 id="hub-check-today" className="type-title-md text-ink">
          {t('airportPages.hub.whereToCheck')}
        </h2>
        <ul className="mt-2 flex flex-col gap-1">
          {official ? (
            <li>
              <ExternalLink href={official.url} variant="action" className="type-body">
                {t('airportPages.hub.officialSite')}
              </ExternalLink>
            </li>
          ) : null}
          {group?.href ? (
            <li>
              <a href={group.href} className="link-action type-body">
                <Icon name="phone" size="sm" strokeWidth={1.75} />
                {t('airportPages.hub.groupLine', { phone: group.value })}
              </a>
            </li>
          ) : null}
        </ul>
      </section>
      <p data-full-guides="" className="type-body text-ink">
        {t('airportPages.hub.fullGuides')}{' '}
        {full.map((slug, index) => (
          <span key={slug}>
            {index > 0 ? <span aria-hidden="true"> · </span> : null}
            <LocaleLink href={`/${slug}`} className="link">
              {airportName(slug, lang)}
            </LocaleLink>
          </span>
        ))}
      </p>
    </Container>
  );
}

/**
 * "About {airport}" (spec 3.3 block 6, 3.4 block 6, 3.5): closed. Codes, type, location and airlines,
 * each with its tag; the airport's own contacts and "All contacts ›" on a full hub; "Where to check
 * today" (the official website and the group line) on a short one. A directory-only airport keeps its
 * code and location, tagged, and nothing unverified.
 */
function AboutAirport({
  t,
  lang,
  airport,
  name,
  place,
  template,
  airlineNames,
  airlinesOfficial,
  children,
}: {
  t: Translator;
  lang: Lang;
  airport: Airport;
  name: string;
  place: string;
  template: Template;
  airlineNames: string[];
  airlinesOfficial: boolean;
  children?: ReactNode;
}) {
  type Field = (typeof airport.unverifiedFields)[number];
  const provenanceOf = (...fields: Field[]): Provenance => (fields.some((field) => airport.unverifiedFields.includes(field)) ? 'estimated' : 'official');
  const codes = [airport.code, template === 'directory' ? undefined : airport.icao].filter(Boolean).join(' · ');
  const codeFields: Field[] = template !== 'directory' && airport.icao ? ['code', 'icao'] : ['code'];
  const airlines =
    airlineNames.length > 3 ? t('airportPages.hub.airlinesMore', { names: airlineNames.slice(0, 3).join(', '), count: airlineNames.length - 3 }) : airlineNames.join(', ');
  const rows: { key: string; label: string; value: ReactNode; provenance: Provenance }[] = [
    { key: 'codes', label: t('airportPages.hub.codes'), value: codes, provenance: provenanceOf(...codeFields) },
    ...(template === 'directory'
      ? []
      : [{ key: 'type', label: t('airportPages.hub.classification'), value: pick(CLASSIFICATION_LABELS[airport.classification], lang), provenance: provenanceOf('network-membership') }]),
    { key: 'location', label: t('airportPages.hub.location'), value: place, provenance: provenanceOf('location') },
    ...(airlineNames.length > 0 && template !== 'directory'
      ? [{ key: 'airlines', label: t('airportPages.hub.airlines'), value: <span data-airlines="">{airlines}</span>, provenance: (airlinesOfficial ? 'official' : 'estimated') as Provenance }]
      : []),
  ];
  const groupValues = new Set(GROUP_CONTACTS.map((contact) => contact.value));
  const own = template === 'full' ? airport.contacts.filter((contact) => !groupValues.has(contact.value)) : [];
  const official = getSource('mahb-airports-site');
  const group = GROUP_CONTACTS[0];
  return (
    <details data-about="" className="sources-disclosure">
      <summary>
        <span>{t('airportPages.hub.about', { airport: name })}</span>
        <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="sources-disclosure-icon" />
        <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="sources-disclosure-icon" />
      </summary>
      <div className="sources-disclosure-body">
        <dl className="flex flex-col divide-y divide-line border-y border-line">
          {rows.map((row) => (
            <div key={row.key} data-row="" className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
              <dt className="type-body-sm w-28 shrink-0 font-semibold text-ink-2">{row.label}</dt>
              <dd className="type-body flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-ink">
                <span className="min-w-0">{row.value}</span>
                <ProvenanceTagView provenance={row.provenance} label={t(`provenance.${row.provenance}.short`)} />
              </dd>
            </div>
          ))}
        </dl>
        {own.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-2">
            {own.map((contact) => (
              <li key={`${contact.kind}-${contact.value}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="type-body-sm text-ink-2">{pick(contact.label, lang)}</span>
                {contact.href ? (
                  contact.href.startsWith('http') ? (
                    <ExternalLink href={contact.href} className="type-body text-ink">
                      <AddressText value={contact.value} />
                    </ExternalLink>
                  ) : (
                    <a href={contact.href} className="link type-body text-ink">
                      {contact.href.startsWith('mailto:') ? <AddressText value={contact.value} /> : contact.value}
                    </a>
                  )
                ) : (
                  <span className="type-body font-semibold text-ink">{contact.value}</span>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        {template === 'short' ? (
          <div className="mt-4">
            <p className="type-body-sm font-semibold text-ink">{t('airportPages.hub.whereToCheck')}</p>
            <ul className="mt-1 flex flex-col gap-1">
              {official ? (
                <li>
                  <ExternalLink href={official.url} variant="action" className="type-body-sm">
                    {t('airportPages.hub.officialSite')}
                  </ExternalLink>
                </li>
              ) : null}
              {group?.href ? (
                <li>
                  <a href={group.href} className="link-action type-body-sm">
                    {t('airportPages.hub.groupLine', { phone: group.value })}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
        {template !== 'directory' ? (
          <LocaleLink href="/help/contact" className="link-action type-body-sm mt-4">
            {t('airportPages.hub.allContacts')}
            <Icon name="chevron-right" size="xs" strokeWidth={2} />
          </LocaleLink>
        ) : null}
        {children}
      </div>
    </details>
  );
}
