'use client';

import type { ReactNode } from 'react';
import { terminalLabel } from '@/content/airports';
import type { NoticeSeverity } from '@/content/types';
import { cn } from '@/lib/cn';
import { useAirportContext, useJourneyMode, useNow } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import type { JourneyMode } from '@/lib/journey/modes';
import { formatDate } from '@/lib/time';
import { pickHeadlineNotice, type NoticeView } from '@/components/airport/notice-utils';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { sectionHref, type AirportSectionId } from '@/components/shell/sections';
import { useSectionAvailability } from '@/components/shell/shell-context';
import { Icon, type IconName } from '@/components/ui/icon';

const SEVERITY: Record<NoticeSeverity, { box: string; text: string; icon: IconName }> = {
  info: { box: 'bg-info-bg', text: 'text-info-fg', icon: 'info' },
  advisory: { box: 'bg-page-subtle', text: 'text-ink', icon: 'megaphone' },
  warning: { box: 'bg-warning-bg', text: 'text-warning-fg', icon: 'triangle-alert' },
  critical: { box: 'bg-critical-bg', text: 'text-critical-fg', icon: 'octagon-alert' },
};

const MODE_LINK: Record<JourneyMode, { section: AirportSectionId; icon: IconName }> = {
  departing: { section: 'transport', icon: 'train-front' },
  arriving: { section: 'transport', icon: 'train-front' },
  transiting: { section: 'transit', icon: 'arrow-left-right' },
  meeting: { section: 'parking', icon: 'square-parking' },
};

const LINK =
  'group flex min-h-12 min-w-0 items-center gap-3 px-3 py-2 text-ink transition-colors duration-fast hover:bg-[rgb(255_255_255/0.06)] focus-visible:focus-ring-inset sm:px-4';

/**
 * Direction v2: a slim strip of smoky glass at the foot of the home hero (an `on-media` scope, so
 * every token inside takes the light ink and meets 4.5:1 over the hero art or a photograph).
 *
 * The strip that closes the first screen: one operational notice (the most serious one that is
 * current for the chosen airport, or for the network), then "getting there" and "terminal
 * guidance" links that are rewritten for the journey mode and the chosen airport, and an
 * optional status row (`status`: the KLIA service lines on the home page).
 */
export function NoticeStrip({
  notices,
  status,
  shownInStrip,
  className,
}: {
  notices: readonly NoticeView[];
  status?: ReactNode;
  /** Round 14 (spec 3.5): the id of the alert the strip at the top of the page shows; skipped here. */
  shownInStrip?: string;
  className?: string;
}) {
  const t = useT();
  const lang = useLang();
  const now = useNow();
  const { effectiveMode } = useJourneyMode();
  const { airport, selection } = useAirportContext();
  const availability = useSectionAvailability();

  const notice = pickHeadlineNotice(notices, now, airport?.slug, shownInStrip);
  const style = notice ? SEVERITY[notice.severity] : SEVERITY.info;
  // The start date shows whether the notice is upcoming or already in effect ("From 28 Nov 2026"
  // is true of both), so the server HTML already has the line: when it appeared only after the
  // clock arrived, the card grew by a line after hydration and moved the first screen (round 3,
  // desktop CLS 0.018 to 0.023).
  const period = notice?.validFrom ? t('notices.from', { date: formatDate(notice.validFrom, lang, 'medium') }) : null;

  const airportName = airport ? (selection?.terminal ? terminalLabel(airport, selection.terminal, lang) : airport.shortName) : t('home.strip.anyAirport');
  const mode = MODE_LINK[effectiveMode];
  const klia = !airport || airport.terminals.length > 1;

  // Verification round nine: from lg the two link columns have a floor just under their own width
  // (English 227.5 and 208.3 px, Malay 256.8 and 203.8 px), so the notice column is as wide at the
  // first paint as it will be. On a slow CPU the browser can paint the strip before its links are
  // parsed; with plain `auto` columns the notice then took the whole width on one line and wrapped
  // when the links arrived, moving the strip (CLS 0.01 to 0.03 at 1024 to 1440 px; the closing
  // fix's open item 1). A longer link label (a chosen airport or journey mode) still widens its
  // column, as before. Round 12: the Malay link reads "Ke lapangan terbang" (was "Pergi ke …", 256.8
  // px), so its floor is 13.95rem (the column is 223.5 px) and the notice keeps one line at 1280 and
  // 1440 px; the strip is a line shorter and the hero's credit and Pause button stay on screen.
  return (
    <section
      aria-label={t('home.strip.label')}
      className={cn(
        'glass-dark on-media grid overflow-hidden rounded-2xl text-ink',
        'lg:grid-cols-[minmax(0,1fr)_minmax(14.2rem,auto)_minmax(13rem,auto)] lg:[&:lang(ms)]:grid-cols-[minmax(0,1fr)_minmax(13.95rem,auto)_minmax(12.7rem,auto)]',
        className,
      )}
    >
      {notice ? (
        <div data-severity={notice.severity} className="flex min-w-0 items-center gap-3 px-3 py-2 sm:px-4 sm:py-2.5">
          <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full max-xs:hidden', style.box, style.text)}>
            <Icon name={style.icon} size="sm" strokeWidth={2} />
          </span>
          {/* Redesign round one (critique item 5): one alert line ("Operational notice · KLIA
              Terminal 1 — No Aerotrain from midnight… · From 28 Nov 2026 · Details") from lg. */}
          <div className="min-w-0 flex-1 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-2.5">
            <h2 className={cn('type-eyebrow flex flex-wrap items-center gap-x-1.5 gap-y-0.5', style.text)}>
              <span className="max-sm:sr-only">{t('home.notice.label')}</span>
              <span aria-hidden="true" className="max-sm:hidden">
                ·
              </span>
              <span className="text-ink-2">{notice.scope ?? t('home.notice.network')}</span>
              {notice.provenance === 'demo' ? <ProvenanceTag provenance="demo" length="short" className="ml-1" /> : null}
            </h2>
            <p className="type-body-sm mt-1 font-semibold text-ink lg:mt-0">{notice.title}</p>
            {period ? <p className="type-caption mt-0.5 text-ink-2 max-sm:hidden lg:mt-0 [@media(max-height:50rem)]:hidden">{period}</p> : null}
          </div>
          <LocaleLink
            href={`/notices#${notice.id}`}
            aria-label={t('home.notice.detailsFor', { title: notice.title })}
            className="link-action type-body-sm shrink-0"
          >
            {t('home.notice.details')}
          </LocaleLink>
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-3 px-3 py-2.5 sm:px-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[rgb(255_255_255/0.1)] text-ink-2 max-xs:hidden">
            <Icon name="circle-check" size="sm" strokeWidth={2} />
          </span>
          <p className="type-body-sm min-w-0 flex-1 text-ink-2">{t('notices.none')}</p>
          <LocaleLink href="/notices" className="link-action type-body-sm shrink-0">
            {t('notices.viewAll')}
          </LocaleLink>
        </div>
      )}

      <div className="grid grid-cols-2 divide-x divide-[rgb(255_255_255/0.12)] border-t border-[rgb(255_255_255/0.12)] lg:contents lg:divide-x-0 lg:border-t-0">
        <LocaleLink href={sectionHref(mode.section, selection, availability)} className={cn(LINK, 'lg:border-l lg:border-[rgb(255_255_255/0.12)]')}>
          <Icon name={mode.icon} className="text-ink-2 max-xs:hidden" />
          <span className="min-w-0 flex-1">
            <span className="type-body-sm block font-semibold text-balance">{t(`home.strip.${effectiveMode}.title`, { airport: airportName })}</span>
            <span className="sr-only">{t(`home.strip.${effectiveMode}.body`)}</span>
          </span>
          <Icon name="arrow-right" size="sm" strokeWidth={1.75} className="text-ink-3 transition-transform duration-base group-hover:translate-x-0.5 max-sm:hidden" />
        </LocaleLink>
        <LocaleLink href={klia ? '/help/terminals' : sectionHref('overview', selection, availability)} className={cn(LINK, 'lg:border-l lg:border-[rgb(255_255_255/0.12)]')}>
          <Icon name="building-2" className="text-ink-2 max-xs:hidden" />
          <span className="min-w-0 flex-1">
            <span className="type-body-sm block font-semibold text-balance">{t('home.strip.terminalTitle')}</span>
            <span className="sr-only">{klia ? t('home.strip.terminalKlia') : t('home.strip.terminalAirport', { airport: airportName })}</span>
          </span>
          <Icon name="arrow-right" size="sm" strokeWidth={1.75} className="text-ink-3 transition-transform duration-base group-hover:translate-x-0.5 max-sm:hidden" />
        </LocaleLink>
      </div>
      {/* KLIA service status lines (B-01 hand-off, round 2). */}
      {status}
    </section>
  );
}
