'use client';

import { Fragment, type ReactNode } from 'react';
import type { NoticeSeverity } from '@/content/types';
import { cn } from '@/lib/cn';
import { Reveal } from '@/lib/motion';
import { useNow } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import { formatDate, formatDateTime } from '@/lib/time';
import { LocaleLink } from '@/components/common/locale-link';
import { NoticeCard } from '@/components/common/notice-card';
import { SourceNote } from '@/components/common/source-note';
import { TranslationNotice } from '@/components/common/translation-notice';
import { Chip } from '@/components/ui/chip';
import { Icon, type IconName } from '@/components/ui/icon';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { noticeViewState, sortNoticeViews, type NoticeView, type NoticeViewState } from './notice-utils';

export interface NoticeListProps {
  /** Full notice views (with body and sources) from `toNoticeViews(notices, lang)`. */
  notices: readonly NoticeView[];
  /** Only these airports' notices (slug), `network` for network-wide ones. Omit for all. */
  airport?: string | 'network';
  /** Only these severities. Empty or omitted means all. */
  severities?: readonly NoticeSeverity[];
  /** `current` hides notices that have ended (airport pages); `all` shows them, marked "Ended" (the notices page). */
  show?: 'current' | 'all';
  headingLevel?: 2 | 3;
  /** Shown when nothing matches. */
  emptyText: string;
  /** Add a link to the full notices page under the list. */
  linkToAll?: boolean;
  className?: string;
  /** Classes for the list itself, for example a two-column grid on wide pages. */
  listClassName?: string;
  /**
   * Redesign round one (the airport overview): one line per notice (its severity, title and
   * whether it is in effect), the body, period, provenance and sources behind a disclosure.
   */
  compact?: boolean;
  /**
   * Redesign stage two (the notices page): in the compact list, the period also shows on the
   * notice's line, so dates scan without opening each notice.
   */
  periodInSummary?: boolean;
  /**
   * Round 15 (spec 3.17, HO-4): `false` leaves each notice's sources out of its row, for a page that
   * lists them in its one Sources and dates disclosure (the notices page). Default `true`.
   */
  rowSources?: boolean;
  /** Round 15: name the place on each line ("KLIA Terminal 1"), for a list not grouped by place (Past notices). */
  showScope?: boolean;
  /** Round 15: announce how many notices are shown (a polite status), only where filters change the list. */
  announceCount?: boolean;
}

/**
 * Round 14 (spec 3.8): where the alert strip's "Details" lands. Clear of the sticky header (the
 * header's height plus 1 rem, not round 10's fixed 7 rem) and, while it is the URL's target, a 2 px
 * ring in the critical border colour (drawn inset in the compact list, which clips its rounded corners).
 */
const TARGET = 'scroll-mt-[calc(var(--spacing-sticky)+1rem)] target:ring-2 target:ring-critical-border';

/** Severity as icon and colour for the compact list (words go with it: the title and the state). */
const SEVERITY_BADGE: Record<NoticeSeverity, { badge: string; icon: IconName }> = {
  info: { badge: 'text-info-fg', icon: 'info' },
  advisory: { badge: 'text-ink-2', icon: 'megaphone' },
  warning: { badge: 'text-warning-fg', icon: 'triangle-alert' },
  critical: { badge: 'text-critical-fg', icon: 'octagon-alert' },
};

/** A dictionary template filled with React nodes (`t(key)` without variables leaves its placeholders in place). */
function fill(template: string, parts: Record<string, ReactNode>): ReactNode {
  return template
    .split(/(\{\w+\})/g)
    .filter(Boolean)
    .map((piece, index) => {
      const match = /^\{(\w+)\}$/.exec(piece);
      return match && match[1] in parts ? <Fragment key={index}>{parts[match[1]]}</Fragment> : piece;
    });
}

/** A date that never breaks across two lines ("1 January 2027", not "1 / January 2027"): round 14's leftover at 390 px. */
function Whole({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

/**
 * A list of notices with their provenance, period and sources. Whether a notice is in effect,
 * coming up or ended depends on the clock: the server HTML says where it stood when the site was
 * built (`stateAtBuild`), and the browser's clock takes over after hydration.
 *
 * Round 15 (spec 3.17): the compact list is one card of rows, each a native disclosure: the title,
 * then one line with the dates and the state (every date kept whole on one line), the severity as an
 * icon and in words for screen readers ("Alert" shown for a critical notice). Opened: the text, where
 * it applies, when it was updated and its one tag (Official; a Demo tag sits on the closed line).
 */
export function NoticeList({
  notices,
  airport,
  severities,
  show = 'current',
  headingLevel = 3,
  emptyText,
  linkToAll = false,
  className,
  listClassName,
  compact = false,
  periodInSummary = false,
  rowSources = true,
  showScope = false,
  announceCount = true,
}: NoticeListProps) {
  const t = useT();
  const lang = useLang();
  const now = useNow();

  const matching = sortNoticeViews(
    notices.filter((notice) => {
      if (airport === 'network' ? Boolean(notice.airport) : airport ? notice.airport !== airport : false) return false;
      return !severities?.length || severities.includes(notice.severity);
    }),
  );
  // Before the clock is read (server HTML and the first client render) the state at the build stands in.
  const withState = matching.map((notice) => ({ notice, state: now === null ? (notice.stateAtBuild ?? null) : noticeViewState(notice, now) }));
  const visible = withState.filter(({ state }) => show === 'all' || state !== 'expired');
  // On the full page, ended notices sink to the bottom.
  const ordered = [...visible].sort((a, b) => Number(a.state === 'expired') - Number(b.state === 'expired'));
  const untranslated = ordered.some(({ notice }) => !notice.translated);

  const period = (notice: NoticeView): ReactNode => {
    const from = notice.validFrom ? <Whole>{formatDate(notice.validFrom, lang, 'medium')}</Whole> : null;
    const to = notice.validTo ? <Whole>{formatDate(notice.validTo, lang, 'medium')}</Whole> : null;
    if (from && to) return fill(t('noticesPage.period'), { from, to });
    if (from) return fill(t('notices.from'), { date: from });
    if (to) return fill(t('notices.until'), { date: to });
    return t('notices.untilFurtherNotice');
  };

  /** Round 14 (spec 3.8): "Updated 13 Dec, 14:05", a fixed instant in Malaysia time. */
  const updated = (value: string): ReactNode => fill(t('noticesPage.updated'), { time: <Whole>{formatDateTime(value, lang)}</Whole> });

  const stateLabel = (notice: NoticeView, state: NoticeViewState): ReactNode =>
    state === 'announced' && notice.appliesFrom
      ? fill(t('notices.announced'), { date: <Whole>{formatDate(notice.appliesFrom, lang, 'long')}</Whole> })
      : { active: t('notices.active'), announced: t('notices.active'), upcoming: t('notices.upcoming'), expired: t('noticesPage.ended') }[state];

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {untranslated ? <TranslationNotice /> : null}
      {announceCount ? (
        <p role="status" className="sr-only">
          {t.count('noticesPage.shown', ordered.length)}
        </p>
      ) : null}
      {ordered.length === 0 ? (
        <p className="type-body flex items-start gap-2.5 rounded-lg border border-line bg-page-subtle p-4 text-ink-2">
          <Icon name="circle-check" className="mt-0.5 text-ink-3" />
          {emptyText}
        </p>
      ) : compact ? (
        // Polish 3 (critique round 10-3, issue 9): rows below the fold rise in on first view; a list
        // already in the window is left as it is (round 14, spec 7.4).
        <Reveal as="ul" stagger rise={16} className={cn('notice-rows', listClassName)}>
          {ordered.map(({ notice, state }) => {
            const Heading = `h${headingLevel}` as 'h2' | 'h3';
            const badge = SEVERITY_BADGE[notice.severity];
            const critical = notice.severity === 'critical';
            return (
              // Verification round nine: an ended notice is not faded as a whole (its words stay at full
              // contrast); the state says it has ended and ended notices come last.
              // Round 14 (spec 3.8): the alert strip's "Details" can land here (`#id`): a 2 px ring in the
              // critical border colour marks the arrival (no animation), clear of the sticky header.
              <li key={notice.id} id={notice.id} data-notice-id={notice.id} className={cn(TARGET, 'notice-row target:ring-inset')}>
                <article data-severity={notice.severity}>
                  {/* Round 14 (spec 3.8): a critical notice is open in the server HTML. It is short and the
                      reader came for it; opening it after hydration would push the rows below it down. */}
                  <details className="notice" open={critical || undefined}>
                    <summary className="notice-summary">
                      <span className="notice-head">
                        <Heading className="notice-title">
                          {/* The severity as an icon at the start of the title (decorative) and in words for screen
                              readers; the title and the dates then use the row's full width. */}
                          <Icon name={badge.icon} strokeWidth={2} className={cn('notice-icon', badge.badge)} />
                          {critical ? null : <span className="sr-only">{t(`notices.severity.${notice.severity}`)}: </span>}
                          {notice.title}
                        </Heading>
                        <span className="notice-when">
                          {/* Round 14 (spec 3.8): a critical notice carries the strip's word, "Alert". */}
                          {critical ? <span className="notice-alert">{t('noticesPage.alert')}</span> : null}
                          {showScope ? <span>{notice.scope ?? t('noticesPage.network')}</span> : null}
                          {periodInSummary || !state ? <span>{period(notice)}</span> : null}
                          {periodInSummary && notice.updatedAt ? <span>{updated(notice.updatedAt)}</span> : null}
                          {state ? <span data-notice-state={state}>{stateLabel(notice, state)}</span> : null}
                          {/* Round 14 (spec 3.8): a demonstration notice says so on its closed line too (its one tag). */}
                          {notice.provenance === 'demo' ? <ProvenanceTag provenance="demo" length="short" className="notice-tag" /> : null}
                        </span>
                      </span>
                      <Icon name="plus" strokeWidth={2} data-when="closed" className="notice-toggle" />
                      <Icon name="minus" strokeWidth={2} data-when="open" className="notice-toggle" />
                    </summary>
                    <div className="notice-body">
                      {notice.body ? <p className="notice-text">{notice.body}</p> : null}
                      <p className="type-body-sm notice-meta">
                        {notice.scope && !showScope ? <span>{notice.scope}</span> : null}
                        {critical ? null : <span>{t(`notices.severity.${notice.severity}`)}</span>}
                        {periodInSummary || !state ? null : <span>{period(notice)}</span>}
                        {!periodInSummary && notice.updatedAt ? <span>{updated(notice.updatedAt)}</span> : null}
                        {/* Round 6 (third review 9.1 item 6): no "Estimated" tag on a notice, its sources say who reports it. */}
                        {notice.provenance === 'official' ? <ProvenanceTag provenance="official" length="short" /> : null}
                      </p>
                      {rowSources && notice.sources?.length ? <SourceNote sources={notice.sources} /> : null}
                    </div>
                  </details>
                </article>
              </li>
            );
          })}
        </Reveal>
      ) : (
        <ul className={cn('flex flex-col gap-4', listClassName)}>
          {ordered.map(({ notice, state }) => (
            // Not faded when ended (verification round nine, as the compact list above): the chip says it.
            <li key={notice.id} id={notice.id} data-notice-id={notice.id} className={cn(TARGET, 'rounded-lg')}>
              <NoticeCard
                severity={notice.severity}
                title={notice.title}
                // Round 6 (third review 9.1 item 6): no "Estimated" chip on a notice; its sources say
                // who reports it. Demonstration notices keep their label, official ones theirs.
                provenance={notice.provenance === 'demo' || notice.provenance === 'official' ? notice.provenance : undefined}
                scope={notice.scope ?? t('noticesPage.network')}
                headingLevel={headingLevel}
                period={
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {state ? (
                      <Chip tone={state === 'active' ? 'outline' : 'neutral'} icon={state === 'active' ? 'circle-dot' : state === 'upcoming' || state === 'announced' ? 'calendar-days' : 'history'}>
                        {stateLabel(notice, state)}
                      </Chip>
                    ) : null}
                    <span>{period(notice)}</span>
                    {notice.updatedAt ? <span>{updated(notice.updatedAt)}</span> : null}
                  </span>
                }
                footer={rowSources && notice.sources?.length ? <SourceNote sources={notice.sources} /> : undefined}
              >
                {notice.body}
              </NoticeCard>
            </li>
          ))}
        </ul>
      )}
      {linkToAll ? (
        // Polish 3: its own margin under a revealing list (see the list above).
        <p className={cn(compact && 'mt-3')}>
          <LocaleLink href="/notices" className="link-action">
            {t('notices.viewAll')}
            <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
          </LocaleLink>
        </p>
      ) : null}
    </div>
  );
}
