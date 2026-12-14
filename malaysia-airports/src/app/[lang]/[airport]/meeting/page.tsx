import type { Metadata } from 'next';
import { getAirport, resolveSources, type Provenance } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { hasMeetingPage, meetingAirports } from '@/lib/nav/has-meeting-page';
import { airportName, meetingPath, nodeLabel } from '@/lib/nav/site-tree';
import { pageMetadata } from '@/lib/seo/metadata';
import { meetingRows } from '@/components/airport/meeting-rows.server';
import { SectionHead, SectionMain } from '@/components/airport/section-frame';
import { sourceSupports } from '@/components/airport/section-sources';
import { AnswerList, AnswerRow } from '@/components/common/answer-row';
import { MissingPage } from '@/components/common/missing-page';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { sectionPath } from '@/components/shell/sections';

type MeetingPageProps = PageProps<'/[lang]/[airport]/meeting'>;

/**
 * Round 15 (spec 3.10, J6, D-10): prerendered for the airports with a Meeting someone page
 * (`hasMeetingPage`: KLIA, Penang and Kota Kinabalu today). It is not a registry section
 * (`AIRPORT_SECTION_IDS` is unchanged).
 */
export function generateStaticParams() {
  return meetingAirports().map((airport) => ({ airport }));
}

/** Fully static for the listed airports; any other airport answers the designed 404 on the first request. */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: MeetingPageProps): Promise<Metadata> {
  const { lang: rawLang, airport: slug } = await params;
  const lang = toLang(rawLang);
  const t = getT(lang);
  if (getAirport(slug)?.slug !== slug || !hasMeetingPage(slug)) return { title: t('errors.notFoundTitle'), robots: { index: false, follow: true } };
  const name = airportName(slug, lang);
  return pageMetadata({
    lang,
    path: meetingPath(slug),
    title: t('siteNav.labels.meetingAt', { airport: name }),
    description: t('comingSoonPages.r15.meeting.metaDescription', { airport: name }),
  });
}

/**
 * Meeting someone (spec 3.10, PG-9): under the airport's local nav, "‹ Flights", the h1 "Meeting
 * someone" (the destination's one label, P11) and one line, then the answer: the rows of
 * `meetingRows` in the order the person waiting needs them, each a one-line answer drawn from the
 * page that owns it, with that record's tag, and a link there. Then one Sources and dates.
 *
 * Any other airport's `/meeting` renders the designed 404 through the guard below (`MissingPage`,
 * as the outlet page does), so the page keeps `ensureStatic`; it is linked from nowhere.
 * No page-level `<Suspense>`: every listed airport is complete in the static HTML.
 */
export default function MeetingPage({ params }: MeetingPageProps) {
  return <Meeting params={params} />;
}

async function Meeting({ params }: { params: MeetingPageProps['params'] }) {
  const { lang: rawLang, airport: slug } = await params;
  if (getAirport(slug)?.slug !== slug || !hasMeetingPage(slug)) return <MissingPage />;
  const lang = toLang(rawLang);
  const t = getT(lang);
  const name = airportName(slug, lang);
  const rows = meetingRows(slug, t);
  const tag = (provenance: Provenance) => ({ provenance, label: t(`provenance.${provenance}.short`) });
  const cited = rows.filter((row) => row.sources.length > 0);

  return (
    <>
      <SectionHead back={{ href: sectionPath(slug, 'flights'), label: t('comingSoonPages.r15.meeting.back') }} title={nodeLabel('meeting', t)} line={t('comingSoonPages.r15.meeting.line')} />
      <SectionMain>
        <div data-answer="" id="meeting-rows">
          <AnswerList block="meeting-rows" label={t('comingSoonPages.r15.meeting.rowsLabel', { airport: name })} className="meeting-list">
            {rows.map((row) => (
              <AnswerRow key={row.id} id={`meeting-${row.id}`} lead={row.lead} fact={row.text} href={row.href} tag={row.provenance ? tag(row.provenance) : undefined} />
            ))}
          </AnswerList>
        </div>
        <SourcesDisclosure
          t={t}
          airport={{ name, gapsHref: gapsHref(slug) }}
          groups={[{ sources: resolveSources(cited.flatMap((row) => row.sources)), supports: sourceSupports(cited.map((row) => ({ name: row.lead, ids: row.sources }))) }]}
          id="meeting-sources"
          className="sec-sources"
        />
      </SectionMain>
    </>
  );
}
