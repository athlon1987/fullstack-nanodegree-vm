import type { ReactNode } from 'react';
import { CLASSIFICATION_LABELS, isMultiTerminal, pick, type Airport, type Lang } from '@/content';
import { heroForAirport } from '@/content/images';
import { airportMotionFor } from '@/content/videos';
import { getT } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { AirportCode } from '@/components/common/airport-code';
import { LocalTime } from '@/components/common/local-time';
import { LocaleLink } from '@/components/common/locale-link';
import type { AirportSectionId } from '@/components/shell/sections';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { HeroMotionControl } from '@/components/ui/hero-motion';
import { toMediaImage } from '@/components/ui/media';
import { AirportBackdrop } from './airport-backdrop';
import { AirportBar } from './airport-bar';
import { SyncAirportContext } from './airport-title';
import { RouteAirportChip } from '@/components/shell/route-airport-chip';
import { SectionNav, TerminalChips } from './section-nav';

export interface AirportHeaderProps {
  airport: Airport;
  lang: Lang;
  /** Sections this airport has, from `airportSections(slug)`. */
  sections: readonly AirportSectionId[];
}

/** A refined pill over the midnight header (smoky glass: legible over any photograph). */

/**
 * The section tabs as an app-like pill bar (redesign round one). It is sticky from `md` up, under
 * the site header, and scrolls sideways with an edge fade and buttons where more tabs wait.
 *
 * The airport chrome around it is `display: contents`, so this bar's containing block is the page
 * itself and it stays stuck for the whole page, not only while the header is in view. The airport
 * layout moves the page's own sticky content (`top-sticky`: board hour headings, filters, the
 * map) below it (`[data-airport-page]`).
 */
function AirportTabsBar({ airport, sections, inPage = false, className }: { airport: Airport; sections: readonly AirportSectionId[]; inPage?: boolean; className?: string }) {
  return (
    <div
      data-airport-tabs=""
      className={cn(
        'z-30 border-b border-line bg-page md:sticky',
        // Inside the page (the overview), `--spacing-sticky` already includes this bar: step back by it.
        inPage ? 'md:top-[calc(var(--spacing-sticky)-3rem)]' : 'md:top-sticky',
        className,
      )}
    >
      <Container>
        <SectionNav slug={airport.slug} name={airport.shortName} sections={sections} />
      </Container>
    </div>
  );
}

/**
 * The cinematic airport header of the overview (redesign round one): the airport's photograph
 * (`heroForAirport`; never another airport's), or a rich branded midnight with the airport's own
 * line drawing while the library has none; the classification and place as one gold kicker, the
 * name as the page's `h1` in display type, and the code, local time and terminal choice as
 * refined pills. `search` (the airport's flight search) sits on the band, so on a phone it is in
 * the first screen. The section pill bar follows.
 *
 * Rendered by the overview page itself (round 2), so it is in the static shell; `globals.css`
 * hides the layout's compact bar while this banner is on the page.
 */
export function AirportBanner({ airport, lang, sections, search }: AirportHeaderProps & { search?: ReactNode }) {
  const t = getT(lang);
  const place = airport.city === airport.state ? airport.city : `${airport.city}, ${airport.state}`;
  const terminals = isMultiTerminal(airport) ? airport.terminals.map((terminal) => ({ id: terminal.id, label: pick(terminal.shortName, lang) })) : [];
  const photo = heroForAirport(airport.slug);
  // Round 11 (client request 2): a key airport's picture moves (AirportBackdrop); its credit names the clip.
  const motion = photo ? airportMotionFor(airport.slug) : undefined;
  const video = motion?.video;
  const credit = video ? `Video: ${video.credit.author}, ${video.credit.licence}` : photo ? toMediaImage(photo, lang, { credit: true }).credit : undefined;

  return (
    <div data-airport-chrome="full" className="contents">
      <div className="relative isolate overflow-hidden bg-midnight" data-hero-motion={motion ? (video ? 'video' : 'drift') : undefined}>
        <AirportBackdrop slug={airport.slug} code={airport.code} lang={lang} variant="hero" />
        {/* Round 11: the Pause/Play button. Polish 0 (critique 11-0, issue 10): in one place on every
            hero, as on the home: the bottom right corner from 768 px, the credit beside it; on a phone
            the top right corner of the photograph's band. */}
        {motion ? <HeroMotionControl video={Boolean(video)} className="top-3 right-3 md:top-auto md:bottom-2" /> : null}
        {/* Redesign 1b: over a photograph the words and the search heading sit on one feathered
            scrim (no visible box; 4.5:1 or more over the brightest part of any photograph). On a
            phone the photograph has the top of the banner to itself, then fades under the words,
            like a travel app's image header. */}
        {/* Polish 1b (critique-redesign1b item 11): on a phone the photograph is a 19rem band of its
            own above the words (13rem of it clear), and their scrim rises only 2.5rem above them. */}
        <Container className={cn('relative pb-8 md:pb-12', photo ? 'pt-52 sm:pt-28 md:pt-20 lg:pt-24' : 'pt-7 sm:pt-12 md:pt-16 lg:pt-20')}>
          {/* Redesign 1c: from 1024 px the photograph carries one cinematic shade (`hero-shade`,
              set by AirportBackdrop) sized to this column, `min(56rem, 60vw)`, so the words need no
              scrim of their own and the photograph reads as one picture; below 1024 px they keep
              the feathered scrim. */}
          <div className={cn('max-w-[56rem] lg:max-w-[min(56rem,60vw)]', photo && 'max-lg:scrim-feather max-sm:[--scrim-feather-top:2.5rem]')}>
            <div className="on-media text-ink">
              {/* Round 14 (spec 2.5, 2.6): a sentence-case eyebrow in the secondary ink, 8 px above the
                  name; no gold dash and no capitals. */}
              <p className="type-eyebrow flex flex-wrap items-center gap-x-2 text-ink-2">
                <span>{pick(CLASSIFICATION_LABELS[airport.classification], lang)}</span>
                <span aria-hidden="true" className="max-sm:hidden">
                  ·
                </span>
                {/* On phones the place takes its own line rather than leaving the dot dangling. */}
                <span className="text-ink-2 max-sm:basis-full">{place}</span>
              </p>
              <h1 className="type-display-xl mt-2 text-balance text-ink">{airport.name}</h1>
              <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-7">
                {/* Redesign round one (critique item 17): identity and time are plain text, the
                    terminals one segmented control, "All airports" a text link. */}
                <span className="type-body-sm inline-flex min-h-9 items-center gap-2 text-ink-2 touch:min-h-11">
                  <AirportCode code={airport.code} name={airport.name} size="sm" className="font-semibold text-ink" />
                  <span aria-hidden="true">·</span>
                  {/* Review six: the time and its zone keep their width from the first paint (`reserve`);
                      from 640 to 1279 px the row has no room for the zone beside the terminals and
                      "All airports", so it is left out there rather than pushing the link down. */}
                  <LocalTime showLabel reserve zoneClassName="sm:max-xl:hidden" timeZone={airport.timezone} className="flex-wrap whitespace-normal" />
                </span>
                {terminals.length > 0 ? <TerminalChips slug={airport.slug} terminals={terminals} /> : null}
                {/* At the end of the line (ml-auto), so it does not move when the clock fills in after
                    hydration. Redesign 1c: the shade holds its full strength to 6rem before the
                    column's end, so this link stays on the dark part. */}
                <LocaleLink href="/airports" className="link-action type-body-sm ml-auto max-sm:hidden">
                  {t('nav.airports')}
                  <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
                </LocaleLink>
              </div>
            </div>
            {search ? <div className="relative mt-7 sm:mt-10">{search}</div> : null}
          </div>
        </Container>
        {credit ? (
          <p className={cn('on-media type-caption absolute right-3 bottom-3 max-w-[60%] rounded-pill bg-[color-mix(in_srgb,var(--color-scrim)_78%,transparent)] px-2.5 py-0.5 text-on-midnight-dim max-md:hidden', motion && 'right-15 bottom-[1.0625rem]')}>
            {credit}
          </p>
        ) : null}
      </div>
      <AirportTabsBar airport={airport} sections={sections} inPage />
    </div>
  );
}

/**
 * The header of every page under an airport (rendered by the airport layout): one slim midnight
 * band (at most 56 px on phones) with the airport, its terminal and clock, and the sections behind
 * one control, so the page's own `h1` and answer start in the first phone screen (A-01). From `md`
 * up the section pill bar sits under it, sticky. On the overview, `AirportBanner` takes its place.
 *
 * `display: contents` (redesign round one): the band and the pill bar are the page's own children,
 * so the bar can stay stuck while the page scrolls.
 */
export function AirportHeader({ airport, lang, sections }: AirportHeaderProps) {
  const terminals = isMultiTerminal(airport) ? airport.terminals.map((terminal) => ({ id: terminal.id, label: pick(terminal.shortName, lang) })) : [];

  return (
    <>
      <SyncAirportContext slug={airport.slug} />
      {/* Polish 2: the header's airport control names this airport from the first paint. */}
      <RouteAirportChip airport={airport} lang={lang} />
      <div data-airport-chrome="compact" className="contents">
        <AirportBar
          slug={airport.slug}
          name={airport.shortName}
          fullName={airport.name}
          code={airport.code}
          timeZone={airport.timezone}
          terminals={terminals}
          sections={sections}
          backdrop={<AirportBackdrop slug={airport.slug} code={airport.code} lang={lang} variant="band" />}
        />
        <AirportTabsBar airport={airport} sections={sections} className="max-md:hidden" />
      </div>
    </>
  );
}
