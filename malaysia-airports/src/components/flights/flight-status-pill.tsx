'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { flightStatusMeta, type FlightStatus } from '@/lib/flights';
import { useT } from '@/lib/i18n/client';
import { StatusPill, flightStatusPill, type StatusPillTone } from '@/components/ui/status-pill';

export interface FlightStatusPillProps {
  status: FlightStatus;
  /** sm 24 px (dense rows), md 32 px, lg 40 px (the flight card). */
  size?: 'sm' | 'md' | 'lg';
  /** Override the soft or solid choice of `flightStatusPill` (final call is solid by default). */
  variant?: 'soft' | 'solid';
  detail?: ReactNode;
  className?: string;
}

/**
 * Round 10 (motion): the time-critical moments of a departure carry a soft live ring around their
 * icon (boarding, final call). The flight model has no separate "gate open" status, so none is
 * shown for it.
 */
const LIVE_STATUSES: ReadonlySet<FlightStatus> = new Set<FlightStatus>(['boarding', 'final-call']);

/**
 * A flight's status as a v2 `StatusPill` (redesign round one): the status model's icon and words,
 * and the colour tuned for that status in both themes and on the board. Carries `data-status`,
 * as `FlightStatusChip` did, so pages and tests find statuses the same way.
 */
export function FlightStatusPill({ status, size = 'sm', variant, detail, className }: FlightStatusPillProps) {
  const t = useT();
  const meta = flightStatusMeta(status);
  const pill = flightStatusPill(status);
  return (
    <StatusPill data-status={status} tone={pill.tone} variant={variant ?? pill.variant} size={size} icon={meta.icon} live={LIVE_STATUSES.has(status)} detail={detail} className={className}>
      {t(meta.i18nKey)}
    </StatusPill>
  );
}

/** The dot and the word of each tone (spec 5.4): the dot in the tone's `-solid`, the word in its `-fg`. */
const TEXT_TONES: Record<StatusPillTone, { word: string; dot: string }> = {
  scheduled: { word: 'text-flight-scheduled-fg', dot: 'bg-flight-scheduled-solid' },
  ontime: { word: 'text-flight-ontime-fg', dot: 'bg-flight-ontime-solid' },
  boarding: { word: 'text-flight-boarding-fg', dot: 'bg-flight-boarding-solid' },
  delayed: { word: 'text-flight-delayed-fg', dot: 'bg-flight-delayed-solid' },
  cancelled: { word: 'text-flight-cancelled-fg', dot: 'bg-flight-cancelled-solid' },
  landed: { word: 'text-flight-landed-fg', dot: 'bg-flight-landed-solid' },
  departed: { word: 'text-flight-departed-fg', dot: 'bg-flight-departed-solid' },
};

/**
 * A flight's status as a board row shows it (round 14, spec 5.4): an 8 px dot in the tone's
 * solid colour and the status word in the tone's foreground, 14 px semibold, on one line. No pill:
 * the rows are a calm list, and the colour is never alone (the word is always there). Boarding
 * and final call keep the live ring around the dot (off with reduced motion). In forced colours
 * the dot gets a `CanvasText` ring. Carries `data-status`, as the pill does.
 */
export function FlightStatusText({ status, className }: { status: FlightStatus; className?: string }) {
  const t = useT();
  const tone = TEXT_TONES[flightStatusPill(status).tone];
  // Polish F2: the dot holds its live ring (one element fewer in every board row). In forced
  // colours the system draws no box shadow, so the dot's former `forced-colors:ring-1` drew
  // nothing; its CanvasText fill is what shows. Polish X1: the word is its own element again,
  // `data-status-label`, so pages and tests reach the word without reaching the dot (F2 made it a
  // bare text node, and a test that wrote the longest labels into `span:last-child` wrote them into
  // the 8 px dot); it inherits the tone and `nowrap`.

  return (
    <span data-status={status} className={cn('type-body-sm inline-flex items-center gap-2 font-semibold whitespace-nowrap', tone.word, className)}>
      <span aria-hidden="true" className={cn('relative size-2 shrink-0 rounded-full forced-colors:bg-[CanvasText]', tone.dot)}>
        {LIVE_STATUSES.has(status) ? <span className={cn('absolute inset-0 rounded-full opacity-0 motion-ok:animate-live-ring', tone.dot)} /> : null}
      </span>
      <span data-status-label="">{t(flightStatusMeta(status).i18nKey)}</span>
    </span>
  );
}
