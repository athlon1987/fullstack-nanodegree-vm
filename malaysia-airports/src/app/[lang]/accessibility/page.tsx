import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getAirportContent, getSource, resolveSources } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { JumpNav } from '@/components/corporate/jump-nav';
import { PageSources } from '@/components/corporate/page-sources';
import { accessibilityData } from '@/components/guides/accessibility-data.server';
import { GuideStepList } from '@/components/guides/guide-step-list';
import { FaqList } from '@/components/help/faq-list';
import { faqViews } from '@/components/help/help-views.server';
import { PreferencesControls } from '@/components/shell/preferences-controls';
import { Container } from '@/components/ui/container';
import { Icon, type IconKey } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/accessibility'), title: t('guidePages.accessibility.title'), description: t('guidePages.accessibility.metaDescription') };
}

/** A row of the page's lists: the whole row is the link, with a chevron. */
function Row({ href, icon, label }: { href: string; icon: IconKey; label: string }) {
  return (
    <LocaleLink href={href} className="help-row a11y-row">
      <Icon name={icon} size="md" strokeWidth={1.75} className="a11y-row-icon" />
      <span className="a11y-row-label">{label}</span>
      <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
    </LocaleLink>
  );
}

/**
 * Assistance and accessibility (round 15, spec 3.27, PG-26): the short assistance hub. h1, one line,
 * "On this page" (4 chips, scrolling with the page); Ask for assistance (through your airline, 3 steps;
 * through the airport; "Contact Malaysia Airports ›"; "Tell us your needs: My journey › My needs", to
 * `/journey#my-needs`); Guides as two rows (the step-by-step content and the Butterfly Effect live in the
 * guides only); Accessible facilities (step-free routes, assistance services, accessible toilets: ask at
 * an information counter, "Calm rooms (2) ›" to Facilities, Penang and Kota Kinabalu); Display settings
 * (`#settings`, the display panel's home); the two questions of the redirected help topic (ids kept);
 * "Accessibility statement ›" (`#statement`), the formal statement's own page. Gone: the 4 contact
 * cards, the paragraph copied from About this prototype (its `#not-published` block; the gaps are on
 * About this prototype `#gaps-kul`), the legend; My needs lives on My journey.
 */
export default async function AccessibilityPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const data = accessibilityData(lang);
  const title = nodeLabel('accessibility', t);
  const questions = faqViews(lang, 'accessibility');
  const klia = getAirportContent('kul');
  const calmRooms = (klia?.facilities ?? []).filter((facility) => facility.category === 'calm-room');
  const special = getSource('mahb-special-assistance-klia-t1');
  const jump = [
    { id: 'assistance', label: t('guidePages.accessibility.nav.assistance') },
    { id: 'guides', label: t('guidePages.accessibility.r15.jumpGuides') },
    { id: 'facilities', label: t('guidePages.accessibility.nav.facilities') },
    { id: 'settings', label: nodeLabel('display-settings', t) },
  ];

  return (
    <Container className="corp-wrap legal-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('guidePages.accessibility.r15.lead')} trail={[{ name: nodeLabel('help', t), path: '/help' }, { name: title, path: '/accessibility' }]}>
        <div className="corp-jump">
          <JumpNav label={t('guidePages.accessibility.nav.label')} items={jump} />
        </div>
      </CorporateTitle>

      <section id="assistance" aria-labelledby="assistance-title" className="corp-block corp-section" data-block="assistance">
        <h2 id="assistance-title" className="type-display-sm corp-block-title text-ink">
          {t('guidePages.accessibility.assistance.title')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('guidePages.accessibility.assistance.lead')}</p>
        <h3 className="type-title-md a11y-subtitle text-ink">{t('guidePages.accessibility.assistance.airlineTitle')}</h3>
        <GuideStepList section={{ id: 'through-airline', title: t('guidePages.accessibility.assistance.airlineTitle'), steps: data.airlineSteps }} start={1} t={t} />
        <h3 className="type-title-md a11y-subtitle text-ink">{t('guidePages.accessibility.assistance.airportTitle')}</h3>
        <GuideStepList section={{ id: 'through-airport', title: t('guidePages.accessibility.assistance.airportTitle'), steps: data.airportSteps }} start={data.airlineSteps.length + 1} t={t} />
        <ul className="help-rows a11y-rows">
          <li>
            <Row href="/help/contact" icon="phone" label={nodeLabel('contact', t)} />
          </li>
        </ul>
        {/* My needs moved to My journey (spec 3.20); one line here points to it (PG-T13, CM-T5). */}
        <p className="type-body a11y-needs text-ink" data-my-needs-line="">
          {t('guidePages.accessibility.r15.needsLead')}{' '}
          <LocaleLink href="/journey#my-needs" className="link font-medium text-ink">
            {t('guidePages.accessibility.r15.needsLink')}
          </LocaleLink>
        </p>
      </section>

      <section id="guides" aria-labelledby="guides-title" className="corp-block corp-section" data-block="guides">
        <h2 id="guides-title" className="type-display-sm corp-block-title text-ink">
          {t('guidePages.accessibility.r15.guidesTitle')}
        </h2>
        <ul className="help-rows">
          <li>
            <Row href="/guides/reduced-mobility" icon="accessibility" label={t('guidePages.accessibility.r15.guideMobility')} />
          </li>
          <li>
            <Row href="/guides/neurodivergent" icon="leaf" label={t('guidePages.accessibility.r15.guideHidden')} />
          </li>
        </ul>
      </section>

      <section id="facilities" aria-labelledby="facilities-title" className="corp-block corp-section" data-block="facilities">
        <h2 id="facilities-title" className="type-display-sm corp-block-title text-ink">
          {t('guidePages.accessibility.facilities.title')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('guidePages.accessibility.r15.facilitiesLead')}</p>
        <ul className="help-rows">
          <li>
            <Row href="/kul/map?sf=1" icon="route" label={t('guidePages.accessibility.r15.stepFree')} />
          </li>
          <li>
            <Row href="/kul/facilities#kind-assistance" icon="hand-helping" label={t('guidePages.accessibility.r15.assistance')} />
          </li>
          {/* Not published, but it says who to ask (HO-7): no map link while no accessible toilet is on the plan (D-11). */}
          {data.accessibleToiletsPublished ? (
            <li>
              <Row href="/kul/map?cat=accessible-toilets" icon="accessible-toilet" label={t('guidePages.accessibility.facilities.toiletsTitle')} />
            </li>
          ) : (
            <li className="a11y-row-static" data-toilets-row="">
              <Icon name="accessible-toilet" size="md" strokeWidth={1.75} className="a11y-row-icon" />
              <span className="a11y-row-text">
                <span className="a11y-row-label">{t('guidePages.accessibility.r15.toilets')}</span>
                <ExternalLink href={data.specialAssistanceUrl} className="type-body-sm a11y-row-link text-ink">
                  {t('guidePages.accessibility.facilities.toiletsActionOfficial')}
                </ExternalLink>
              </span>
            </li>
          )}
          <li>
            <Row href="/kul/facilities#kind-calm-room" icon="leaf" label={t('guidePages.accessibility.r15.calmRooms', { count: calmRooms.length })} />
          </li>
        </ul>
        {data.otherFacilityAirports.length > 0 ? (
          <p className="type-body a11y-other text-ink-2">
            {t('guidePages.accessibility.facilities.otherAirports')}{' '}
            {data.otherFacilityAirports.map((airport, index) => (
              <span key={airport.slug}>
                {index > 0 ? (index === data.otherFacilityAirports.length - 1 ? ` ${t('guidePages.accessibility.facilities.and')} ` : ', ') : null}
                <LocaleLink href={`/${airport.slug}/facilities`} className="link text-ink">
                  {airport.name}
                </LocaleLink>
              </span>
            ))}
            .
          </p>
        ) : null}
      </section>

      <section id="settings" aria-labelledby="settings-title" className="corp-block corp-section" data-block="settings">
        <h2 id="settings-title" className="type-display-sm corp-block-title text-ink">
          {nodeLabel('display-settings', t)}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('guidePages.accessibility.settings.lead')}</p>
        <div className="a11y-settings">
          <PreferencesControls />
        </div>
      </section>

      {questions.length > 0 ? (
        <section aria-labelledby="a11y-questions-title" className="corp-block corp-section" data-block="moved-questions" data-moved-questions="accessibility">
          <h2 id="a11y-questions-title" className="type-display-sm corp-block-title text-ink">
            {t('guidePages.accessibility.r15.questionsTitle')}
          </h2>
          <FaqList faqs={questions} t={t} labelledBy="a11y-questions-title" />
        </section>
      ) : null}

      <ul className="help-rows corp-block" data-block="statement-row">
        <li id="statement" className="corp-section">
          <Row href="/accessibility/statement" icon="file-text" label={t('guidePages.accessibility.r15.statementRow')} />
        </li>
      </ul>

      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('guidePages.accessibility.assistance.title'), [...data.airlineSteps, ...data.airportSteps].map((step) => ({ label: step.title, sources: step.sources }))),
          sourcesGroup(t('guidePages.accessibility.facilities.title'), [
            ...(special ? [{ label: t('guidePages.accessibility.facilities.toiletsTitle'), sources: [special] }] : []),
            ...calmRooms.map((room) => ({ label: t('guidePages.accessibility.r15.calmRooms', { count: calmRooms.length }), sources: resolveSources(room.sources) })),
          ]),
          sourcesGroup(t('guidePages.accessibility.r15.questionsTitle'), questions.map((faq) => ({ label: faq.question, sources: faq.sources }))),
        ]}
      />
    </Container>
  );
}
