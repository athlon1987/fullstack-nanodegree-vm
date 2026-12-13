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

/**
 * Where a list comes from, when it was read, and that it may have changed. Round 12, part 2
 * (critique 11-1, issue 6): a small note right under the section's heading, as wide as two lines
 * allow (was a box above the list), so the portraits reach the first screen.
 */
function SourceNote({ group, lang, t }: { group: LeaderGroup; lang: Lang; t: Translator }) {
  const page = LEADERSHIP_PAGES[group];
  return (
    <p className="type-body-sm mb-4 max-w-[60rem] text-ink-2 sm:mb-5">
      <Icon name="info" size="sm" strokeWidth={1.75} className="mr-1.5 inline-block align-[-0.2em] text-ink-2" />
      {t('corporatePages.leadership.sourceLine', {
        page: t(group === 'board' ? 'corporatePages.leadership.boardPage' : 'corporatePages.leadership.managementPage'),
        date: formatPartialDate(LEADERSHIP_RETRIEVED, lang),
      })}{' '}
      {t('corporatePages.leadership.changedNote')}{' '}
      {/* Polish X3: a link inside the sentence (spec 2.5): underlined at rest in primary-ink, and
          no 44 px touch box, which opened a 32 px line around it (an inline link in running text
          is exempt from the target size, WCAG 2.5.8). */}
      <ExternalLink href={page.url}>
        {t(group === 'board' ? 'corporatePages.leadership.officialBoard' : 'corporatePages.leadership.officialManagement')}
      </ExternalLink>
    </p>
  );
}

/** Round 12, part 2: the cards' grid, portraits the cards' full width (six across at 1440 px, two on a phone). */
// Round 13 (review five, inclusion D): the columns follow the grid's own width in rem (a container
// query on the wrapper, `GRID_FRAME`), so enlarged text gets fewer, wider cards: at 100 % text the
// same 2, 3, 5 and 6 columns as before (390, 640, 1024 and 1280 px); one column on a phone from
// about 150 % text, so a name or a date is never split mid-word at 200 %.
const GRID_FRAME = '@container';
// Round 14 (spec 4.4 grid 14): `grid-uniform`, every tile of a grid as tall as the tallest.
// Polish X3: two columns from 22rem (was 17.5rem): at 320 px the 138 px cards split "Kamaruzzam|an";
// below 22rem one column of row tiles (leader-card.tsx), the portrait beside the words.
const GRID = 'grid-uniform grid-cols-1 gap-3 @min-[22rem]:grid-cols-2 @min-[30rem]:grid-cols-3 @min-[50rem]:grid-cols-5 @min-[70rem]:grid-cols-6 sm:gap-4';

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
      {/* Round 12, part 2 (critique 11-1, issue 6): a shorter header, the lead and the jump links on
          one row (on a phone the lead is read by screen readers and the jump links lead), so the
          Chairman's and the Managing Director's portraits are in the first screen. */}
      <CorporateHeader t={t} current="leadership" title={t('corporatePages.leadership.title')}>
        <div className="-mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <p className="type-body-lg max-w-reading min-w-0 flex-1 text-ink-2 [text-wrap:pretty] max-sm:sr-only lg:type-body">{t('corporatePages.leadership.lead')}</p>
          <div className="shrink-0">
            <JumpNav
              label={t('corporatePages.common.onThisPage')}
              items={[
                { id: 'board', label: t('corporatePages.leadership.jump.board') },
                { id: 'committees', label: t('corporatePages.leadership.jump.committees') },
                { id: 'management', label: t('corporatePages.leadership.jump.management') },
              ]}
            />
          </div>
        </div>
      </CorporateHeader>
      {/* Round 12 verification: `relative` so that on a phone, where `-mt-4` tucks the content 16 px into
          the header's bottom padding, the Board heading paints above the (positioned) header instead of
          its top half being hidden under the header's background. No change to the layout. */}
      <Container className="relative -mt-4 flex flex-col gap-20 pt-0 pb-section sm:mt-0 sm:gap-24 sm:pt-4">
        <PageSection
          id="board"
          first
          number={1}
          title={t('corporatePages.leadership.boardTitle')}
          headingClassName="mb-2.5 sm:mb-3"
          lead={<span className="max-sm:sr-only">{t('corporatePages.leadership.boardLead')}</span>}
        >
          <SourceNote group="board" lang={lang} t={t} />
          {/* The Chairman and the Managing Director first, then the directors, in one grid. */}
          <div className={GRID_FRAME}>
            <ul data-proportion="leadership-board" className={GRID}>
              {[...leads, ...directors].map((leader, index) => (
                <li key={leader.id}>
                  <LeaderCard leader={leader} lang={lang} t={t} variant={index < leads.length ? 'lead' : 'compact'} layout="tile" eager={index < 6} />
                </li>
              ))}
            </ul>
          </div>
        </PageSection>

        <PageSection id="committees" number={2} title={t('corporatePages.leadership.committeesTitle')} lead={t('corporatePages.leadership.committeesLead')}>
          <ul aria-label={t('corporatePages.leadership.committeesCaption')} data-proportion="leadership-committees" className="grid-uniform gap-4 md:grid-cols-2 xl:grid-cols-3">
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

        <PageSection
          id="management"
          number={3}
          title={t('corporatePages.leadership.managementTitle')}
          headingClassName="mb-2.5 sm:mb-3"
          lead={t('corporatePages.leadership.managementLead')}
        >
          <SourceNote group="management" lang={lang} t={t} />
          <div className={GRID_FRAME}>
            <ul data-proportion="leadership-management" className={GRID}>
              {MANAGEMENT.map((leader) => {
                const boardId = onBoard.get(leader.name);
                return (
                  <li key={leader.id}>
                    <LeaderCard
                      leader={leader}
                      lang={lang}
                      t={t}
                      layout="tile"
                      grid="management"
                      crossLink={boardId ? { href: `#${boardId}`, label: t('corporatePages.leadership.alsoOnBoard') } : undefined}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </PageSection>

        <PrototypeNote t={t} officialUrl={CORPORATE_LINKS.corporateSite.url} />
      </Container>
    </>
  );
}
