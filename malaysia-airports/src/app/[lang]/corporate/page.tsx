import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import { lang as routeLang } from 'next/root-params';
import { CORPORATE_KEY_FIGURES, TRAFFIC_FIGURES, pick } from '@/content';
import { IMAGES } from '@/content/images';
import { getT, toLang } from '@/lib/i18n';
import { JsonLd, organizationJsonLd } from '@/lib/seo';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { PageCredits } from '@/components/common/page-credits';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { PageSources } from '@/components/corporate/page-sources';
import { Tile, TileGrid } from '@/components/common/tile-grid';
import { formatMillions, formatPartialDate, mediaViews, provenanceOf, resolveCorporateSources, toFactView } from '@/components/corporate/corporate-data.server';
import { corporateTiles } from '@/components/corporate/corporate-nav-model';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { NewsRows } from '@/components/corporate/news-rows';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate'), title: nodeLabel('corporate', t), description: t('corporatePages.home.metaDescription') };
}

/** The desktop still (spec 3.25 block 2): KLIA Terminal 1 from the air. Phones show no image. */
const STILL = 'klia-t1-aerial' as const;

/**
 * Company overview (round 15, spec 3.25): the corporate local nav (layout), the place's name as the
 * h1 and one line, then all nine destinations as equal tiles (moved up from y = 3,422: the glance
 * before the choice), one row of figures with its tag and date, and three latest news rows. Gone:
 * the slogans (About is their home), the leaders block (Leadership), "Travelling?" (the logo and the
 * global nav), and the disclaimer card (the concept banner and the footer's legal paragraph).
 */
export default async function CorporateOverviewPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const name = t('siteNav.localNav.corporateName');
  const tiles = corporateTiles(t);
  const airports = CORPORATE_KEY_FIGURES.find((fact) => fact.id === 'airports-in-malaysia');
  const passengers = TRAFFIC_FIGURES.find((figure) => figure.id === 'malaysia-2025');
  const klia = TRAFFIC_FIGURES.find((figure) => figure.id === 'klia-2025');
  const figureFacts = CORPORATE_KEY_FIGURES.filter((fact) => ['airports-in-malaysia', 'passengers-malaysia-2025', 'passengers-klia-2025'].includes(fact.id)).map((fact) => toFactView(fact, lang));
  const figureSources = resolveCorporateSources(CORPORATE_KEY_FIGURES.filter((fact) => fact.id !== 'passengers-group-2025').flatMap((fact) => fact.sources));
  const asOf = airports ? formatPartialDate(airports.asOf, lang) : undefined;
  const news = mediaViews(lang, 3);
  const still = IMAGES[STILL];

  return (
    <>
      <JsonLd data={organizationJsonLd(lang)} />
      <Container className="corp-wrap corp-overview">
        {/* The first screen is the title and the nine sections (spec 3.25: phone 19 = shell, local nav,
            9 tiles); "In numbers" and its "Our airports ›" begin on the next screen (BU-6e, I4). */}
        <div className="corp-overview-first">
        <div className="corp-overview-head">
          <CorporateTitle lang={lang} title={name} lead={t('corporatePages.round15.overviewLead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }]} />
          <div className="corp-overview-still">
            <Image src={still.src} alt={pick(still.alt, lang)} width={still.width} height={still.height} sizes="(width >= 64rem) 28rem, 40vw" placeholder="blur" blurDataURL={still.blurDataURL} className="size-full object-cover" />
          </div>
        </div>
        <section aria-labelledby="corp-sections-title" className="corp-overview-sections">
          <h2 id="corp-sections-title" className="sr-only">
            {t('corporatePages.round15.sectionsTitle')}
          </h2>
          <TileGrid desktop={3} lines={3} labelledBy="corp-sections-title" block="corporate-sections">
            {tiles.map((tile) => (
              <Tile key={tile.id} href={tile.href} icon={tile.icon} label={tile.label} data-corporate-tile={tile.id} />
            ))}
          </TileGrid>
        </section>
        </div>
        {airports && passengers && klia ? (
          <section aria-labelledby="corp-numbers-title" className="corp-block" data-block="in-numbers">
            <h2 id="corp-numbers-title" className="type-display-sm corp-block-title text-ink">
              {t('corporatePages.round15.inNumbers')}
            </h2>
            <div className="corp-numbers">
              {/* A list, so that a screen reader hears three figures, not "2025" run into "39". */}
              <ul className="corp-numbers-row">
                <li data-fact="passengers-malaysia-2025">{t('corporatePages.round15.numbersPassengers', { value: formatMillions(passengers.millions, lang, t), year: passengers.period })}</li>
                <li data-fact="airports-in-malaysia">{t('corporatePages.round15.numbersAirports', { value: pick(airports.value, lang) })}</li>
                <li data-fact="passengers-klia-2025">{t('corporatePages.round15.numbersKlia', { value: formatMillions(klia.millions, lang, t) })}</li>
              </ul>
              <p className="corp-numbers-meta">
                <ProvenanceTagView provenance={provenanceOf(figureSources)} label={t(`provenance.${provenanceOf(figureSources)}.short`)} />
                {asOf ? <span>{t('corporatePages.common.asOf', { date: asOf })}</span> : null}
              </p>
              <LocaleLink href="/corporate/network" className="link-action corp-more">
                {nodeLabel('corp.network', t)}
                <Icon name="chevron-right" strokeWidth={2} className="size-4" />
              </LocaleLink>
            </div>
          </section>
        ) : null}
        <section aria-labelledby="corp-news-title" className="corp-block" data-block="latest-news">
          <h2 id="corp-news-title" className="type-display-sm corp-block-title text-ink">
            {t('corporatePages.round15.latestNews')}
          </h2>
          <NewsRows items={news} t={t} showKind={false} />
          <LocaleLink href="/corporate/news" className="link-action corp-more">
            {nodeLabel('corp.media', t)}
            <Icon name="chevron-right" strokeWidth={2} className="size-4" />
          </LocaleLink>
        </section>
        <PageSources
          t={t}
          className="corp-sources"
          groups={[
            sourcesGroup(t('corporatePages.round15.inNumbers'), figureFacts.map((fact) => ({ label: fact.label, sources: fact.sources }))),
            sourcesGroup(t('corporatePages.round15.latestNews'), news.map((item) => ({ label: item.title, sources: item.sources }))),
          ]}
        />
        <PageCredits lang={lang} ids={[STILL]} className="corp-credits" />
      </Container>
    </>
  );
}
