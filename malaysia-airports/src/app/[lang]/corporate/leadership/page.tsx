import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import {
  BOARD,
  BOARD_COMMITTEE_IDS,
  BOARD_COMMITTEES,
  CORPORATE_LINKS,
  LEAD_LEADER_IDS,
  LEADERSHIP_PAGES,
  LEADERSHIP_RETRIEVED,
  MANAGEMENT,
  committeeMembers,
  pick,
  type Lang,
  type LeaderGroup,
} from '@/content';
import { getT, toLang, type Translator } from '@/lib/i18n';
import { ExternalLink } from '@/components/common/external-link';
import { CorporateHeader } from '@/components/corporate/corporate-header';
import { formatPartialDate } from '@/components/corporate/corporate-data.server';
import { JumpNav } from '@/components/corporate/jump-nav';
import { LeaderCard } from '@/components/corporate/leader-card';
import { PageSection } from '@/components/corporate/page-section';
import { PrototypeNote } from '@/components/corporate/prototype-note';
import { Icon } from '@/components/ui/icon';
import { Container } from '@/components/ui/container';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/corporate/leadership'), title: t('corporatePages.leadership.title'), description: t('corporatePages.leadership.metaDescription') };
}

/** Where a list comes from, when it was read, and that it may have changed. Shown above each list. */
function SourceLine({ group, lang, t }: { group: LeaderGroup; lang: Lang; t: Translator }) {
  const page = LEADERSHIP_PAGES[group];
  return (
    <div className="mb-6 flex max-w-reading gap-3 rounded-xl bg-page-subtle p-4 sm:p-5">
      <Icon name="info" size="sm" strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink-2" />
      <div className="type-body-sm text-ink-2">
        <p>
          {t('corporatePages.leadership.sourceLine', {
            page: t(group === 'board' ? 'corporatePages.leadership.boardPage' : 'corporatePages.leadership.managementPage'),
            date: formatPartialDate(LEADERSHIP_RETRIEVED, lang),
          })}{' '}
          {t('corporatePages.leadership.changedNote')}
        </p>
        <ExternalLink variant="action" href={page.url} className="mt-1 text-ink">
          {t(group === 'board' ? 'corporatePages.leadership.officialBoard' : 'corporatePages.leadership.officialManagement')}
        </ExternalLink>
      </div>
    </div>
  );
}

/**
 * Round 11 (client request 1): the Board of Directors, its committees and the management team,
 * from the corporate website's own pages (src/content/leadership.ts). Fully static: content
 * modules only; the biographies open with a small client button (`BioToggle`).
 */
export default async function CorporateLeadershipPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const leads = BOARD.filter((leader) => (LEAD_LEADER_IDS as readonly string[]).includes(leader.id));
  const directors = BOARD.filter((leader) => !(LEAD_LEADER_IDS as readonly string[]).includes(leader.id));
  const onBoard = new Map(BOARD.map((leader) => [leader.name, leader.id]));

  return (
    <>
      <CorporateHeader
        t={t}
        current="leadership"
        title={t('corporatePages.leadership.title')}
        lead={t('corporatePages.leadership.lead')}
        meta={
          <JumpNav
            label={t('corporatePages.common.onThisPage')}
            items={[
              { id: 'board', label: t('corporatePages.leadership.jump.board') },
              { id: 'committees', label: t('corporatePages.leadership.jump.committees') },
              { id: 'management', label: t('corporatePages.leadership.jump.management') },
            ]}
          />
        }
      />
      <Container className="flex flex-col gap-20 pt-12 pb-section sm:gap-24 sm:pt-16">
        <PageSection id="board" first number={1} title={t('corporatePages.leadership.boardTitle')} lead={t('corporatePages.leadership.boardLead')}>
          <SourceLine group="board" lang={lang} t={t} />
          <ul className="grid items-start gap-5 lg:grid-cols-2">
            {leads.map((leader) => (
              <li key={leader.id}>
                <LeaderCard leader={leader} lang={lang} t={t} variant="lead" />
              </li>
            ))}
          </ul>
          <ul className="mt-5 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {directors.map((leader) => (
              <li key={leader.id}>
                <LeaderCard leader={leader} lang={lang} t={t} />
              </li>
            ))}
          </ul>
        </PageSection>

        <PageSection id="committees" number={2} title={t('corporatePages.leadership.committeesTitle')} lead={t('corporatePages.leadership.committeesLead')}>
          <ul aria-label={t('corporatePages.leadership.committeesCaption')} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {BOARD_COMMITTEE_IDS.map((id) => {
              const rows = committeeMembers(id);
              const chairs = rows.filter((row) => row.role === 'chair');
              const members = rows.filter((row) => row.role === 'member');
              return (
                <li key={id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-sm">
                  <h3 className="type-title-sm text-ink">{pick(BOARD_COMMITTEES[id], lang)}</h3>
                  <dl className="type-body-sm grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
                    <dt className="font-semibold text-ink">{t('corporatePages.leadership.chair')}</dt>
                    <dd className="text-ink-2">
                      {chairs.map((row, index) => (
                        <span key={row.leader.id}>
                          {index > 0 ? ', ' : null}
                          <a href={`#${row.leader.id}`} className="link text-ink">
                            {row.leader.name}
                          </a>
                        </span>
                      ))}
                    </dd>
                    <dt className="font-semibold text-ink">{t('corporatePages.leadership.members')}</dt>
                    <dd className="text-ink-2">
                      {members.map((row, index) => (
                        <span key={row.leader.id}>
                          {index > 0 ? ', ' : null}
                          <a href={`#${row.leader.id}`} className="link text-ink">
                            {row.leader.name}
                          </a>
                        </span>
                      ))}
                    </dd>
                  </dl>
                </li>
              );
            })}
          </ul>
        </PageSection>

        <PageSection id="management" number={3} title={t('corporatePages.leadership.managementTitle')} lead={t('corporatePages.leadership.managementLead')}>
          <SourceLine group="management" lang={lang} t={t} />
          <ul className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {MANAGEMENT.map((leader) => {
              const boardId = onBoard.get(leader.name);
              return (
                <li key={leader.id}>
                  <LeaderCard
                    leader={leader}
                    lang={lang}
                    t={t}
                    crossLink={boardId ? { href: `#${boardId}`, label: t('corporatePages.leadership.alsoOnBoard') } : undefined}
                  />
                </li>
              );
            })}
          </ul>
        </PageSection>

        <PrototypeNote t={t} officialUrl={CORPORATE_LINKS.corporateSite.url} />
      </Container>
    </>
  );
}
