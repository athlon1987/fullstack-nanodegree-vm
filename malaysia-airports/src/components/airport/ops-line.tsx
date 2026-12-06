'use client';

import { useMemo } from 'react';
import { formatAsOf, pick } from '@/content/values';
import type { Notice } from '@/content/types';
import { cn } from '@/lib/cn';
import { formatList } from '@/lib/format';
import { useNow } from '@/lib/hooks/use-now';
import { useLang, useT } from '@/lib/i18n/client';
import { noticesPublishedUpTo, opsStatus } from '@/lib/providers/demo-operations';
import { Icon } from '@/components/ui/icon';

/** The network notice that only says the prototype's data is simulated (not an operational notice). */
const PROTOTYPE_NOTICE_ID = 'prototype-demo-data';

export interface OpsLineProps {
  /** Airport slug: `kul`. */
  airport: string;
  /** The airport's notices (`getNotices(airport)` on the server). */
  notices: readonly Notice[];
  /** Where the notices are listed on the page (an `#id`) or the notices page. */
  noticesHref: string;
  className?: string;
}

/**
 * Round 13 ("Places", item 4): one operational line for the airport overview's first screen, at
 * 1440 x 900 and 390 x 844: the services' status and the newest notice in effect, both from the
 * same dated notices as the "Services now" tiles and the notice list below (no live feed, and the
 * line says so). The clock only decides what is in effect, read with `useNow()`; the box keeps its
 * height (two or three clamped lines), so nothing moves when it fills in.
 */
export function OpsLine({ airport, notices, noticesHref, className }: OpsLineProps) {
  const t = useT();
  const lang = useLang();
  const now = useNow(60_000);
  const publishedUpTo = noticesPublishedUpTo(notices, airport);
  const state = useMemo(() => {
    if (now === null) return null;
    const lines = opsStatus({ airport, notices, now, waits: false });
    const inEffect = lines.filter((line) => line.state === 'notice').map((line) => pick(line.name, lang));
    const planned = lines.filter((line) => line.state === 'planned').map((line) => pick(line.name, lang));
    const own = notices.filter((notice) => notice.id !== PROTOTYPE_NOTICE_ID && (!notice.airport || notice.airport === airport));
    const starts = (notice: Notice) => Math.max(notice.validFrom ? Date.parse(notice.validFrom) : -Infinity, notice.appliesFrom ? Date.parse(notice.appliesFrom) : -Infinity);
    const ends = (notice: Notice) => (notice.validTo ? Date.parse(notice.validTo) : Infinity);
    // In effect: started and not ended. A change announced for a later date ("RM65 from 1 January
    // 2027") is coming up, not in effect; when nothing is in effect, the soonest coming-up notice.
    const current = own.filter((notice) => now >= starts(notice) && now <= ends(notice)).sort((a, b) => starts(b) - starts(a))[0];
    const next = current ? undefined : own.filter((notice) => starts(notice) > now).sort((a, b) => starts(a) - starts(b))[0];
    return { inEffect, planned, current: current ? pick(current.title, lang) : undefined, next: next ? pick(next.title, lang) : undefined };
  }, [airport, notices, now, lang]);

  const services = !state
    ? t('airportPage.opsLine.checking')
    : state.inEffect.length > 0
      ? t('airportPage.opsLine.servicesNotice', { list: formatList(state.inEffect, lang) })
      : state.planned.length > 0
        ? t('airportPage.opsLine.servicesPlanned', { list: formatList(state.planned, lang) })
        : t('airportPage.opsLine.servicesNone');

  return (
    <p
      data-ops-line=""
      className={cn(
        'type-body-sm flex gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink shadow-sm',
        className,
      )}
    >
      <Icon name={state && state.inEffect.length > 0 ? 'triangle-alert' : 'info'} size="sm" className="mt-0.5 shrink-0 text-ink-2" />
      {/* Two clamped lines from 640 px, three on phones, with the same height before and after the clock.
          The text is remounted when the clock fills it in (`key`), so no line of it shifts (CLS). */}
      <span key={state ? 'live' : 'waiting'} className="line-clamp-3 min-h-[3lh] min-w-0 sm:line-clamp-2 sm:min-h-[2lh]">
        <span className="font-semibold">{t('airportPage.opsLine.services')}</span> {services}
        <span aria-hidden="true" className="text-ink-3">
          {' · '}
        </span>
        <span className="font-semibold">{t(state?.next ? 'airportPage.opsLine.comingUp' : 'airportPage.opsLine.notice')}</span>{' '}
        {state?.current || state?.next ? (
          // Verification, round 13: an inline link (`link`), not `link-action` (inline-flex, 2 rem
          // tall): the taller line box grew the line by 11 px when the clock filled it in (CLS 0.02 at 1440).
          <a href={noticesHref} className="link text-ink">
            {state.current ?? state.next}
          </a>
        ) : state ? (
          t('airportPage.opsLine.noNotice')
        ) : (
          t('airportPage.opsLine.checking')
        )}
        <span className="text-ink-2">
          {' · '}
          {publishedUpTo ? t('airportPage.opsLine.basisDated', { date: formatAsOf(publishedUpTo, lang) }) : t('airportPage.opsLine.basis')}
        </span>
      </span>
    </p>
  );
}
