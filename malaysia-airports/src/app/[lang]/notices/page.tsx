import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import type { Translator } from '@/lib/i18n/translate';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { nodeLabel } from '@/lib/nav/site-tree';
import { NoticeList } from '@/components/airport/notice-list';
import { NoticesBrowser } from '@/components/airport/notices-browser';
import type { NoticeView } from '@/components/airport/notice-utils';
import { noticesByPlace } from '@/components/airport/notice-views.server';
import { noticesPageInputs } from '@/components/alerts/alert-data.server';
import { DemoAlertPanel } from '@/components/alerts/demo-alert-panel';
import { PageType } from '@/components/common/page-type';
import type { SourcesGroup } from '@/components/common/sources-disclosure';
import { PageSources } from '@/components/corporate/page-sources';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/notices'), title: nodeLabel('notices', t), description: t('noticesPage.metaDescription') };
}

/** One Sources and dates group: the notices' sources, each naming the notice(s) it supports. */
function sourcesGroup(heading: string, notices: readonly NoticeView[]): SourcesGroup {
  const supports: Record<string, string[]> = {};
  for (const notice of notices) for (const source of notice.sources ?? []) (supports[source.id] ??= []).push(notice.title);
  return { heading, sources: notices.flatMap((notice) => notice.sources ?? []), supports };
}

/**
 * Travel notices (round 15, spec 3.17): the h1 and one line, then the list at once, grouped by place
 * under h2s with ids (`#notices-kul`), each notice a row that opens; "Past notices (n)", closed; the
 * demonstration panel after the list (`#demo-critical-alert`, where the strip's "Details" lands with
 * its `:target` ring; its text is S0's); one Sources and dates.
 *
 * Gone (spec 4.6): the status counts card, the filters while there are 10 notices or fewer (they come
 * back by themselves above that), the notice "Flight information on this site is simulated" (a site
 * disclaimer: every board labels itself) and the legend (About this prototype `#labels`, linked from
 * Sources and dates).
 *
 * Fully static: what had ended is decided at build time (`stateAtBuild`); the browser's clock only
 * updates a row's state in place.
 */
export default async function NoticesPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  // Round 14 (spec 3.3, A-T11): the list gets the real notices only; the demonstration alert is its own panel.
  const { notices: views, example } = noticesPageInputs(lang);
  const { current, past } = noticesByPlace(views, lang, t('noticesPage.network'));
  const title = nodeLabel('notices', t);

  return (
    <>
      {/* Round 15 (S0.5, HO-6): the notices page type, where the demonstration alert shows by default. */}
      <PageType type="notices" />
      <Container className="notices-wrap">
        <JsonLd data={breadcrumbJsonLd(lang, [{ name: title, path: '/notices' }])} />
        <div data-block="notices-title">
          <h1 className="type-display-lg notices-title text-ink">{title}</h1>
          <p className="type-body-lg notices-lead text-ink-2">{t('helpPages.notices.lead')}</p>
        </div>
        <div data-block="notices">
          <NoticesBrowser groups={current} />
        </div>
        {past.length > 0 ? <PastNotices notices={past} t={t} /> : null}
        {example ? (
          <div data-block="demo-alert" className="notices-demo">
            <DemoAlertPanel lang={lang} notice={example} />
          </div>
        ) : null}
        <PageSources
          t={t}
          className="notices-sources"
          groups={[...current.map((group) => sourcesGroup(group.name, group.notices)), ...(past.length > 0 ? [sourcesGroup(t('helpPages.notices.past'), past)] : [])]}
        />
      </Container>
    </>
  );
}

/** "Past notices (n)": the notices that had ended when the site was built, closed (spec 3.17 block 2). */
function PastNotices({ notices, t }: { notices: readonly NoticeView[]; t: Translator }) {
  return (
    <div data-block="past-notices" className="notices-past-block">
      <details className="notices-past">
        <summary className="notices-past-summary">
          <h2 id="notices-past-title" className="notices-past-title">
            {t('helpPages.notices.past')} <span className="font-normal text-ink-2 tabular">({notices.length})</span>
          </h2>
          <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="notices-past-icon" />
          <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="notices-past-icon" />
        </summary>
        <div className="notices-past-body">
          <NoticeList notices={notices} show="all" headingLevel={3} emptyText={t('noticesPage.none')} compact periodInSummary showScope rowSources={false} announceCount={false} />
        </div>
      </details>
    </div>
  );
}
