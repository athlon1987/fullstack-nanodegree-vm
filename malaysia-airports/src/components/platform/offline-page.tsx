import { Suspense } from 'react';
import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { AnswerList, AnswerRow } from '@/components/common/answer-row';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { UtilityTitle } from '@/components/shell/utility-title';
import { Container } from '@/components/ui/container';
import { Icon, type IconName } from '@/components/ui/icon';
import { ConnectionStatus, NotSavedNotice } from './offline-status';
import { SavedPages } from './saved-pages';

/**
 * Offline access (round 15, spec 3.23, 4.3 SH-OF): the h1 and one line; the connection and saving
 * state with the pages saved on this device; one merged list, "Works without a connection / Needs a
 * connection"; and four plain rows, "Before you lose signal" (Your journey, Your airport, Travel
 * guides, Help). Static HTML; the status and the saved list are filled in on the device. The service
 * worker saves this page on install and sends offline visitors here when a page is not saved. It is
 * linked for the first time from the footer's and the phone Menu's "About this site".
 */
export function OfflinePageContent({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const rows = [
    { href: '/journey', label: t('platformPages.prepare.journey') },
    { href: '/airports', label: t('platformPages.prepare.airports') },
    { href: '/guides', label: nodeLabel('guides', t) },
    { href: '/help', label: nodeLabel('help', t) },
  ];
  return (
    <Container className="pb-section">
      <div className="max-w-[52rem]">
        <UtilityTitle title={t('platformPages.title')} lead={t('shellPages.offline.lead')} />

        <div className="flex flex-col gap-4" data-block="connection">
          <Suspense fallback={null}>
            <NotSavedNotice />
          </Suspense>
          <ConnectionStatus />
          <SavedPages />
        </div>

        <section aria-labelledby="offline-works-title" data-block="works" className="mt-10 rounded-2xl bg-surface p-5 shadow-tile sm:p-6">
          <CapabilityList
            id="offline-works-title"
            title={t('shellPages.offline.works')}
            icon="circle-check"
            items={[t('platformPages.works.journey'), t('platformPages.works.pages'), t('platformPages.works.settings')]}
          />
          <CapabilityList
            title={t('shellPages.offline.needs')}
            icon="wifi"
            items={[t('platformPages.needs.flights'), t('platformPages.needs.search'), t('platformPages.needs.newPages')]}
            className="mt-6 border-t border-line pt-5"
          />
        </section>

        <section aria-labelledby="prepare-title" data-block="prepare" className="mt-10">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 id="prepare-title" className="type-display-sm text-ink">
              {t('shellPages.offline.before')}
            </h2>
            <ProvenanceTag provenance="suggestion" />
          </div>
          <AnswerList labelledBy="prepare-title">
            {rows.map((row) => (
              <AnswerRow key={row.href} href={row.href} fact={row.label} />
            ))}
          </AnswerList>
        </section>
      </div>
    </Container>
  );
}

/** Half of the merged list: a heading line and three items, each with the half's icon. */
function CapabilityList({ id, title, icon, items, className }: { id?: string; title: string; icon: IconName; items: string[]; className?: string }) {
  return (
    <div className={className}>
      <h2 id={id} className="type-title-md flex items-center gap-2.5 text-ink">
        <Icon name={icon} className="shrink-0 text-primary-ink" />
        {title}
      </h2>
      <ul className="mt-3 flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item} className="type-body flex gap-2.5 pl-8 text-ink-2">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
