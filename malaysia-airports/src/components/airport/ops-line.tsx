'use client';

import { useMemo, type ReactNode } from 'react';
import { formatAsOf, pick } from '@/content/values';
import type { Lang, Notice } from '@/content/types';
import { cn } from '@/lib/cn';
import { formatList } from '@/lib/format';
import { useNow } from '@/lib/hooks/use-now';
import { useLang, useT } from '@/lib/i18n/client';
import { PLANNED_HORIZON_MS, noticesPublishedUpTo, opsStatus } from '@/lib/providers/demo-operations';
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

interface LineState {
  inEffect: string[];
  planned: string[];
  current?: string;
  next?: string;
}

const starts = (notice: Notice) => Math.max(notice.validFrom ? Date.parse(notice.validFrom) : -Infinity, notice.appliesFrom ? Date.parse(notice.appliesFrom) : -Infinity);
const ends = (notice: Notice) => (notice.validTo ? Date.parse(notice.validTo) : Infinity);

/** What the line says at `now`: the services' status and the newest notice in effect (or the next one). */
function lineState(airport: string, notices: readonly Notice[], now: number, lang: Lang): LineState {
  const lines = opsStatus({ airport, notices, now, waits: false });
  const inEffect = lines.filter((line) => line.state === 'notice').map((line) => pick(line.name, lang));
  const planned = lines.filter((line) => line.state === 'planned').map((line) => pick(line.name, lang));
  const own = notices.filter((notice) => notice.id !== PROTOTYPE_NOTICE_ID && (!notice.airport || notice.airport === airport));
  // In effect: started and not ended. A change announced for a later date ("RM65 from 1 January
  // 2027") is coming up, not in effect; when nothing is in effect, the soonest coming-up notice.
  const current = own.filter((notice) => now >= starts(notice) && now <= ends(notice)).sort((a, b) => starts(b) - starts(a))[0];
  const next = current ? undefined : own.filter((notice) => starts(notice) > now).sort((a, b) => starts(a) - starts(b))[0];
  return { inEffect, planned, current: current ? pick(current.title, lang) : undefined, next: next ? pick(next.title, lang) : undefined };
}

/**
 * When this build was made (a constant from next.config.ts, never the clock): states that ended
 * before it are not reserved for. Unset in unit tests: every state is.
 */
const BUILD_TIME = Date.parse(process.env.MA_BUILD_TIME ?? '');

/**
 * Review six: every state the line can be in from this build on. It changes only at a notice's
 * start, end or "planned" horizon, so one state per interval between those instants (and the one
 * holding the build time) covers every clock from the build on.
 */
function everyState(airport: string, notices: readonly Notice[], lang: Lang): LineState[] {
  const instants = new Set<number>();
  for (const notice of notices) {
    for (const value of [notice.validFrom, notice.appliesFrom]) {
      if (!value) continue;
      const time = Date.parse(value);
      instants.add(time);
      instants.add(time - PLANNED_HORIZON_MS);
    }
    if (notice.validTo) instants.add(Date.parse(notice.validTo) + 1);
  }
  const sorted = [...instants].filter(Number.isFinite).sort((a, b) => a - b);
  const all = sorted.length > 0 ? [sorted[0] - 1, ...sorted] : [0];
  const times = Number.isFinite(BUILD_TIME) ? [BUILD_TIME, ...all.filter((time) => time > BUILD_TIME)] : all;
  const seen = new Map<string, LineState>();
  for (const time of times) {
    const state = lineState(airport, notices, time, lang);
    seen.set(JSON.stringify(state), state);
  }
  return [...seen.values()];
}

/**
 * Round 13 ("Places", item 4): one operational line for the airport overview's first screen, at
 * 1440 x 900 and 390 x 844: the services' status and the newest notice in effect, both from the
 * same dated notices as the "Services now" tiles and the notice list below (no live feed, and the
 * line says so). The clock only decides what is in effect, read with `useNow()`.
 *
 * Review six: the line wraps instead of clamping (the basis "no live feed" and the notice link were
 * cut at 1024, 390 and 360 px and at larger text), says "no notice in effect" once, and keeps its
 * height when the clock fills it in: every state it can show is laid out, invisible, in the same
 * grid cell as the live text, on the server and in the browser alike, so the box is as tall as the
 * longest of them at any width, language and text size, and nothing below it moves (CLS).
 */
export function OpsLine({ airport, notices, noticesHref, className }: OpsLineProps) {
  const t = useT();
  const lang = useLang();
  const now = useNow(60_000);
  const publishedUpTo = noticesPublishedUpTo(notices, airport);
  const state = useMemo(() => (now === null ? null : lineState(airport, notices, now, lang)), [airport, notices, now, lang]);
  const states = useMemo(() => everyState(airport, notices, lang), [airport, notices, lang]);
  const basis = publishedUpTo ? t('airportPage.opsLine.basisDated', { date: formatAsOf(publishedUpTo, lang) }) : t('airportPage.opsLine.basis');

  const text = (value: LineState | null, link: boolean): ReactNode => {
    const services = !value
      ? t('airportPage.opsLine.checking')
      : value.inEffect.length > 0
        ? t('airportPage.opsLine.servicesNotice', { list: formatList(value.inEffect, lang) })
        : value.planned.length > 0
          ? t('airportPage.opsLine.servicesPlanned', { list: formatList(value.planned, lang) })
          : t('airportPage.opsLine.servicesNone');
    const title = value?.current ?? value?.next;
    return (
      <>
        <span className="font-semibold">{t('airportPage.opsLine.services')}</span> {services}
        {title ? (
          <>
            <span aria-hidden="true" className="text-ink-3">
              {' · '}
            </span>
            <span className="font-semibold">{t(value?.current ? 'airportPage.opsLine.notice' : 'airportPage.opsLine.comingUp')}</span>{' '}
            {/* Verification, round 13: an inline link (`link`), not `link-action` (inline-flex, 2 rem
                tall), so the line box keeps its height. The invisible copies use the same style. */}
            {link ? (
              <a href={noticesHref} className="link text-ink">
                {title}
              </a>
            ) : (
              <span className="link">{title}</span>
            )}
          </>
        ) : null}
        <span className="text-ink-2">
          {' · '}
          {basis}
        </span>
      </>
    );
  };

  return (
    <p
      data-ops-line=""
      className={cn('type-body-sm flex gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink shadow-sm', className)}
    >
      <Icon name={state && state.inEffect.length > 0 ? 'triangle-alert' : 'info'} size="sm" className="mt-0.5 shrink-0 text-ink-2" />
      <span className="grid min-w-0 flex-1">
        {states.map((value, index) => (
          <span key={index} aria-hidden="true" data-ops-sizer="" className="invisible col-start-1 row-start-1">
            {text(value, false)}
          </span>
        ))}
        {/* Remounted when the clock fills it in (`key`): new text, not moved text, in a box that
            does not change size. */}
        <span key={state ? 'live' : 'waiting'} className="col-start-1 row-start-1">
          {text(state, true)}
        </span>
      </span>
    </p>
  );
}
