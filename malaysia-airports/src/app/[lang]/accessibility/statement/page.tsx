import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getDictionary, getT, toLang } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { PageSources } from '@/components/corporate/page-sources';
import { BackLink } from '@/components/help/back-link';
import { contactViews } from '@/components/help/help-views.server';
import { OpenOnHash } from '@/components/help/open-on-hash';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return {
    alternates: languageAlternates(lang, '/accessibility/statement'),
    title: `${nodeLabel('accessibility-statement', t)}: ${nodeLabel('accessibility', t)}`,
    description: t('guidePages.accessibility.r15.statementLead'),
  };
}

const TESTED: readonly TKey[] = [
  'guidePages.accessibility.statement.tested1',
  'guidePages.accessibility.statement.tested2',
  'guidePages.accessibility.statement.tested3',
  'guidePages.accessibility.statement.tested5',
  'guidePages.accessibility.statement.tested6',
  'guidePages.accessibility.statement.tested4',
];

const LIMITS: readonly TKey[] = [
  'guidePages.accessibility.statement.limit1',
  'guidePages.accessibility.statement.limit2',
  'guidePages.accessibility.statement.limit3',
  'guidePages.accessibility.statement.limit4',
  'guidePages.accessibility.statement.limit5',
];

/**
 * Accessibility statement (round 15, spec 3.28, PG-27; new route): "‹ Assistance and accessibility";
 * h1; "Last reviewed 6 December 2026"; the WCAG 2.2 AA aim; keyboard focus; moving headings; terminal
 * plans; "How we test, and known limitations" and the accessibility and performance targets (moved
 * from About this prototype, HC-AP8), both closed; "Report a problem" with Malaysia Airports' general
 * feedback channels and "Contact Malaysia Airports ›". Static: content modules and dictionaries only.
 * The footer's and the phone Menu's "Accessibility statement" link here; `/accessibility#statement`
 * is the row that points here.
 */
export default async function AccessibilityStatementPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const targets = getDictionary(lang).corporatePages.prototype.targets;
  const title = nodeLabel('accessibility-statement', t);
  const parent = nodeLabel('accessibility', t);
  // Malaysia Airports publishes no accessibility contact or response time in our sources: its general
  // feedback channels (the group's e-mail and phone) from the content layer.
  const feedback = contactViews(lang, t).filter((contact) => contact.scope === t('common.appName') && (contact.kind === 'email' || contact.kind === 'phone'));

  return (
    <Container className="corp-wrap legal-wrap" data-statement="">
      <CorporateTitle
        lang={lang}
        title={title}
        lead={t('guidePages.accessibility.statement.reviewed')}
        back={<BackLink href="/accessibility" label={parent} name={t('helpPages.topic.backName', { parent })} className="corp-back" />}
        trail={[
          { name: nodeLabel('help', t), path: '/help' },
          { name: parent, path: '/accessibility' },
          { name: title, path: '/accessibility/statement' },
        ]}
      />

      <p className="type-body-lg legal-intro text-ink" data-block="aim">
        {t('guidePages.accessibility.statement.intro')}
      </p>

      {(
        [
          ['focus', 'guidePages.accessibility.statement.focusTitle', 'guidePages.accessibility.statement.focus'],
          ['motion', 'guidePages.accessibility.statement.motionTitle', 'guidePages.accessibility.statement.motion'],
          ['plans', 'guidePages.accessibility.statement.plansTitle', 'guidePages.accessibility.statement.plans'],
        ] as const
      ).map(([id, heading, body]) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="corp-block corp-section legal-prose" data-block={id}>
          <h2 id={`${id}-title`} className="type-display-sm corp-block-title text-ink">
            {t(heading)}
          </h2>
          <p className="type-body text-ink">{t(body)}</p>
        </section>
      ))}

      {/* The detail behind the statement, closed (spec 3.28): how it was tested, and the targets it is built to (HC-AP8). */}
      <div className="corp-block legal-disclosures" data-block="testing">
        <CorporateDisclosure id="testing" summary={t('guidePages.accessibility.statement.moreTitle')}>
          <h3 className="type-title-md text-ink">{t('guidePages.accessibility.statement.testedTitle')}</h3>
          <ul className="legal-bullets legal-bullets-tight">
            {TESTED.map((key) => (
              <li key={key} className="type-body text-ink">
                {t(key)}
              </li>
            ))}
          </ul>
          <p className="type-body mt-2 text-ink-2">{t('guidePages.accessibility.statement.testedBrowsers')}</p>
          <h3 className="type-title-md mt-6 text-ink">{t('guidePages.accessibility.statement.limitsTitle')}</h3>
          <ul className="legal-bullets legal-bullets-tight">
            {LIMITS.map((key) => (
              <li key={key} className="type-body text-ink">
                {t(key)}
              </li>
            ))}
          </ul>
        </CorporateDisclosure>
        <CorporateDisclosure id="targets" summary={t('guidePages.accessibility.r15.targetsTitle')}>
          <p className="type-body text-ink-2">{t('guidePages.accessibility.r15.targetsLead')}</p>
          {(
            [
              ['a11yTitle', targets.a11y],
              ['perfTitle', targets.perf],
            ] as const
          ).map(([key, list]) => (
            <div key={key} className="legal-target" data-targets={key}>
              <h3 className="type-title-md text-ink">{t(`corporatePages.prototype.targets.${key}`)}</h3>
              <ul className="legal-bullets legal-bullets-tight">
                {Object.values(list).map((item) => (
                  <li key={item} className="type-body text-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CorporateDisclosure>
        <OpenOnHash ids={['testing', 'targets']} />
      </div>

      <section id="report" aria-labelledby="report-title" className="corp-block corp-section" data-block="report">
        <h2 id="report-title" className="type-display-sm corp-block-title text-ink">
          {t('guidePages.accessibility.statement.reportTitle')}
        </h2>
        <p className="type-body text-ink" data-accessibility-contact="">
          {t('guidePages.accessibility.statement.contactNone')}
        </p>
        {feedback.length > 0 ? (
          <ul className="corp-rows legal-contacts">
            {feedback.map((contact) => (
              <li key={contact.id} className="legal-contact">
                <span className="type-body text-ink-2">{contact.label}</span>
                {contact.href ? (
                  <a href={contact.href} className="link legal-contact-value">
                    {contact.value}
                  </a>
                ) : (
                  <span className="legal-contact-value">{contact.value}</span>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="type-body legal-note text-ink-2">{t('guidePages.accessibility.statement.report')}</p>
        <LocaleLink href="/help/contact" className="link-action corp-more">
          {t('guidePages.accessibility.r15.reportContact')}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      </section>

      <PageSources t={t} className="corp-sources" groups={[sourcesGroup(t('guidePages.accessibility.statement.reportTitle'), feedback.map((contact) => ({ label: contact.label, sources: contact.sources })))]} />
    </Container>
  );
}
