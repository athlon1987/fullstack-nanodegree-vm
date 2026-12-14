'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useT } from '@/lib/i18n/client';
import { formatTime, toIsoWithOffset, type Instant } from '@/lib/time';
import { Icon } from '@/components/ui/icon';

export interface FreshnessProps {
  /** When the data was generated or last refreshed; `null` while it is not known yet (before hydration). */
  updatedAt: Instant | null;
  /** Adds "Refreshes every N seconds". */
  refreshSeconds?: number;
  /** Classes for that sentence, e.g. `max-sm:sr-only` in a compact header (A-01, round 2). */
  intervalClassName?: string;
  /** Context shown before the time, for example the airport and day: "KUL · Tuesday, 17 November". */
  context?: ReactNode;
  /**
   * `polite` (default) announces the new time to screen readers when it changes (at most once a
   * minute). Use `off` when the view already announces its own update.
   */
  live?: 'polite' | 'off';
  className?: string;
}

/**
 * How fresh the data is: "Updated 14:05", in airport time. Use one per data view.
 *
 * @example <Freshness updatedAt={provider?.meta().generatedAt ?? null} refreshSeconds={30} />
 */
export function Freshness({ updatedAt, refreshSeconds, intervalClassName, context, live = 'polite', className }: FreshnessProps) {
  const t = useT();
  return (
    // One line of inline text (round 15, BU-6a: at most one run of 12 px text per screen): the
    // context, the time and the interval read as one run, not three blocks.
    <p className={cn('type-caption flex min-w-0 items-center text-ink-2', className)}>
      <span className="min-w-0">
      {context ? <span className="mr-3 text-ink">{context}</span> : null}
      <span className="mr-3 whitespace-nowrap" role={live === 'polite' ? 'status' : undefined} aria-live={live} aria-atomic="true">
        <Icon name="refresh-cw" size="xs" strokeWidth={2} className="mr-1.5 inline-block align-[-0.125em]" />
        {updatedAt === null ? (
          <span>{t('common.labels.loading')}</span>
        ) : (
          <time dateTime={toIsoWithOffset(updatedAt)} className="text-ink [font-variant-numeric:tabular-nums]">
            {t('freshness.updated', { time: formatTime(updatedAt) })}
          </time>
        )}
      </span>
      {refreshSeconds ? <span className={intervalClassName}>{t('freshness.refreshesEvery', { seconds: refreshSeconds })}</span> : null}
      </span>
    </p>
  );
}
