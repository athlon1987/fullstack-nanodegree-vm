import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { ALL_SOURCES, CORPORATE_LINKS, CORPORATE_SOURCES, DEMO_ALERT_MODE, SHOW_DEMO_ALERT, getSource } from '@/content';
import { PROVENANCES } from '@/content/values';
import { getDictionary, getT, toLang } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { SECTION_DISPLAY_ORDER, SECTION_NODE, nodeLabel, siteNode } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { SECTION_COPY_KEY, SECTION_POINTS } from '@/components/coming-soon/coming-soon-model';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { JumpNav } from '@/components/corporate/jump-nav';
import { PageSources } from '@/components/corporate/page-sources';
import { airportsWithoutGapEntry, gapAirports, shopCoverage } from '@/components/corporate/prototype-model.server';
import { RowHeader } from '@/components/corporate/row-header';
import { FaqList } from '@/components/help/faq-list';
import { faqViews } from '@/components/help/help-views.server';
import { OpenOnHash } from '@/components/help/open-on-hash';
import { Chip } from '@/components/ui/chip';
import { Container } from '@/components/ui/container';
import { Icon, type IconName } from '@/components/ui/icon';
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from '@/components/ui/table';
import { Reveal } from '@/lib/motion';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/about-this-prototype'), title: nodeLabel('about-prototype', t), description: t('corporatePages.prototype.metaDescription') };
}

type Status = 'verified' | 'mixed' | 'demo' | 'grounded' | 'placed';
type DataRow = 'airports' | 'content' | 'corporate' | 'flights' | 'waits' | 'maps' | 'alerts' | 'criticalAlert' | 'concierge';

const DATA_ROWS: readonly { id: DataRow; status: Status }[] = [
  { id: 'airports', status: 'verified' },
  { id: 'content', status: 'mixed' },
  { id: 'corporate', status: 'verified' },
  { id: 'flights', status: 'demo' },
  { id: 'waits', status: 'demo' },
  // Round 12, part 2 (README observation 17): the floor plans carry Malaysia Airports' published
  // places, labelled Official, at approximate positions: no longer "Demonstration data".
  { id: 'maps', status: 'placed' },
  { id: 'alerts', status: 'demo' },
  // Round 14 (spec 3.3), round 15 (D-1): the demonstration critical alert, while it is on.
  ...(SHOW_DEMO_ALERT ? [{ id: 'criticalAlert' as const, status: 'demo' as const }] : []),
  { id: 'concierge', status: 'grounded' },
];

const STATUS_CHIP: Record<Exclude<Status, 'demo'>, { icon: IconName; tone: 'positive' | 'neutral' | 'info' }> = {
  verified: { icon: 'badge-check', tone: 'positive' },
  mixed: { icon: 'circle-dashed', tone: 'neutral' },
  grounded: { icon: 'messages-square', tone: 'info' },
  placed: { icon: 'map-pin', tone: 'info' },
};

const INTEGRATIONS = ['flights', 'parking', 'retail', 'transport', 'cms', 'notifications'] as const;

/** The chips of "On this page" (spec 3.29: it scrolls with the page; HC-AP2: 5, not 7). */
const JUMP = ['data', 'labels', 'sourcing', 'gaps', 'production'] as const;

/**
 * About this prototype (round 15, spec 3.29, PG-28): the one provenance page. h1, one line, "On this
 * page"; what this is and is not; real and demonstration data (the table, with the critical-alert
 * row); what the labels mean (`#labels`, the only legend on the site); how facts were sourced, with
 * the source counts and the shops directory's source coverage; what we have not checked (`#gaps`: one
 * closed row per airport, `#gaps-{code}`, KLIA's accessibility gaps and its car rental included, and
 * one paragraph for every other airport); what production would need (closed lists: integrations, the
 * coming-soon roadmap, personal data); known limitations as bullets; how this prototype was built
 * (the one link to the design system). The question of the redirected "About this site" topic sits in
 * the section it answers, with its id. The accessibility and performance targets moved to the
 * accessibility statement. One Sources and dates at the end.
 */
export default async function AboutPrototypePage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const copy = getDictionary(lang).corporatePages;
  const title = nodeLabel('about-prototype', t);
  const sourceCount = new Set([...ALL_SOURCES, ...CORPORATE_SOURCES].map((source) => source.id)).size;
  const gaps = gapAirports(lang);
  const others = airportsWithoutGapEntry(gaps.length);
  const coverage = shopCoverage(lang, t);
  const questions = faqViews(lang, 'about-this-site');
  const careChat = getSource('mahb-care-chat');
  const privacyItems = Object.values(copy.privacy.production.items);
  const jump = JUMP.map((id) => ({ id, label: t(`corporatePages.legal15.about.jump.${id}`) }));

  return (
    <Container className="corp-wrap legal-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.legal15.about.lead')} trail={[{ name: title, path: '/about-this-prototype' }]}>
        <div className="corp-jump">
          <JumpNav label={t('corporatePages.common.onThisPage')} items={jump} />
        </div>
      </CorporateTitle>

      <section id="what" aria-labelledby="what-title" className="corp-block corp-section" data-block="what">
        <h2 id="what-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.prototype.what.title')}
        </h2>
        <div className="legal-card legal-what">
          {(
            [
              ['isTitle', copy.prototype.what.is, 'circle-check'],
              ['isNotTitle', copy.prototype.what.isNot, 'circle-x'],
            ] as const
          ).map(([titleKey, list, icon]) => (
            <div key={titleKey} className="legal-what-part">
              <h3 className="legal-card-title">{t(`corporatePages.prototype.what.${titleKey}`)}</h3>
              <ul className="legal-list">
                {Object.values(list).map((item) => (
                  <li key={item}>
                    <Icon name={icon} size="md" strokeWidth={1.5} className="legal-list-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="type-body legal-note text-ink-2">
          <strong className="font-semibold text-ink">{t('corporatePages.prototype.what.markTitle')}.</strong> {t('corporatePages.prototype.what.markBody')}
        </p>
        {questions.length > 0 ? (
          <div className="legal-faqs" data-moved-questions="about-this-site">
            <FaqList faqs={questions} t={t} labelledBy="what-title" />
          </div>
        ) : null}
      </section>

      <section id="data" aria-labelledby="data-title" className="corp-block corp-section" data-block="data">
        <h2 id="data-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.prototype.data.title')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('corporatePages.prototype.data.lead')}</p>
        <TableScroll label={t('corporatePages.prototype.data.tableCaption')} className="legal-table">
          <Table className="sm:min-w-[40rem]">
            <caption className="sr-only">{t('corporatePages.prototype.data.tableCaption')}</caption>
            <THead>
              <Tr>
                <Th>{t('corporatePages.prototype.data.colArea')}</Th>
                <Th>{t('corporatePages.prototype.data.colStatus')}</Th>
                <Th className="max-sm:hidden">{t('corporatePages.prototype.data.colLabel')}</Th>
              </Tr>
            </THead>
            <TBody>
              {DATA_ROWS.map((row) => {
                const label =
                  row.id === 'criticalAlert'
                    ? t(DEMO_ALERT_MODE === 'on' ? 'corporatePages.legal15.about.criticalAlertAll' : 'corporatePages.legal15.about.criticalAlertHome')
                    : t(`corporatePages.prototype.data.rows.${row.id}.label` as TKey);
                return (
                  <Tr key={row.id}>
                    <RowHeader>{t(`corporatePages.prototype.data.rows.${row.id}.area` as TKey)}</RowHeader>
                    {/* On a phone the table is two columns that fit the screen: "How you can tell" is written under the status. */}
                    <Td className="py-3 whitespace-nowrap max-sm:whitespace-normal">
                      {row.status === 'demo' ? (
                        <ProvenanceTagView provenance="demo" label={t('provenance.demo.label')} />
                      ) : (
                        <Chip tone={STATUS_CHIP[row.status].tone} icon={STATUS_CHIP[row.status].icon} data-tag="" className="max-sm:rounded-xl max-sm:py-1 max-sm:leading-snug">
                          {t(`corporatePages.prototype.data.${row.status}`)}
                        </Chip>
                      )}
                      <span className="type-body-sm mt-1.5 block text-ink sm:hidden">{label}</span>
                    </Td>
                    <Td className="py-3 text-ink-2 max-sm:hidden">{label}</Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </TableScroll>
      </section>

      <section id="labels" aria-labelledby="labels-title" className="corp-block corp-section" data-block="labels">
        <h2 id="labels-title" className="type-display-sm corp-block-title text-ink">
          {t('siteNav.shared.labelsMeaning')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('corporatePages.legal15.about.labelsLead')}</p>
        <dl className="corp-rows legal-labels">
          {PROVENANCES.map((kind) => (
            <div key={kind} className="legal-label-row" data-label-kind={kind}>
              <dt>
                <ProvenanceTagView provenance={kind} label={t(`provenance.${kind}.label`)} />
              </dt>
              <dd className="type-body text-ink">{t(`provenance.${kind}.description`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="sourcing" aria-labelledby="sourcing-title" className="corp-block corp-section" data-block="sourcing">
        <h2 id="sourcing-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.prototype.sourcing.title')}
        </h2>
        <p className="type-body legal-lead text-ink-2" data-source-counts="">
          {t('corporatePages.prototype.sourcing.lead')} {t('corporatePages.legal15.about.counts', { count: sourceCount, corporate: CORPORATE_SOURCES.length })}
        </p>
        <Reveal as="ol" stagger className="legal-steps">
          {Object.values(copy.legal15.about.sourcing).map((step, index) => (
            <li key={step}>
              <span aria-hidden="true" className="legal-step-number tabular">
                {index + 1}
              </span>
              <p className="type-body text-ink">{step}</p>
            </li>
          ))}
        </Reveal>
        {coverage.map((item) => (
          <div key={item.slug} id={`coverage-${item.slug}`} className="legal-coverage" data-block="source-coverage">
            <h3 className="type-title-md text-ink">{t('corporatePages.legal15.about.coverageTitle', { airport: item.airport })}</h3>
            <p className="type-body legal-coverage-lead text-ink-2">{t('corporatePages.legal15.about.coverageLead')}</p>
            <dl className="corp-rows legal-coverage-rows" aria-label={t('corporatePages.legal15.about.coverageLabel')}>
              <div className="legal-coverage-row">
                <dt>{t('corporatePages.legal15.about.coverage.outlets')}</dt>
                <dd className="tabular">{item.total}</dd>
              </div>
              {item.rows.map((row) => (
                <div key={row.key} className="legal-coverage-row">
                  <dt>{t(`corporatePages.legal15.about.coverage.${row.key}`)}</dt>
                  <dd className="tabular">{t('corporatePages.legal15.about.coverage.of', { count: row.count, total: item.total })}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </section>

      <section id="gaps" aria-labelledby="gaps-title" className="corp-block corp-section" data-block="gaps">
        <h2 id="gaps-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.legal15.about.gapsTitle')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('corporatePages.legal15.about.gapsLead')}</p>
        <div className="legal-disclosures">
          {gaps.map((airport) => (
            <CorporateDisclosure key={airport.slug} id={`gaps-${airport.slug}`} summary={airport.name}>
              <div className="legal-gap">
                {airport.notes.map((note) => (
                  <div key={note.id} className="legal-gap-note" data-gap-note={note.id}>
                    <h3 className="type-title-sm text-ink">{note.title}</h3>
                    <p className="type-body mt-1 text-ink">{note.body}</p>
                    <p className="legal-gap-meta">
                      <ProvenanceTagView provenance={note.provenance} label={t(`provenance.${note.provenance}.short`)} />
                      {note.checked ? <span className="type-body-sm text-ink-2">{t('corporatePages.prototype.gaps.checked', { date: note.checked })}</span> : null}
                    </p>
                    {/* The accessibility gaps (moved from /accessibility, HC-AC5): who to ask until they are published. */}
                    {note.id === 'kul-accessibility-gaps' ? (
                      <div className="legal-ask">
                        <p className="type-title-sm text-ink">{t('guidePages.accessibility.gaps.askTitle')}</p>
                        <ul className="legal-ask-list">
                          <li>{t('guidePages.accessibility.gaps.askAirline')}</li>
                          <li>{t('guidePages.accessibility.gaps.askAirport')}</li>
                          <li>{t('guidePages.accessibility.gaps.chatHours')}</li>
                        </ul>
                        {careChat ? (
                          <ExternalLink href={careChat.url} variant="action" className="type-body-sm mt-2 text-ink">
                            {t('guidePages.accessibility.gaps.chatAction')}
                          </ExternalLink>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ))}
                {airport.missingWays.length > 0 ? (
                  <p className="type-body legal-gap-ways text-ink" data-gap-ways="">
                    {t('corporatePages.legal15.about.ways', { airport: airport.name, modes: airport.missingWays.join(', ') })}{' '}
                    <ExternalLink href={airport.officialUrl} className="text-ink">
                      {t('corporatePages.legal15.about.waysAction')}
                    </ExternalLink>
                  </p>
                ) : null}
                <LocaleLink href={`/${airport.slug}`} className="link-action legal-gap-open">
                  {t('corporatePages.prototype.gaps.open', { airport: airport.name })}
                  <Icon name="chevron-right" strokeWidth={2} className="size-4" />
                </LocaleLink>
              </div>
            </CorporateDisclosure>
          ))}
        </div>
        <p className="type-body legal-note text-ink-2" data-gaps-others="">
          {t('corporatePages.legal15.about.others', { count: others })}
        </p>
        <OpenOnHash ids={gaps.map((airport) => `gaps-${airport.slug}`)} />
      </section>

      <section id="production" aria-labelledby="production-title" className="corp-block corp-section" data-block="production">
        <h2 id="production-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.prototype.integrations.title')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('corporatePages.legal15.about.productionLead')}</p>
        <div className="legal-disclosures">
          <CorporateDisclosure id="integrations" summary={t('corporatePages.legal15.about.integrations', { count: INTEGRATIONS.length })}>
            <TableScroll label={t('corporatePages.prototype.integrations.tableCaption')}>
              <Table className="sm:min-w-[40rem]">
                <caption className="sr-only">{t('corporatePages.prototype.integrations.tableCaption')}</caption>
                <THead>
                  <Tr>
                    <Th>{t('corporatePages.prototype.integrations.colIntegration')}</Th>
                    <Th>{t('corporatePages.prototype.integrations.colProvides')}</Th>
                    <Th className="max-sm:hidden">{t('corporatePages.prototype.integrations.colDepends')}</Th>
                  </Tr>
                </THead>
                <TBody>
                  {INTEGRATIONS.map((id) => (
                    <Tr key={id}>
                      <RowHeader className="align-top">{t(`corporatePages.prototype.integrations.rows.${id}.name`)}</RowHeader>
                      <Td className="py-3 align-top">
                        {t(`corporatePages.prototype.integrations.rows.${id}.provides`)}
                        <span className="type-body-sm mt-1.5 block text-ink-2 sm:hidden">
                          <span className="font-semibold text-ink">{t('corporatePages.prototype.integrations.colDepends')}:</span> {t(`corporatePages.prototype.integrations.rows.${id}.depends`)}
                        </span>
                      </Td>
                      <Td className="py-3 align-top text-ink-2 max-sm:hidden">{t(`corporatePages.prototype.integrations.rows.${id}.depends`)}</Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </TableScroll>
          </CorporateDisclosure>
          {/* The coming-soon pages' "What this page will show" (AP-CS4, SH-N4): what each section not built yet would hold. */}
          <CorporateDisclosure id="roadmap" summary={t('corporatePages.legal15.about.roadmap')}>
            <p className="type-body text-ink-2">{t('corporatePages.legal15.about.roadmapLead')}</p>
            <ul className="legal-roadmap">
              {SECTION_DISPLAY_ORDER.map((section) => (
                <li key={section} data-roadmap={section}>
                  <h3 className="type-title-sm text-ink">{t(siteNode(SECTION_NODE[section]).labelKey)}</h3>
                  <ul className="legal-roadmap-points">
                    {SECTION_POINTS[section].map((point) => (
                      <li key={point.id} className="type-body text-ink-2">
                        <span className="font-semibold text-ink">{t(`comingSoonPages.points.${SECTION_COPY_KEY[section]}.${point.id}.title` as TKey)}:</span>{' '}
                        {t(`comingSoonPages.points.${SECTION_COPY_KEY[section]}.${point.id}.body` as TKey)}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </CorporateDisclosure>
          {/* Privacy's production intentions (HC-PR7), moved here. */}
          <CorporateDisclosure id="personal-data" summary={t('corporatePages.legal15.about.personalData', { count: privacyItems.length })}>
            <p className="type-body text-ink-2">{t('corporatePages.privacy.production.lead')}</p>
            <p className="type-body legal-disclaimer text-ink">
              <strong className="font-semibold">{t('corporatePages.privacy.production.disclaimerTitle')}.</strong> {t('corporatePages.privacy.production.disclaimer')}
            </p>
            <ul className="corp-rows corp-rows-flat legal-intentions">
              {privacyItems.map((item) => (
                <li key={item.title} className="corp-row">
                  <p className="corp-row-label">{item.title}</p>
                  <p className="corp-row-value">{item.body}</p>
                </li>
              ))}
            </ul>
            <ProvenanceTagView provenance="suggestion" label={t('provenance.suggestion.short')} className="mt-3" />
          </CorporateDisclosure>
        </div>
        <OpenOnHash ids={['integrations', 'roadmap', 'personal-data']} />
      </section>

      <section id="limits" aria-labelledby="limits-title" className="corp-block corp-section" data-block="limits">
        <h2 id="limits-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.prototype.limits.title')}
        </h2>
        {/* Spec 3.1: a block wholly below the fold rises in (round-14 Reveal); nothing on the first screen is hidden. */}
        <Reveal as="ul" stagger className="legal-bullets">
          {Object.values(copy.prototype.limits.items).map((item) => (
            <li key={item} className="type-body text-ink">
              {item}
            </li>
          ))}
        </Reveal>
      </section>

      <section id="built" aria-labelledby="built-title" className="corp-block corp-section" data-block="built">
        <h2 id="built-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.legal15.about.builtTitle')}
        </h2>
        <p className="type-body text-ink-2">{t('corporatePages.legal15.about.builtBody')}</p>
        <LocaleLink href="/design-system" className="link-action corp-more" data-design-system-link="">
          {nodeLabel('design-system', t)}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      </section>

      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.prototype.what.title'), questions.map((faq) => ({ label: faq.question, sources: faq.sources }))),
          sourcesGroup(t('corporatePages.legal15.about.gapsTitle'), gaps.flatMap((airport) => airport.notes.map((note) => ({ label: `${airport.name}: ${note.title}`, sources: note.sources })))),
          sourcesGroup(t('corporatePages.prototype.integrations.title'), [{ label: t('corporatePages.privacy.production.officialTitle'), sources: resolveCorporateSources(CORPORATE_LINKS.privacyNotice.sources) }]),
        ]}
      />
    </Container>
  );
}
