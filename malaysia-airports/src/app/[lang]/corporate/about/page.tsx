import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import {
  BRAND_FACTS,
  CORPORATE_LINKS,
  CORPORATE_MILESTONES,
  BOARD,
  GROUP_COMPANIES,
  LEAD_LEADER_IDS,
  LEADERSHIP_RETRIEVED,
  OPERATING_AGREEMENT_FACTS,
  OWNERSHIP_FACTS,
  PROFILE_FACTS,
  RECOGNITION_FACTS,
  pick,
} from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { ExternalLink } from '@/components/common/external-link';
import { BrandStatement } from '@/components/corporate/brand-statement';
import { CorporateHeader } from '@/components/corporate/corporate-header';
import { corporateImage } from '@/components/corporate/corporate-images';
import { factViews, formatPartialDate, provenanceOf, resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { FactList } from '@/components/corporate/fact-list';
import { JumpNav } from '@/components/corporate/jump-nav';
import { LeaderCard } from '@/components/corporate/leader-card';
import { MilestoneList, type MilestoneView } from '@/components/corporate/milestone-list';
import { PageSection } from '@/components/corporate/page-section';
import { PrototypeNote } from '@/components/corporate/prototype-note';
import { LocaleLink } from '@/components/common/locale-link';
import { MoreOnPhones } from '@/components/common/more-on-phones';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/lib/motion';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/corporate/about'), title: t('corporatePages.about.title'), description: t('corporatePages.about.metaDescription') };
}

/** About: history, what the company does, ownership, leadership (summary), brand, group companies, Operating Agreements, recognition. */
export default async function CorporateAboutPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const asOf = (date: string) => t('corporatePages.common.asOf', { date });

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
  const checked = formatPartialDate(LEADERSHIP_RETRIEVED, lang);
  // Redesign three (phone page length: about was 15,185 px at 390 px): on phones the latest
  // milestones show and the earlier ones sit behind one line above them, so the timeline still
  // reads oldest first; secondary lists below follow the same pattern (`MoreOnPhones`: open in the
  // server HTML and from 768 px, closed on a phone once loaded below the first screen). Every
  // heading, lead, "not published" note and provenance line outside those lists stays in view.
  const latestShown = 4;
  const earlier = milestones.slice(0, Math.max(0, milestones.length - latestShown));
  const latest = milestones.slice(earlier.length);
  const leads = BOARD.filter((leader) => (LEAD_LEADER_IDS as readonly string[]).includes(leader.id));

  const jump = [
    { id: 'history', label: t('corporatePages.about.jump.history') },
    { id: 'profile', label: t('corporatePages.about.jump.profile') },
    { id: 'ownership', label: t('corporatePages.about.jump.ownership') },
    { id: 'leadership', label: t('corporatePages.about.jump.leadership') },
    { id: 'brand', label: t('corporatePages.about.jump.brand') },
    { id: 'companies', label: t('corporatePages.about.jump.companies') },
    { id: 'agreements', label: t('corporatePages.about.jump.agreements') },
    { id: 'recognition', label: t('corporatePages.about.jump.recognition') },
  ];

  return (
    <>
      <CorporateHeader
        t={t}
        current="about"
        image={corporateImage('about', lang)}
        title={t('corporatePages.about.title')}
        lead={t('corporatePages.about.lead')}
        meta={<JumpNav label={t('corporatePages.common.onThisPage')} items={jump} />}
      />
      <Container className="flex flex-col gap-20 pt-12 pb-section sm:gap-24 sm:pt-16">
        <PageSection id="history" first number={1} title={t('corporatePages.about.history.title')} lead={t('corporatePages.about.history.lead')}>
          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="min-w-0">
              {earlier.length > 0 ? (
                <MoreOnPhones
                  className="mb-4 md:mb-0 md:border-b md:border-line md:pb-6"
                  contentClassName="md:pt-0"
                  summary={t('corporatePages.aboutPhone.earlier', { count: earlier.length, from: earlier[0].year, to: earlier[earlier.length - 1].year })}
                >
                  <MilestoneList items={earlier} />
                </MoreOnPhones>
              ) : null}
              <MilestoneList items={latest} />
            </div>
            <aside aria-labelledby="history-earlier" className="self-start rounded-2xl bg-page-subtle p-5 sm:p-6">
              <h3 id="history-earlier" className="type-title-sm text-ink">
                {t('corporatePages.about.history.earlierTitle')}
              </h3>
              <p className="type-body-sm mt-1.5 text-ink-2">{t('corporatePages.about.history.earlierBody')}</p>
              <ExternalLink variant="action" href={CORPORATE_LINKS.corporateSite.url} className="type-body-sm mt-1 text-ink">
                {t('corporatePages.common.officialSite')}
              </ExternalLink>
            </aside>
          </div>
        </PageSection>

        <PageSection id="profile" number={2} title={t('corporatePages.about.profile.title')} lead={t('corporatePages.about.profile.lead')}>
          <FactList facts={factViews(PROFILE_FACTS, lang)} t={t} layout="rows" />
        </PageSection>

        <PageSection id="ownership" number={3} title={t('corporatePages.about.ownership.title')} lead={t('corporatePages.about.ownership.lead')}>
          <FactList facts={factViews(OWNERSHIP_FACTS, lang)} t={t} layout="rows" />
        </PageSection>

        <PageSection id="leadership" number={4} title={t('corporatePages.about.leadership.title')} lead={t('corporatePages.about.leadership.lead', { date: checked })}>
          <Reveal as="ul" stagger className="grid items-start gap-5 lg:grid-cols-2">
            {leads.map((leader) => (
              <li key={leader.id}>
                <LeaderCard leader={leader} lang={lang} t={t} />
              </li>
            ))}
          </Reveal>
          <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="type-body max-w-reading text-ink-2">{t('corporatePages.about.leadership.summary')}</p>
            <Button asChild variant="primary" iconEnd="arrow-right" className="shrink-0">
              <LocaleLink href="/corporate/leadership">{t('corporatePages.about.leadership.pageAction')}</LocaleLink>
            </Button>
          </div>
        </PageSection>

        <PageSection id="brand" number={5} title={t('corporatePages.about.brand.title')} lead={t('corporatePages.about.brand.lead')}>
          <BrandStatement statements={factViews([BRAND_FACTS.vision, BRAND_FACTS.promise], lang)} asOfLabel={asOf} />
          <FactList className="mt-10" facts={factViews([BRAND_FACTS.values], lang)} t={t} layout="rows" />
          <ExternalLink variant="action" href={CORPORATE_LINKS.brand.url} className="type-body-sm mt-3 text-ink">
            {t('corporatePages.about.brand.brandAction')}
          </ExternalLink>
        </PageSection>

        <PageSection id="companies" number={6} title={t('corporatePages.about.companies.title')} lead={t('corporatePages.about.companies.lead')}>
          <MoreOnPhones summary={t('corporatePages.aboutPhone.companies', { count: GROUP_COMPANIES.length })} contentClassName="md:pt-0">
            <FactList facts={factViews(GROUP_COMPANIES, lang)} t={t} layout="rows" />
          </MoreOnPhones>
          <ExternalLink variant="action" href={CORPORATE_LINKS.subsidiaries.url} className="type-body-sm mt-3 text-ink">
            {t('corporatePages.about.companies.action')}
          </ExternalLink>
        </PageSection>

        <PageSection id="agreements" number={7} title={t('corporatePages.about.agreements.title')} lead={t('corporatePages.about.agreements.lead')}>
          <MoreOnPhones summary={t('corporatePages.aboutPhone.agreements', { count: OPERATING_AGREEMENT_FACTS.length })} contentClassName="md:pt-0">
            <FactList facts={factViews(OPERATING_AGREEMENT_FACTS, lang)} t={t} layout="rows" />
          </MoreOnPhones>
        </PageSection>

        <PageSection id="recognition" number={8} title={t('corporatePages.about.recognition.title')} lead={t('corporatePages.about.recognition.lead')}>
          <MoreOnPhones summary={t('corporatePages.aboutPhone.recognition', { count: RECOGNITION_FACTS.length })} contentClassName="md:pt-0">
            <FactList facts={factViews(RECOGNITION_FACTS, lang)} t={t} layout="grid" />
          </MoreOnPhones>
        </PageSection>

        <PrototypeNote t={t} officialUrl={CORPORATE_LINKS.corporateSite.url} />
      </Container>
    </>
  );
}
