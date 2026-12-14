import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { nodeLabel } from '@/lib/nav/site-tree';
import { ConciergeChat } from '@/components/concierge/concierge-chat';
import { ConciergeOptInButton } from '@/components/concierge/concierge-opt-in-button';
import { AnswerList, AnswerRow } from '@/components/common/answer-row';
import { LocaleLink } from '@/components/common/locale-link';
import { UtilityTitle } from '@/components/shell/utility-title';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(await routeLang());
  return { alternates: languageAlternates(await routeLang(), '/concierge'), title: t('conciergePage.metaTitle'), description: t('conciergePage.metaDescription') };
}

/**
 * Ask the concierge as a full page (round 15, spec 3.22, 4.3 SH-CN): the h1 and one line; then the
 * conversation ("Answering for", the field and Ask, four suggested questions and "More questions",
 * closed); "How answers are put together" (closed: the steps, the privacy detail and the link to
 * what the labels mean); one contact row. The legend, the contacts card with its sources and the
 * second privacy section are gone (spec 4.9: one home each). The conversation is a Client
 * Component (it needs consent, session storage and the network); everything around it is static
 * HTML, so the explanation and the contact row work without JavaScript.
 */
export default async function ConciergePage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const how = [t('conciergePage.aside.how1'), t('conciergePage.aside.how2'), t('conciergePage.aside.how3')];
  return (
    <Container className="pb-section">
      <div className="max-w-[52rem]">
        {/* The conversation (spec 3.22: phone ≤ 15, desktop ≤ 18); "How answers are put together" and
            the contact row follow at the normal gap (no first-screen spacer, lead amendment L-1). */}
        <div>
        <UtilityTitle title={t('conciergePage.pageTitle')} lead={t('conciergePage.shortLead')} />

        <section aria-labelledby="concierge-conversation" data-block="conversation" className="relative z-10 min-w-0">
          <h2 id="concierge-conversation" className="sr-only">
            {t('conciergePage.log.label')}
          </h2>
          <noscript>
            <p className="type-body mb-4 text-ink-2">{t('conciergePage.noScript')}</p>
          </noscript>
          {/* Round 5 (E-11): the concierge copy comes with this page only (`PARTIAL_NAMESPACES`). */}
          <I18nPageScope namespaces={['conciergePage']}>
            <ConciergeChat variant="page" />
          </I18nPageScope>
        </section>
        </div>

        <div className="mt-10 flex flex-col gap-3">
          {/* The contact row (spec 3.22) is the last row of "How answers are put together" (V2-03, lead
              amendment L-1: with the conversation no longer filling the window, the two blocks reached
              the first screen, 19 choices of 18 at 1440 with an airport chosen; merged, one). */}
          <HowAnswers id="concierge-how" title={t('conciergePage.aside.howTitle')} lead={t('conciergePage.lead')} steps={how} privacy={t('conciergePage.aside.privacy')} privacyLink={nodeLabel('privacy', t)} labelsLink={t('siteNav.shared.labelsMeaning')} optIn={t('conciergePage.onDevice.turnOn')} optInLead={t('conciergePage.onDevice.optInIntro')} contact={nodeLabel('contact', t)} />
        </div>
      </div>
    </Container>
  );
}

/**
 * "How answers are put together", closed (a native `<details>`: it works without JavaScript, and
 * screen readers announce it as expanded or collapsed). Inside: the page's full lead and the three
 * steps, then the privacy detail with its link, and what the labels mean (round 15, spec 3.22: the
 * legend's one home is About this prototype `#labels`).
 */
function HowAnswers({ id, title, lead, steps, privacy, privacyLink, labelsLink, optIn, optInLead, contact }: { id: string; title: string; lead: string; steps: readonly string[]; privacy: string; privacyLink: string; labelsLink: string; optIn: string; optInLead: string; contact: string }) {
  return (
    <details className="disclose sources-disclosure group/how" data-block="how-answers">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 font-semibold text-ink focus-visible:focus-ring sm:px-6 [&::-webkit-details-marker]:hidden">
        <Icon name="shield-check" size="sm" className="shrink-0 text-primary-ink" />
        <span id={id} className="type-body font-semibold">
          {title}
        </span>
        <Icon name="chevron-down" size="sm" strokeWidth={1.75} className="ml-auto shrink-0 text-ink-2 transition-transform duration-fast group-open/how:rotate-180" />
      </summary>
      <div className="px-4 pb-5 sm:px-6">
        <p className="type-body text-ink-2">{lead}</p>
        <ol aria-labelledby={id} className="mt-4 flex flex-col gap-3">
          {steps.map((text, index) => (
            <li key={text} className="flex items-start gap-3">
              <span aria-hidden="true" className="type-data-sm flex size-7 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-primary-ink">
                {index + 1}
              </span>
              <p className="type-body text-ink-2">{text}</p>
            </li>
          ))}
        </ol>
        <p className="type-body mt-4 text-ink-2">
          {privacy}{' '}
          <LocaleLink href="/privacy" className="link">
            {privacyLink}
          </LocaleLink>
        </p>
        {/* L-2 (2026-12-14): the opt-in to AI wording and the saved flight sits with the explanation. */}
        <div className="mt-4 flex flex-col items-start gap-2" data-concierge-opt-in="">
          <p className="type-body text-ink-2">{optInLead}</p>
          <ConciergeOptInButton label={optIn} />
        </div>
        <p className="mt-3">
          <LocaleLink href="/about-this-prototype#labels" className="link-action">
            {labelsLink}
            <Icon name="chevron-right" size="sm" strokeWidth={2} />
          </LocaleLink>
        </p>
        {/* The one contact row: the channels and their sources live on the one contact page. */}
        <div className="mt-4" data-concierge-contact="">
          <AnswerList label={contact}>
            <AnswerRow href="/help/contact" fact={contact} />
          </AnswerList>
        </div>
      </div>
    </details>
  );
}
