import { CORPORATE_IDENTITY, CORPORATE_LINKS, OWNERSHIP_FACTS, getHelpTopic, pick, type Lang } from '@/content';
import type { Translator } from '@/lib/i18n/translate';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { nodeLabel } from '@/lib/nav/site-tree';
import { AddressText } from '@/components/common/address-text';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { PageSources } from '@/components/corporate/page-sources';
import { formatPartialDate, provenanceOf, resolveCorporateSources, toFactView } from '@/components/corporate/corporate-data.server';
import { Container } from '@/components/ui/container';
import { Icon, type IconName } from '@/components/ui/icon';
import { BackLink } from './back-link';
import { contactViews, faqView } from './help-views.server';

const KIND_ICON: Record<string, IconName> = { phone: 'phone', email: 'mail', web: 'globe', chat: 'messages-square', app: 'smartphone' };

interface ChannelRow {
  id: string;
  icon: IconName;
  label: string;
  value: string;
  href?: string;
  note?: string;
}

/**
 * Contact Malaysia Airports (round 15, spec 3.16; D-16): the one contact page. "‹ Help"; the h1 and
 * one line (contact your airline first); the channels as rows, the group line first (tap to call),
 * then the email, the KLIA Terminal 1 and corporate office line, live chat, the MYairports app and
 * the feedback website; then `#corporate-office`: the address [Estimated] and the investors line;
 * Sources and dates. `/corporate/contact` redirects here (S0.4). Gone: the repeated h2, the three
 * "Hours and scope not published" lines, the one question that repeated the channels (its id,
 * `contact-malaysia-airports`, now names the channels list, so links to it still land here), and
 * the circular "Official contacts" card.
 */
export function ContactPage({ lang, t }: { lang: Lang; t: Translator }) {
  const title = nodeLabel('contact', t);
  const help = nodeLabel('help', t);
  const contacts = contactViews(lang, t);
  const feedbackSources = resolveCorporateSources(CORPORATE_LINKS.feedback.sources);
  const rows: ChannelRow[] = [
    ...contacts.map((contact) => ({ id: contact.id, icon: KIND_ICON[contact.kind] ?? 'phone', label: contact.label, value: contact.value, href: contact.href, note: contact.note })),
    { id: 'feedback-site', icon: 'globe', label: t('corporatePages.contact.feedbackLabel'), value: t('corporatePages.contact.feedbackValue'), href: CORPORATE_LINKS.feedback.url },
  ];
  const record = getHelpTopic('contact');
  const summary = record ? pick(record.summary, lang) : '';
  // The one question this page used to repeat the channels with: its sources stay listed below.
  const faq = faqView('contact-malaysia-airports', lang);
  const office = CORPORATE_IDENTITY.find((fact) => fact.id === 'corporate-office');
  const officeView = office ? toFactView(office, lang) : undefined;
  const delisted = OWNERSHIP_FACTS.find((fact) => fact.id === 'delisted');
  const delistedSources = resolveCorporateSources(delisted?.sources);
  const lead = t('helpPages.contact.channelsLabel');

  return (
    <Container className="help-wrap help-topic help-contact">
      <JsonLd data={breadcrumbJsonLd(lang, [{ name: help, path: '/help' }, { name: title, path: '/help/contact' }])} />
      <div data-block="topic-title">
        <BackLink href="/help" label={help} name={t('helpPages.topic.backName', { parent: help })} />
        <h1 className="type-display-md help-topic-title text-ink">{title}</h1>
        <p className="type-body-lg help-topic-lead text-ink-2">{summary}</p>
      </div>
      <ul id="contact-malaysia-airports" aria-label={lead} className="help-rows help-channels" data-block="channels">
        {rows.map((row) => (
          <li key={row.id} className="help-channel" data-channel={row.id}>
            <Icon name={row.icon} strokeWidth={1.75} className="help-channel-icon" />
            <div className="min-w-0 flex-1">
              <p className="help-channel-label">{row.label}</p>
              {row.href ? (
                <a
                  href={row.href}
                  {...(row.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="help-channel-value [overflow-wrap:anywhere]"
                >
                  {row.href.startsWith('mailto:') || row.href.startsWith('http') ? <AddressText value={row.value} /> : row.value}
                  {row.href.startsWith('http') ? <Icon name="arrow-up-right" size="xs" strokeWidth={2} className="ml-1 inline-block align-[-0.1em]" /> : null}
                  {row.href.startsWith('http') ? <span className="sr-only"> {t('common.labels.newTab')}</span> : null}
                </a>
              ) : row.value !== row.label && !row.label.includes(row.value) ? (
                <p className="help-channel-value-plain">{row.value}</p>
              ) : null}
              {row.note && row.id !== contacts[0]?.id ? <p className="type-body-sm mt-1 text-ink-2">{row.note}</p> : null}
            </div>
          </li>
        ))}
      </ul>
      <section id="corporate-office" aria-labelledby="corporate-office-title" className="help-block help-office" data-block="corporate-office">
        <h2 id="corporate-office-title" className="type-display-sm help-block-title text-ink">
          {t('helpPages.contact.officeTitle')}
        </h2>
        <ul className="help-rows">
          {officeView ? (
            <li className="help-channel" data-fact={officeView.id}>
              <Icon name="building-2" strokeWidth={1.75} className="help-channel-icon" />
              <div className="min-w-0 flex-1">
                <p className="help-channel-value-plain">{officeView.value}</p>
                <ProvenanceTagView provenance={officeView.provenance} label={t(`provenance.${officeView.provenance}.short`)} className="mt-2" />
              </div>
            </li>
          ) : null}
          {delisted ? (
            <li className="help-channel" data-fact="investors">
              <Icon name="landmark" strokeWidth={1.75} className="help-channel-icon" />
              <div className="min-w-0 flex-1">
                <p className="help-channel-value-plain">
                  {t('helpPages.contact.investors', { date: formatPartialDate(delisted.asOf.slice(0, 7), lang) })}{' '}
                  <LocaleLink href="/corporate/about#ownership" className="link-action whitespace-nowrap">
                    {t('helpPages.contact.ownership')}
                    <Icon name="chevron-right" strokeWidth={2} className="size-4" />
                  </LocaleLink>
                </p>
                <ProvenanceTagView provenance={provenanceOf(delistedSources)} label={t(`provenance.${provenanceOf(delistedSources)}.short`)} className="mt-2" />
              </div>
            </li>
          ) : null}
        </ul>
      </section>
      <PageSources
        t={t}
        className="help-sources"
        groups={[
          {
            heading: lead,
            sources: [...contacts.flatMap((contact) => contact.sources), ...feedbackSources, ...(faq?.sources ?? [])],
            supports: channelSupports([...contacts.map((contact) => ({ label: contact.label, sources: contact.sources })), { label: t('corporatePages.contact.feedbackLabel'), sources: feedbackSources }]),
          },
          {
            heading: t('helpPages.contact.officeTitle'),
            sources: [...(officeView?.sources ?? []), ...delistedSources],
            supports: channelSupports([
              ...(officeView ? [{ label: officeView.label, sources: officeView.sources }] : []),
              { label: t('helpPages.contact.ownership'), sources: delistedSources },
            ]),
          },
        ]}
      />
    </Container>
  );
}

function channelSupports(items: readonly { label: string; sources: readonly { id: string }[] }[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const item of items) for (const source of item.sources) (out[source.id] ??= []).push(item.label);
  return out;
}
