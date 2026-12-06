'use client';

import { cn } from '@/lib/cn';
import { useNow } from '@/lib/hooks/use-now';
import { useT } from '@/lib/i18n/client';
import { DEFAULT_TIMEZONE, formatTime, timezoneDiffers, timezoneLabel, toIsoWithOffset } from '@/lib/time';

export interface LocalTimeProps {
  /** IANA timezone of the airport. Every Malaysia Airports airport is `Asia/Kuala_Lumpur`. */
  timeZone?: string;
  /** Prefix with "Airport time". */
  showLabel?: boolean;
  /** `auto` (default) shows "MYT (UTC+8)" only when the visitor's own timezone differs. */
  zone?: 'auto' | 'always' | 'never';
  /**
   * Review six: keep the width of "00:00 UTC+8" from the first paint, so the time and the zone
   * arriving with the clock move nothing beside them (the KLIA overview's header row: "Semua
   * lapangan terbang" dropped a row on `/ms/kul` at 1440, CLS 0.028). The zone is the offset
   * alone, as the placeholder shows it, so the Malay row still fits on one line at 1440.
   */
  reserve?: boolean;
  /** Classes for the zone (and its reserved width), for example to leave it out where a row is tight. */
  zoneClassName?: string;
  className?: string;
}

/** A fixed instant for the zone's label width (Malaysia has no daylight saving); never the clock. */
const LABEL_INSTANT = Date.UTC(2026, 0, 1);

/** "MYT (UTC+8)" → "UTC+8". */
const offsetOnly = (label: string) => /\((UTC[^)]*)\)/.exec(label)?.[1] ?? label;

/**
 * The airport's local clock, on a 24-hour clock. Shows a placeholder until hydration (the
 * server never reads the clock), then updates every 30 seconds.
 *
 * @example <LocalTime showLabel />
 */
export function LocalTime({ timeZone = DEFAULT_TIMEZONE, showLabel = false, zone = 'auto', reserve = false, zoneClassName, className }: LocalTimeProps) {
  const t = useT();
  const now = useNow();
  const showZone =
    now !== null && (zone === 'always' || (zone === 'auto' && timezoneDiffers(now, Intl.DateTimeFormat().resolvedOptions().timeZone, timeZone)));
  const clock = (
    <>
      {now === null ? (
        // Polish 3 (critique round 10-3, issue 15): until the clock is read (never on the server),
        // the airport's fixed zone stands in for the time instead of "--:--": "UTC+8" is five
        // characters of the monospaced data face, the width of "09:10", so nothing moves when the
        // time arrives. Malaysia has one zone and no daylight saving; other zones keep the dashes.
        <span className="type-data-md text-ink-3" aria-hidden="true">
          {timeZone === DEFAULT_TIMEZONE ? 'UTC+8' : '--:--'}
        </span>
      ) : (
        <time dateTime={toIsoWithOffset(now, timeZone)} className="type-data-md text-ink">
          {formatTime(now, timeZone)}
        </time>
      )}
      {showZone && now !== null ? (
        <span className={cn('type-data-xs text-ink-3', zoneClassName)}>{reserve ? offsetOnly(timezoneLabel(now, timeZone)) : timezoneLabel(now, timeZone)}</span>
      ) : null}
    </>
  );
  return (
    <span className={cn('inline-flex items-baseline gap-1.5 whitespace-nowrap', className)}>
      {showLabel ? <span className="type-caption text-ink-2">{t('common.labels.airportTime')}</span> : null}
      {reserve ? (
        // The widest the time can be (tabular figures) and its zone, invisible, in the same grid
        // cell as the live clock: the cell is that wide before and after the clock is read.
        <span className="inline-grid items-baseline">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 inline-flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="type-data-md">00:00</span>
            {zone !== 'never' ? <span className={cn('type-data-xs', zoneClassName)}>{offsetOnly(timezoneLabel(LABEL_INSTANT, timeZone))}</span> : null}
          </span>
          <span className="col-start-1 row-start-1 inline-flex items-baseline gap-1.5 whitespace-nowrap">{clock}</span>
        </span>
      ) : (
        clock
      )}
    </span>
  );
}
