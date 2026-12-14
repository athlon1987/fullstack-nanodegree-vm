import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { BOARD, BOARD_COMMITTEE_IDS, BOARD_COMMITTEES, LEAD_LEADER_IDS, MANAGEMENT, committeeMembers, pick } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { creditsGroupAnchor } from '@/components/common/credit-anchor';
import { LocaleLink } from '@/components/common/locale-link';
import { PageSources } from '@/components/corporate/page-sources';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { LeaderCard } from '@/components/corporate/leader-card';
import { SwitchOnHash } from '@/components/corporate/switch-on-hash';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/lib/motion';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/leadership'), title: nodeLabel('corp.leadership', t), description: t('corporatePages.leadership.metaDescription') };
}

/** The cards' grid (round 12 and 13): portraits the cards' full width; the columns follow the grid's own width. */
// Round 15: at most 4 across (the page is 61.25rem wide), so a desktop first screen holds 4 biography buttons (BU-2).
const GRID = 'grid-uniform grid-cols-1 gap-3 @min-[22rem]:grid-cols-2 @min-[30rem]:grid-cols-3 @min-[50rem]:grid-cols-4 sm:gap-4';

/**
 * Leadership (round 15, spec 3.26): a two-way switch, Board (11) and Management (18), with round
 * 14's 4:5 portraits; "Board committees (7)" closed in the Board panel; one Sources and dates
 * disclosure at the end. The switch is radio buttons over CSS (`.switch-group`, S0), so it works
 * without JavaScript and both lists stay in the HTML (find-in-page, search engines, CM-T8);
 * `SwitchOnHash` shows the right panel when a link names a person in the other one. Gone: the jump
 * chips (the switch replaces them), the two source notes above the grids and the disclaimer card.
 */
export default async function CorporateLeadershipPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.leadership', t);
  const leads = BOARD.filter((leader) => (LEAD_LEADER_IDS as readonly string[]).includes(leader.id));
  const directors = BOARD.filter((leader) => !(LEAD_LEADER_IDS as readonly string[]).includes(leader.id));
  const onBoard = new Map(BOARD.map((leader) => [leader.name, leader.id]));
  const boardLabel = t('corporatePages.round15.boardTab', { count: BOARD.length });
  const managementLabel = t('corporatePages.round15.managementTab', { count: MANAGEMENT.length });

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.leadership.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/leadership' }]} />
      <div className="switch-group corp-switch-group" data-block="leaders">
        <fieldset className="corp-switch">
          <legend className="sr-only">{t('corporatePages.round15.groupTabs')}</legend>
          <label className="corp-switch-option">
            <input type="radio" name="leaders" value="board" data-switch-option="1" defaultChecked className="corp-switch-input" />
            <span>{boardLabel}</span>
          </label>
          <label className="corp-switch-option">
            <input type="radio" name="leaders" value="management" data-switch-option="2" className="corp-switch-input" />
            <span>{managementLabel}</span>
          </label>
        </fieldset>

        <section id="board" aria-labelledby="board-title" data-switch-show="1" className="corp-switch-panel">
          <h2 id="board-title" className="sr-only">
            {t('corporatePages.leadership.boardTitle')}
          </h2>
          <div className="@container">
            {/* A round-14 Reveal (spec 3.1): the cards below the fold rise in; those in view are never hidden.
                The management grid has none: it is not displayed when the page hydrates. */}
            <Reveal as="ul" stagger data-proportion="leadership-board" className={GRID}>
              {[...leads, ...directors].map((leader, index) => (
                <li key={leader.id}>
                  <LeaderCard leader={leader} lang={lang} t={t} variant={index < leads.length ? 'lead' : 'compact'} layout="tile" eager={index < 6} />
                </li>
              ))}
            </Reveal>
          </div>
          <CorporateDisclosure id="committees" className="mt-4" summary={t('corporatePages.round15.committees', { count: BOARD_COMMITTEE_IDS.length })}>
            <p className="type-body text-ink-2">{t('corporatePages.leadership.committeesLead')}</p>
            <ul aria-label={t('corporatePages.leadership.committeesCaption')} className="corp-committees">
              {BOARD_COMMITTEE_IDS.map((id) => {
                const rows = committeeMembers(id);
                const chairs = rows.filter((row) => row.role === 'chair');
                const members = rows.filter((row) => row.role === 'member');
                return (
                  <li key={id} className="corp-committee">
                    <h3 className="type-title-sm text-ink">{pick(BOARD_COMMITTEES[id], lang)}</h3>
                    <dl className="type-body mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
                      <dt className="font-semibold text-ink">{t('corporatePages.leadership.chair')}</dt>
                      <dd className="text-ink">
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
                      <dd className="text-ink">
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
          </CorporateDisclosure>
        </section>

        <section id="management" aria-labelledby="management-title" data-switch-show="2" className="corp-switch-panel">
          <h2 id="management-title" className="sr-only">
            {t('corporatePages.leadership.managementTitle')}
          </h2>
          {/* V3-06: the team's size, counted from the records (the Managing Director and the others). */}
          <p className="type-body mb-4 text-ink" data-fact="management-size">
            {t('corporatePages.round15.managementLead', { count: MANAGEMENT.length - 1 })}
          </p>
          <div className="@container">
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
        </section>
        <SwitchOnHash />
      </div>
      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.leadership.boardTitle'), BOARD.map((leader) => ({ label: leader.name, sources: resolveCorporateSources(leader.sources) }))),
          sourcesGroup(t('corporatePages.leadership.managementTitle'), MANAGEMENT.map((leader) => ({ label: leader.name, sources: resolveCorporateSources(leader.sources) }))),
        ]}
      />
      {/* Round 15 (spec 3.32, HO-8): the portraits are credited in their group on /credits, which is also this page's group. */}
      <p data-page-credits="" data-block="credits" className="type-body-sm corp-credits text-ink-2">
        <LocaleLink href={`/credits#${creditsGroupAnchor('corporate-leadership')}`} className="link-action">
          {t('siteNav.shared.credits.pageLink')}
        </LocaleLink>
      </p>
    </Container>
  );
}
