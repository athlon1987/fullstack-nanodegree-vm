'use client';

import { cn } from '@/lib/cn';
import { useNow } from '@/lib/hooks/use-now';
import { useT } from '@/lib/i18n/client';
import { DEFAULT_TIMEZONE, formatTime, toIsoWithOffset } from '@/lib/time';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';

/**
 * Round 15 (spec 3.3 block 2): "{time} airport time" on the hub's place line. The server never reads
 * the clock: until the browser does, a placeholder stands in, in a slot as wide as "00:00" (tabular
 * figures), so nothing on the line moves when the time arrives.
 *
 * Round 15 verify (L-9, V2-12): the placeholder was the zone ("UTC+8"), wider than "00:00", so the slot
 * took its width and narrowed when the time replaced it: " airport time" moved left by a few pixels
 * at every width (CLS 0.0001 to 0.0002, failing LN-T2's 0 under load). The placeholder is now "--:--",
 * narrower than the "00:00" that sizes the slot, so the slot is the time's width before and after.
 */
export function HubClock({ timeZone = DEFAULT_TIMEZONE, lead }: { timeZone?: string; lead?: string }) {
  const t = useT();
  const now = useNow();
  return (
    <span className="whitespace-nowrap">
      {lead}
      <span className="inline-grid tabular-nums">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1">
          00:00
        </span>
        {now === null ? (
          <span aria-hidden="true" className="col-start-1 row-start-1">
            --:--
          </span>
        ) : (
          <time dateTime={toIsoWithOffset(now, timeZone)} className="col-start-1 row-start-1">
            {formatTime(now, timeZone)}
          </time>
        )}
      </span>{' '}
      {t('airportPages.hub.airportTime')}
    </span>
  );
}

/** A notice the status line may show: an advisory or warning for this airport, with its window. */
export interface StatusNotice {
  id: string;
  title: string;
  validFrom?: string;
  validTo?: string;
}

const inEffect = (notice: StatusNotice, now: number): boolean =>
  (!notice.validFrom || now >= Date.parse(notice.validFrom)) && (!notice.validTo || now <= Date.parse(notice.validTo));

/**
 * Round 15 (spec 3.3 block 2, AP-KH1, AP-KH6): the hub's status line, only while a notice is in
 * effect today: one sentence (the notice's title) and "Details ›" to the airport's group on the
 * notices page. No provenance clause and no "Coming up" item. The hub page passes only advisories
 * and warnings of this airport that have not ended by the build (a critical notice is the alert
 * strip's, and a standing `info` notice is not news); `initial` is the one in effect at the build,
 * drawn in the static HTML so the first paint is final. After hydration the clock decides.
 */
export function HubStatusLine({ notices, initial, href, onPhoto = false }: { notices: readonly StatusNotice[]; initial?: string; href: string; onPhoto?: boolean }) {
  const t = useT();
  const now = useNow(60_000);
  const shown = now === null ? notices.find((notice) => notice.id === initial) : notices.find((notice) => inEffect(notice, now));
  if (!shown) return null;
  return (
    <p data-hub-status="" data-notice-id={shown.id} className={cn('type-body-sm mt-3 flex items-start gap-2 text-ink', onPhoto && 'md:text-on-midnight')}>
      <Icon name="triangle-alert" size="sm" strokeWidth={2} className={cn('mt-0.5 shrink-0 text-warning-fg', onPhoto && 'md:text-gold-bright')} />
      <span>
        {shown.title}{' '}
        <LocaleLink href={href} className="link font-semibold whitespace-nowrap">
          {t('airportPages.hub.statusDetails')}
          <Icon name="chevron-right" size="xs" strokeWidth={2} className="ml-0.5 inline align-[-0.1em]" />
        </LocaleLink>
      </span>
    </p>
  );
}
