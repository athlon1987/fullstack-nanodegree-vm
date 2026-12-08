'use client';

import { cn } from '@/lib/cn';
import { useLang, useT } from '@/lib/i18n/client';
import { formatDate } from '@/lib/time';
import type { HoursView } from './commerce-view';

/*
 * Small fact pieces of the outlet page (round 14, spec 6.5): opening hours in words and the
 * "as of" date of a record. Round 13's `FactRows` (published facts, then one "not published" row)
 * gave way to the outlet page's six fixed rows (`outlet-details.tsx`).
 */

/** Opening hours in words. Prose hours are shown as published. */
export function HoursText({ hours }: { hours: HoursView }) {
  const t = useT();
  const main =
    hours.kind === 'text'
      ? hours.text
      : hours.kind === '24h'
        ? t('common.labels.open24Hours')
        : t('commercePages.hoursDaily', { open: hours.open, close: hours.close });
  const note = hours.kind === 'text' ? undefined : hours.note;
  return (
    <span className="block">
      <span className={hours.kind === 'daily' ? 'tabular' : undefined}>{main}</span>
      {note ? <span className="type-body-sm mt-0.5 block font-normal text-ink-2">{note}</span> : null}
    </span>
  );
}

/** "As of 16 November 2026" for a date, or the source's own wording ("Listing undated"). */
export function AsOfText({ value, className }: { value: string; className?: string }) {
  const t = useT();
  const lang = useLang();
  const month = /^(\d{4})-(\d{2})$/.exec(value);
  const text = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? t('freshness.asOf', { date: formatDate(value, lang) })
    : month
      ? t('freshness.asOf', { date: formatMonth(Number(month[1]), Number(month[2]), lang) })
      : value;
  return <p className={cn('type-caption py-2 text-ink-2', className)}>{text}</p>;
}

/** "November 2024" from a year and a month, without reading the clock. */
function formatMonth(year: number, month: number, lang: string): string {
  return new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)));
}
