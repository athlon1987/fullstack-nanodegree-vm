import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { getHelpTopic, helpTopicSlugs, pick } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import type { Translator } from '@/lib/i18n/translate';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { nodeLabel, type NodeId } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { MissingPage } from '@/components/common/missing-page';
import { PageSources } from '@/components/corporate/page-sources';
import { BackLink } from '@/components/help/back-link';
import { CallLine } from '@/components/help/call-line';
import { ContactPage } from '@/components/help/contact-page';
import { FaqList } from '@/components/help/faq-list';
import { TOPIC_RELATED } from '@/components/help/help-meta';
import { contactViews, faqViews, officialLinks, supportsOf } from '@/components/help/help-views.server';
import { Container } from '@/components/ui/container';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import type { Lang } from '@/content/types';

export function generateStaticParams() {
  return helpTopicSlugs().map((topic) => ({ topic }));
}

/** Topics are module content: every listed topic is fully static and an unknown slug is a real 404. */
export const ensureStatic = 'navigation';

/** The site tree's node of a topic: its one label (P11). */
const topicNode = (slug: string): NodeId => (slug === 'contact' ? 'contact' : (`topic.${slug}` as NodeId));

export async function generateMetadata({ params }: PageProps<'/[lang]/help/[topic]'>): Promise<Metadata> {
  const { lang: rawLang, topic } = await params;
  const lang = toLang(rawLang);
  const t = getT(lang);
  const record = getHelpTopic(topic);
  if (!record) return { title: t('errors.notFoundTitle') };
  return { alternates: languageAlternates(lang, `/help/${topic}`), title: `${nodeLabel(topicNode(topic), t)}: ${nodeLabel('help', t, 'menu')}`, description: pick(record.summary, lang) };
}

/**
 * Help topic (round 15, spec 3.15): "‹ Help"; the h1 (the topic's label) and one line; the questions
 * as closed disclosures, each answer opening with who handles it; one "Related:" line; the one exit
 * row ("Still need help? Call Malaysia Airports · All contacts ›", the same as the help centre's);
 * Sources and dates. Gone: the eyebrow, "Who handles what", the legend, the "Still need help?" card
 * and "Other help topics" (the Help menu and the footer name every topic). `/help/contact` is the one
 * contact page (spec 3.16, `ContactPage`).
 *
 * No page-level `<Suspense>`: every listed topic is complete in the static HTML. Any other topic
 * gets `MissingPage`, a 404 with the site shell.
 */
export default async function HelpTopicPage({ params }: PageProps<'/[lang]/help/[topic]'>) {
  const { lang: rawLang, topic } = await params;
  const lang = toLang(rawLang);
  const record = getHelpTopic(topic);
  if (!record) return <MissingPage />;
  const t = getT(lang);
  if (topic === 'contact') return <ContactPage lang={lang} t={t} />;
  return <HelpTopic topic={topic} summary={pick(record.summary, lang)} lang={lang} t={t} />;
}

function HelpTopic({ topic, summary, lang, t }: { topic: string; summary: string; lang: Lang; t: Translator }) {
  const title = nodeLabel(topicNode(topic), t);
  const help = nodeLabel('help', t);
  const faqs = faqViews(lang, topic);
  const related = TOPIC_RELATED[topic] ?? [];
  // HC-HC10: an official page goes into the first answer that cites it; one no answer cites stays on the Related line.
  const official = officialLinks(topic, t);
  const inAnswers: Record<string, typeof official> = {};
  const onRelated: typeof official = [];
  for (const link of official) {
    const owner = faqs.find((faq) => faq.sources.some((source) => source.id === link.id));
    if (owner) (inAnswers[owner.id] ??= []).push(link);
    else onRelated.push(link);
  }
  const groupLine = contactViews(lang, t).find((contact) => contact.kind === 'phone' && contact.href?.startsWith('tel:'));

  return (
    <Container className="help-wrap help-topic">
      <JsonLd data={breadcrumbJsonLd(lang, [{ name: help, path: '/help' }, { name: title, path: `/help/${topic}` }])} />
      {/* The first screen is the topic's title and its questions (spec 3.15: phone ≤ 14); where next
          (the Related line and the one exit row) and the sources begin on the next screen (I4). */}
      <div className="help-topic-first">
      <div data-block="topic-title">
        <BackLink href="/help" label={help} name={t('helpPages.topic.backName', { parent: help })} />
        <h1 className="type-display-md help-topic-title text-ink">{title}</h1>
        <p className="type-body-lg help-topic-lead text-ink-2">{summary}</p>
      </div>
      {/* One block (BU-2a): the topic's content (the escalation steps on Feedback) and the questions. */}
      <div data-block="questions">
        {topic === 'feedback' ? <Escalation t={t} /> : null}
        <section aria-labelledby="topic-questions-title" className="help-topic-questions">
          <h2 id="topic-questions-title" className="sr-only">
            {t('helpPages.topic.questionsTitle')}
          </h2>
          <FaqList faqs={faqs} t={t} labelledBy="topic-questions-title" links={inAnswers} />
        </section>
      </div>
      </div>
      {/* Where next: the Related line and the one exit row, as the help centre's contact row follows its list. */}
      <div data-block="where-next">
        {related.length > 0 || onRelated.length > 0 ? (
          <p className="help-related">
            <span className="font-semibold text-ink">{t('helpPages.topic.related')}</span>{' '}
            {related.map((link, index) => (
              <span key={link.href}>
                {index > 0 ? <span aria-hidden="true"> · </span> : null}
                <LocaleLink href={link.href} className="link">
                  {t(link.label)}
                </LocaleLink>
              </span>
            ))}
            {onRelated.map((link, index) => (
              <span key={link.id}>
                {related.length > 0 || index > 0 ? <span aria-hidden="true"> · </span> : null}
                <ExternalLink href={link.url}>{link.label}</ExternalLink>
              </span>
            ))}
          </p>
        ) : null}
        {groupLine?.href ? (
          <CallLine
            label={`${t('helpPages.topic.stillNeed')} ${t('helpPages.centre.call')}`}
            phone={groupLine.value}
            tel={groupLine.href}
            allLabel={t('helpPages.centre.allContacts')}
            block={null}
            className="help-topic-exit"
          />
        ) : null}
      </div>
      <PageSources
        t={t}
        className="help-sources"
        groups={[
          { heading: t('helpPages.topic.questionsTitle'), sources: faqs.flatMap((faq) => faq.sources), supports: supportsOf(faqs) },
          ...(official.length ? [{ heading: t('helpPages.topic.related'), sources: official.flatMap((link) => link.sources), supports: Object.fromEntries(official.map((link) => [link.id, [link.label]])) }] : []),
          ...(groupLine ? [{ heading: t('helpPages.centre.call'), sources: groupLine.sources, supports: Object.fromEntries(groupLine.sources.map((source) => [source.id, [groupLine.label]])) }] : []),
        ]}
      />
    </Container>
  );
}

/**
 * "If it is not resolved" (round 15, HC-HC8: moved here from the help centre): three steps in order.
 * Steps two and three are answered, with their sources, by the questions below; they link there
 * instead of repeating the answers.
 */
function Escalation({ t }: { t: Translator }) {
  const steps = [
    { id: 'start', title: t('guidePages.help.escalation.step1'), body: t('guidePages.help.escalation.step1Body'), faq: undefined },
    { id: 'feedback', title: t('guidePages.help.escalation.step2'), body: t('guidePages.help.escalation.step2Body'), faq: 'airport-feedback' },
    { id: 'regulator', title: t('guidePages.help.escalation.step3'), body: t('guidePages.help.escalation.step3Body'), faq: 'airline-complaint-escalation' },
  ];
  return (
    <section aria-labelledby="topic-escalation-title" className="help-escalation">
      <h2 id="topic-escalation-title" className="type-display-sm help-block-title text-ink">
        {t('guidePages.help.escalation.title')}
      </h2>
      <ol className="help-steps">
        {steps.map((step, index) => (
          <li key={step.id} className="help-step">
            <span aria-hidden="true" className="help-step-number tabular">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="type-title-sm text-ink">{step.title}</p>
              <p className="type-body text-ink-2">{step.body}</p>
              {step.faq ? (
                <a href={`#${step.faq}`} className="link-action type-body-sm">
                  {t('guidePages.help.readAnswer')}
                </a>
              ) : (
                <ProvenanceTagView provenance="suggestion" label={t('provenance.suggestion.short')} className="mt-2" />
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
