import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import { getGuide, guideSlugs, pick } from '@/content';
import { IMAGES } from '@/content/images';
import type { Lang, Source } from '@/content/types';
import { getT, toLang } from '@/lib/i18n';
import type { Translator } from '@/lib/i18n/translate';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { meetingLinks, nodeLabel } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { formatDate } from '@/lib/time';
import { LocaleLink } from '@/components/common/locale-link';
import { MissingPage } from '@/components/common/missing-page';
import { PageCredits } from '@/components/common/page-credits';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { SourcesDisclosure, type SourcesGroup } from '@/components/common/sources-disclosure';
import { TranslationNotice } from '@/components/common/translation-notice';
import { GUIDE_IMAGES, RELATED_GUIDES } from '@/components/guides/guide-meta';
import { OpenTarget } from '@/components/airport/open-target';
import { AppliesTo, GuideStepList, sectionScopes, type GuideStepListProps } from '@/components/guides/guide-step-list';
import { airportNoteGroups, guideAirports, guideLabel, toGuideView, type AirportNoteGroup, type GuideView } from '@/components/guides/guide-views.server';
import { BackLink } from '@/components/help/back-link';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export function generateStaticParams() {
  return guideSlugs().map((topic) => ({ topic }));
}

/** Guides are module content: every listed guide is fully static and an unknown slug is a real 404. */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/guides/[topic]'>): Promise<Metadata> {
  const { lang: rawLang, topic } = await params;
  const lang = toLang(rawLang);
  const t = getT(lang);
  const guide = getGuide(topic);
  if (!guide) return { title: t('errors.notFoundTitle') };
  return { alternates: languageAlternates(lang, `/guides/${topic}`), title: `${guideLabel(topic, t, guide)}: ${nodeLabel('guides', t)}`, description: pick(guide.summary, lang) };
}

/**
 * A guide (round 15, spec 3.19): "‹ Travel guides", the h1 (the guide's one label: "Packing and bags")
 * and one line; on desktop one still where the guide has a truthful photograph, credited by the
 * end-of-page line (no photograph on phones); the sections and their numbered steps, each with its
 * tag; "At specific airports" as closed rows by airport ("At KLIA (2)"), natural height; "For your
 * airport" (each hub) and "Related" (3 links) lines; one Sources and dates, numbered by step, with
 * the date the guide was checked.
 *
 * Gone (spec 4.6): the eyebrow, "6 steps", "On this page", the per-step "N sources" toggles, the 394 px
 * equal note cards, the related-guide cards and the help card, and the legend.
 *
 * No page-level `<Suspense>`: every listed guide is complete in the static HTML. Any other guide gets
 * `MissingPage`, a 404 with the site shell.
 */
export default async function GuidePage({ params }: PageProps<'/[lang]/guides/[topic]'>) {
  const { lang: rawLang, topic } = await params;
  const lang = toLang(rawLang);
  const guide = getGuide(topic);
  if (!guide) return <MissingPage />;
  const t = getT(lang);
  return <Guide view={toGuideView(guide, lang)} label={guideLabel(topic, t, guide)} lang={lang} t={t} />;
}

/** Sources and dates groups: each section's step sources ("Step 4: …"), then the airport notes. */
function sourceGroups(view: GuideView, starts: readonly number[], notes: readonly AirportNoteGroup[], t: Translator): SourcesGroup[] {
  const supported = (entries: readonly { label: string; sources: readonly Source[] }[]) => {
    const supports: Record<string, string[]> = {};
    for (const entry of entries) for (const source of entry.sources) (supports[source.id] ??= []).push(entry.label);
    return { sources: entries.flatMap((entry) => entry.sources), supports };
  };
  return [
    ...view.sections.map((section, index) => ({
      heading: section.title,
      ...supported(section.steps.map((step, stepIndex) => ({ label: t('guidePages.r15.stepRef', { number: starts[index] + stepIndex, title: step.title }), sources: step.sources }))),
    })),
    ...(notes.length > 0
      ? [{ heading: t('guidePages.guide.airportNotesTitle'), ...supported(notes.flatMap((group) => group.notes.map((note) => ({ label: t('guidePages.r15.notesSource', { airport: group.name, title: note.title }), sources: note.sources })))) }]
      : []),
    { heading: t('guidePages.guide.sourcesTitle'), sources: view.sources },
  ];
}

function Guide({ view, label, lang, t }: { view: GuideView; label: string; lang: Lang; t: Translator }) {
  const guides = nodeLabel('guides', t);
  const notes = airportNoteGroups(view.slug, lang);
  const imageId = GUIDE_IMAGES[view.slug];
  const image = imageId ? IMAGES[imageId] : undefined;
  const related = (RELATED_GUIDES[view.slug] ?? []).map((slug) => ({ href: `/guides/${slug}`, label: guideLabel(slug, t) }));
  const airports = guideAirports(lang);
  // Steps are numbered through the guide: each section's first number.
  const starts = view.sections.reduce<number[]>((acc, section, index) => [...acc, index === 0 ? 1 : acc[index - 1] + view.sections[index - 1].steps.length], []);
  // The Arriving guide's "Being met?" step names the meeting pages (spec 3.19; the site tree's Meeting row).
  const meeting = meetingLinks({ nav: navData(), t });
  const extras: GuideStepListProps['extras'] = meeting.length > 0 ? { 'meeting-point': { label: t('siteNav.labels.meetingAtList'), links: meeting.map((link) => ({ href: link.href, label: link.label })) } } : {};

  return (
    <Container className="guide-wrap">
      <JsonLd data={breadcrumbJsonLd(lang, [{ name: guides, path: '/guides' }, { name: label, path: `/guides/${view.slug}` }])} />
      <div className="guide-head" data-block="guide-title">
        <div className="guide-head-text">
          <BackLink href="/guides" label={guides} name={t('helpPages.topic.backName', { parent: guides })} />
          <h1 className="type-display-md guide-title text-ink">{label}</h1>
          <p className="type-body-lg guide-lead text-ink-2">{view.summary}</p>
        </div>
        {image ? (
          <div className="guide-still">
            <Image src={image.src} alt={pick(image.alt, lang)} width={image.width} height={image.height} sizes="(width >= 64rem) 22rem, 36vw" placeholder="blur" blurDataURL={image.blurDataURL} className="size-full object-cover" />
          </div>
        ) : null}
      </div>
      {view.translationMissing ? <TranslationNotice className="guide-translation" /> : null}
      {view.sections.map((section, index) => (
        <section key={section.id} aria-labelledby={section.id} className="guide-section" data-block={`guide-section-${index + 1}`}>
          <h2 id={section.id} className="type-display-sm guide-section-title text-ink">
            {section.title}
          </h2>
          {section.intro ? <p className="type-body guide-section-intro text-ink-2">{section.intro}</p> : null}
          <AppliesTo scopes={sectionScopes(section)} t={t} />
          <GuideStepList section={section} start={starts[index]} t={t} extras={extras} />
        </section>
      ))}
      {notes.length > 0 ? <AirportNotes groups={notes} t={t} /> : null}
      {/* A link to a step inside a closed row (the Sabah and Sarawak steps) opens it (I4). */}
      <OpenTarget />
      <div className="guide-next" data-block="guide-next">
        {airports.length > 0 ? (
          <p className="guide-line" data-for-your-airport="">
            <span className="guide-line-label">{t('guidePages.r15.forYourAirport')}</span>{' '}
            {airports.map((airport) => (
              <LocaleLink key={airport.slug} href={airport.href} className="link-action guide-line-link">
                {airport.name}
              </LocaleLink>
            ))}
          </p>
        ) : null}
        {related.length > 0 ? (
          <p className="guide-line guide-related" data-related="">
            <span className="guide-line-label">{t('guidePages.r15.related')}</span>{' '}
            {related.map((link, index) => (
              <span key={link.href}>
                {index > 0 ? <span aria-hidden="true"> · </span> : null}
                <LocaleLink href={link.href} className="link">
                  {link.label}
                </LocaleLink>
              </span>
            ))}
          </p>
        ) : null}
      </div>
      {/* The one Sources and dates (HO-4), with the date the guide was checked ("Checked" left the header, HC-D1). */}
      <div className="guide-sources" data-block="sources">
        {view.asOf ? <p className="type-body-sm guide-checked">{t('guidePages.guide.checked', { date: formatDate(view.asOf, lang, 'long') })}</p> : null}
        <SourcesDisclosure t={t} groups={sourceGroups(view, starts, notes, t)} />
      </div>
      {imageId ? <PageCredits lang={lang} ids={[imageId]} className="guide-credits" /> : null}
    </Container>
  );
}

/**
 * "At specific airports" (spec 3.19 block 4, HC-D5): one closed row per airport ("At KLIA (2)"), each
 * opening to that airport's notes at their natural height, each note with its one tag.
 */
function AirportNotes({ groups, t }: { groups: readonly AirportNoteGroup[]; t: Translator }) {
  return (
    <section aria-labelledby="guide-airports" className="guide-section" data-block="airport-notes">
      <h2 id="guide-airports" className="type-display-sm guide-section-title text-ink">
        {t('guidePages.guide.airportNotesTitle')}
      </h2>
      <div className="guide-airports">
        {groups.map((group) => (
          <details key={group.airport} id={`guide-at-${group.airport}`} className="guide-airport">
            <summary className="guide-airport-summary">
              <span className="guide-airport-name">
                {t('guidePages.r15.atAirport', { airport: group.name })} <span className="font-normal text-ink-2 tabular">({group.notes.length})</span>
              </span>
              <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="guide-airport-icon" />
              <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="guide-airport-icon" />
            </summary>
            <ul className="guide-notes">
              {group.notes.map((note) => (
                <li key={note.id} id={note.id} className="guide-note">
                  <h3 className="guide-step-title">{note.title}</h3>
                  <p className="guide-step-text">{note.body}</p>
                  <span className="guide-step-tag">
                    <ProvenanceTagView provenance={note.provenance} label={t(`provenance.${note.provenance}.short`)} />
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
