import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import {
  BRAND_FACTS,
  CORPORATE_IDENTITY,
  CORPORATE_LINKS,
  CORPORATE_MILESTONES,
  GROUP_COMPANIES,
  OPERATING_AGREEMENT_FACTS,
  OWNERSHIP_FACTS,
  PROFILE_FACTS,
  RECOGNITION_FACTS,
  pick,
} from '@/content';
import { BOARD, LEADERSHIP_RETRIEVED, MANAGEMENT } from '@/content/leadership';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { PageSources } from '@/components/corporate/page-sources';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { factViews, formatPartialDate, provenanceOf, resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { FactRows } from '@/components/corporate/fact-rows';
import { JumpNav } from '@/components/corporate/jump-nav';
import { MilestoneList, type MilestoneView } from '@/components/corporate/milestone-list';
import { OpenOnHash } from '@/components/help/open-on-hash';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/about'), title: t('corporatePages.about.title'), description: t('corporatePages.about.metaDescription') };
}

/** The latest milestones shown open; the earlier ones sit in one closed list above them (spec 3.26). */
const LATEST_SHOWN = 4;
/** The ownership rows shown open; the rest are "Privatisation details" (spec 3.26). */
const OWNERSHIP_SHOWN = ['owner', 'consortium', 'delisted'];

/**
 * About (round 15, spec 3.26): "On this page" (5 chips, scrolling with the page); History: the latest
 * 4 milestones and "13 earlier, 1992 to 2025" closed; What the company does; Ownership: 3 rows and
 * "Privatisation details" closed; Vision, brand promise and values (their only home); Group
 * companies, Operating Agreements and Awards, closed at every width; "Leadership ›". One Sources and
 * dates disclosure, which also carries the old company registration number (HC-GO4). Gone: the
 * leadership cards (Leadership is their page), the "Before 1992" box (its pointer is in the sources)
 * and the disclaimer card.
 */
export default async function CorporateAboutPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.about', t);

  const milestones: MilestoneView[] = CORPORATE_MILESTONES.map((item) => {
    const sources = resolveCorporateSources(item.sources);
    return {
      id: item.id,
      year: item.date.slice(0, 4),
      dateLabel: item.date.length > 4 ? formatPartialDate(item.date, lang) : undefined,
      title: pick(item.title, lang),
      body: item.body ? pick(item.body, lang) : undefined,
      provenance: provenanceOf(sources),
      sources,
    };
  });
  const earlier = milestones.slice(0, Math.max(0, milestones.length - LATEST_SHOWN));
  const latest = milestones.slice(earlier.length);
  const profile = factViews(PROFILE_FACTS, lang);
  const ownership = factViews(OWNERSHIP_FACTS, lang);
  const ownershipShown = ownership.filter((fact) => OWNERSHIP_SHOWN.includes(fact.id));
  const ownershipMore = ownership.filter((fact) => !OWNERSHIP_SHOWN.includes(fact.id));
  const brand = factViews([BRAND_FACTS.vision, BRAND_FACTS.promise, BRAND_FACTS.values], lang);
  const companies = factViews(GROUP_COMPANIES, lang);
  const agreements = factViews(OPERATING_AGREEMENT_FACTS, lang);
  const awards = factViews(RECOGNITION_FACTS, lang);
  const registration = factViews(CORPORATE_IDENTITY.filter((fact) => fact.id === 'registration-number'), lang);
  const officialSite = resolveCorporateSources(CORPORATE_LINKS.corporateSite.sources);

  const jump = [
    { id: 'history', label: t('corporatePages.about.jump.history') },
    { id: 'profile', label: t('corporatePages.about.jump.profile') },
    { id: 'ownership', label: t('corporatePages.about.jump.ownership') },
    { id: 'brand', label: t('corporatePages.about.jump.brand') },
    { id: 'more', label: t('corporatePages.round15.jumpMore') },
  ];
  const facts = (items: readonly { label: string; value: string; sources: typeof officialSite }[]) => items.map((fact) => ({ label: fact.label, sources: fact.sources }));

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.about.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/about' }]}>
        <div className="corp-jump">
          <JumpNav label={t('corporatePages.common.onThisPage')} items={jump} />
        </div>
      </CorporateTitle>

      <section id="history" aria-labelledby="history-title" className="corp-block corp-section" data-block="history">
        <h2 id="history-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.about.history.title')}
        </h2>
        {earlier.length > 0 ? (
          <CorporateDisclosure className="mb-4" summary={t('corporatePages.round15.earlier', { count: earlier.length, from: earlier[0].year, to: earlier[earlier.length - 1].year })}>
            <MilestoneList items={earlier} />
          </CorporateDisclosure>
        ) : null}
        <MilestoneList items={latest} />
      </section>

      <section id="profile" aria-labelledby="profile-title" className="corp-block corp-section" data-block="profile">
        <h2 id="profile-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.about.profile.title')}
        </h2>
        <FactRows facts={profile} t={t} />
      </section>

      <section id="ownership" aria-labelledby="ownership-title" className="corp-block corp-section" data-block="ownership">
        <h2 id="ownership-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.about.ownership.title')}
        </h2>
        <FactRows facts={ownershipShown} t={t} />
        <CorporateDisclosure id="privatisation" className="mt-3" summary={t('corporatePages.round15.privatisation')}>
          <FactRows facts={ownershipMore} t={t} className="corp-rows-flat" />
        </CorporateDisclosure>
      </section>

      <section id="brand" aria-labelledby="brand-title" className="corp-block corp-section" data-block="brand">
        <h2 id="brand-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.about.brand.title')}
        </h2>
        <FactRows facts={brand} t={t} />
      </section>

      <section id="more" aria-labelledby="more-title" className="corp-block corp-section" data-block="companies-agreements-awards">
        <h2 id="more-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.round15.moreTitle')}
        </h2>
        <div className="corp-disclosures">
          <CorporateDisclosure id="companies" summary={t('corporatePages.round15.companies', { count: companies.length })}>
            <FactRows facts={companies} t={t} className="corp-rows-flat" />
          </CorporateDisclosure>
          <CorporateDisclosure id="agreements" summary={t('corporatePages.round15.agreements', { count: agreements.length })}>
            <FactRows facts={agreements} t={t} className="corp-rows-flat" />
          </CorporateDisclosure>
          <CorporateDisclosure id="recognition" summary={t('corporatePages.round15.awards', { count: awards.length })}>
            <FactRows facts={awards} t={t} className="corp-rows-flat" />
          </CorporateDisclosure>
        </div>
        <OpenOnHash ids={['privatisation', 'companies', 'agreements', 'recognition']} />
        {/* V3-06: the board's and the management team's sizes, counted from the leadership records. */}
        <p className="type-body corp-more text-ink" data-fact="leadership-size">
          {t('corporatePages.round15.leadershipSummary', { board: BOARD.length, management: MANAGEMENT.length })} {t('corporatePages.about.leadership.lead', { date: formatPartialDate(LEADERSHIP_RETRIEVED, lang) })}
        </p>
        <LocaleLink href="/corporate/leadership" className="link-action corp-more">
          {nodeLabel('corp.leadership', t)}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      </section>

      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.about.history.title'), [
            ...milestones.map((item) => ({ label: `${item.year}: ${item.title}`, sources: item.sources })),
            { label: t('corporatePages.about.history.earlierTitle'), sources: officialSite },
          ]),
          sourcesGroup(t('corporatePages.about.profile.title'), facts(profile)),
          sourcesGroup(t('corporatePages.about.ownership.title'), facts(ownership)),
          sourcesGroup(t('corporatePages.about.brand.title'), facts(brand)),
          sourcesGroup(t('corporatePages.round15.moreTitle'), [...facts(companies), ...facts(agreements), ...facts(awards)]),
          // HC-GO4 (V3-06): the old registration number keeps its caveat and its provenance label.
          sourcesGroup(t('corporatePages.governance.identityTitle'), registration.map((fact) => ({ label: `${fact.label}: ${fact.value} [${t(`provenance.${fact.provenance}.short`)}]${fact.note ? `. ${fact.note}` : ''}`, sources: fact.sources }))),
        ]}
      />
    </Container>
  );
}
