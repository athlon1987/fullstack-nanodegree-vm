import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { getAirport, localizeAirport } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { MissingPage } from '@/components/common/missing-page';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { PageSources } from '@/components/corporate/page-sources';
import { mediaSlugs, mediaView, mediaViews } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { NewsRows } from '@/components/corporate/news-rows';
import { BackLink } from '@/components/help/back-link';
import { Container } from '@/components/ui/container';

export function generateStaticParams() {
  return mediaSlugs().map((slug) => ({ slug }));
}

/** Module content only: every story is fully static and an unknown slug is a real 404. */
export const ensureStatic = 'navigation';

/** Same shape as `PageProps<'/[lang]/corporate/news/[slug]'>`, written out so it does not depend on generated route types. */
type Params = Promise<{ lang: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = toLang(rawLang);
  const item = mediaView(slug, lang);
  if (!item) return { title: getT(lang)('errors.notFoundTitle') };
  return { alternates: languageAlternates(lang, `/corporate/news/${slug}`), title: item.title, description: item.summary };
}

/**
 * News article (round 15, spec 3.26): "‹ Media centre"; the h1, the date and kind, the one
 * provenance tag; the story; "Airports in this story" chips; Sources and dates, closed; 3 "More news"
 * links. Gone: the second back link, the open sources box and the disclaimer card. No page-level
 * `<Suspense>`: every listed story is complete in the static HTML; any other gets `MissingPage`.
 */
export default async function CorporateNewsItemPage({ params }: { params: Params }) {
  const { lang: rawLang, slug } = await params;
  const lang = toLang(rawLang);
  const t = getT(lang);
  const item = mediaView(slug, lang);
  if (!item) return <MissingPage />;
  const media = nodeLabel('corp.media', t);
  const more = mediaViews(lang)
    .filter((other) => other.slug !== item.slug)
    .sort((a, b) => Number(b.topic === item.topic) - Number(a.topic === item.topic))
    .slice(0, 3);
  const airports = item.airports.map((code) => getAirport(code)).filter((airport) => airport !== undefined);

  return (
    <Container className="corp-wrap corp-article">
      {/* The title, the story and the airports it names are one block: one group on the first screen
          (BU-2a; at 1440 a short story, its sources and More news all fit one screen, I4). */}
      <article data-block="story">
      <CorporateTitle
        block={null}
        lang={lang}
        title={item.title}
        trail={[
          { name: nodeLabel('corporate', t), path: '/corporate' },
          { name: media, path: '/corporate/news' },
          { name: item.title, path: `/corporate/news/${item.slug}` },
        ]}
        back={<BackLink href="/corporate/news" label={media} name={t('helpPages.topic.backName', { parent: media })} className="corp-back" />}
      >
        <p className="corp-article-meta">
          <time dateTime={item.date}>{item.dateLabel}</time> · {t(`corporatePages.media.kind.${item.kind}`)}
        </p>
      </CorporateTitle>
      <div className="corp-article-body">
        <p className="type-body-lg max-w-reading text-ink">{item.summary}</p>
        <ProvenanceTagView provenance={item.provenance} label={t(`provenance.${item.provenance}.short`)} className="mt-4" />
        {airports.length > 0 ? (
          <section aria-labelledby="story-airports" className="corp-block">
            <h2 id="story-airports" className="type-display-sm mb-3 text-ink">
              {t('corporatePages.round15.storyAirports')}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {airports.map((airport) => (
                <li key={airport.slug}>
                  <LocaleLink href={`/${airport.slug}`} className="corp-chip">
                    {localizeAirport(airport, lang).shortName}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      </article>
      <PageSources t={t} className="corp-sources corp-sources-article" groups={[sourcesGroup(undefined, [{ label: item.title, sources: item.sources }])]} />
      {more.length > 0 ? (
        <section aria-labelledby="story-more" className="corp-block" data-block="more-news">
          <h2 id="story-more" className="type-display-sm corp-block-title text-ink">
            {t('corporatePages.media.moreTitle')}
          </h2>
          <NewsRows items={more} t={t} />
        </section>
      ) : null}
    </Container>
  );
}
