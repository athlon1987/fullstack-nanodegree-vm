import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { nodeLabel } from '@/lib/nav/site-tree';
import { PageSources } from '@/components/corporate/page-sources';
import { Tile, TileGrid } from '@/components/common/tile-grid';
import { CallLine } from '@/components/help/call-line';
import { CommonQuestions } from '@/components/help/common-questions';
import { POPULAR_FAQS } from '@/components/help/help-meta';
import { HelpSearch } from '@/components/help/help-search';
import { contactViews, faqPlaceTitle, faqViews, helpCentreTiles, supportsOf } from '@/components/help/help-views.server';
import { Container } from '@/components/ui/container';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/help'), title: nodeLabel('help', t, 'menu'), description: t('helpPages.centre.metaDescription') };
}

/**
 * Help centre (round 15, spec 3.14; mockups help-phone and help-desktop). One idea per screen: the
 * title and one search, then all nine topics as equal tiles (the glance before the choice), then the
 * six common questions, then one contact row (`#contacts`). Gone: the call card, the scam card,
 * "Who handles what" (each answer now opens with it), "If it is not resolved" (on Feedback and
 * complaints), the contact list (Contact Malaysia Airports holds it), "Official pages" (each link is
 * in its topic) and the legend (About this prototype `#labels`, linked from Sources and dates).
 *
 * Fully static; the search is the only client-side behaviour. Without JavaScript it submits to the
 * site search page.
 */
export default async function HelpPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const faqs = faqViews(lang);
  const byId = new Map(faqs.map((faq) => [faq.id, faq]));
  const common = POPULAR_FAQS.map((id) => byId.get(id)).filter((faq) => faq !== undefined);
  const tiles = helpCentreTiles(t);
  const groupLine = contactViews(lang, t).find((contact) => contact.kind === 'phone' && contact.href?.startsWith('tel:'));
  const label = nodeLabel('help', t);

  return (
    <div className="help-page" data-help-centre="">
      <JsonLd data={breadcrumbJsonLd(lang, [{ name: label, path: '/help' }])} />
      <Container className="help-wrap">
        {/* The search and the nine topics (spec 3.14: phone 18 = shell, search, 9 tiles); the common
            questions follow at the normal block gap (no first-screen spacer, lead amendment L-1). */}
        <div>
        <div data-block="help-title">
          <h1 className="help-title type-display-lg text-ink">
            <span className="help-title-phone">{label}</span>
            <span className="help-title-desktop">{t('helpPages.centre.titleDesktop')}</span>
          </h1>
          <HelpSearch
            label={t('helpPages.centre.searchLabel')}
            placeholder={t('helpPages.centre.searchPlaceholder')}
            placeholderShort={t('helpPages.centre.searchPlaceholderShort')}
            words={{
              resultsOne: t('guidePages.help.results.one'),
              resultsOther: t('guidePages.help.results.other'),
              noResults: t('guidePages.help.noResults'),
              noResultsHint: t('guidePages.help.noResultsHint'),
              searchSite: t('guidePages.help.searchSite'),
            }}
            items={faqs.map((faq) => ({ id: faq.id, href: faq.href, topicTitle: faqPlaceTitle(faq, t), question: faq.question, answer: faq.answer }))}
          />
        </div>
        <section aria-labelledby="help-topics-title" className="help-topics">
          <h2 id="help-topics-title" className="sr-only">
            {t('helpPages.centre.topicsLabel')}
          </h2>
          <TileGrid desktop={3} lines={3} labelledBy="help-topics-title" block="help-topics">
            {tiles.map((tile) => (
              // `name={tile.label}`: no aria-label for a label with a soft hyphen ("kebolehcapai\u00ADan"). The
              // computed name leaves the soft hyphen out, and an aria-label without it would no longer contain the
              // visible text (axe label-content-name-mismatch on /ms/help, screens-round13.spec.ts:255).
              <Tile key={tile.key} href={tile.href} icon={tile.icon} label={tile.label} name={tile.label} data-help-tile={tile.key} />
            ))}
          </TileGrid>
        </section>
        </div>
        <CommonQuestions
          title={t('helpPages.centre.commonTitle')}
          questions={common.map((faq, index) => {
            const more = { body: faq.answer, more: t('helpPages.centre.moreIn', { topic: faqPlaceTitle(faq, t) }) };
            return index === 0 && faq.id === 'flight-delay-care'
              ? { id: faq.id, href: faq.href, question: t('helpPages.centre.delayQuestion'), answer: t('helpPages.centre.delayAnswer'), ...more }
              : { id: faq.id, href: faq.href, question: faq.question, ...more };
          })}
        />
        {groupLine?.href ? (
          <CallLine id="contacts" label={t('helpPages.centre.call')} phone={groupLine.value} tel={groupLine.href} allLabel={t('helpPages.centre.allContacts')} />
        ) : null}
        <PageSources
          t={t}
          className="help-sources"
          groups={[
            { heading: t('helpPages.centre.commonTitle'), sources: common.flatMap((faq) => faq.sources), supports: supportsOf(common) },
            ...(groupLine ? [{ heading: t('helpPages.centre.call'), sources: groupLine.sources, supports: Object.fromEntries(groupLine.sources.map((source) => [source.id, [groupLine.label]])) }] : []),
          ]}
        />
      </Container>
    </div>
  );
}
