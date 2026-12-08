import type { Lang } from '@/content/types';
import type { Translator } from '@/lib/i18n/translate';
import { boardWindow, createDemoProvider } from '@/lib/providers';
import { AirlineMark } from '@/components/flights/airline-mark';
import { LocaleLink } from '@/components/common/locale-link';
import type { DsCopy } from './copy';
import { Demo, DemoGrid, DsGroup } from './parts';

/**
 * A fixed instant, so this server-rendered specimen is deterministic (Server Components never
 * read the clock). Real boards are Client Components fed by the server flight feed (`useFlightFeed()`).
 */
const SAMPLE_INSTANT = '2026-11-17T09:30:00+08:00';

/** The demo provider's flights for the specimen board and the flight-detail specimens. */
export function sampleFlights(limit = 7) {
  const provider = createDemoProvider(SAMPLE_INSTANT);
  const flights = provider.listFlightsSync({ airport: 'kul', direction: 'd', ...boardWindow(SAMPLE_INSTANT, 8, 60) });
  // Show a spread of statuses first, then fill with the next flights in time order.
  const seen = new Set<string>();
  const varied = flights.filter((flight) => (seen.has(flight.status) ? false : (seen.add(flight.status), true)));
  const rest = flights.filter((flight) => !varied.includes(flight));
  return { provider, flights: [...varied, ...rest].slice(0, limit).sort((a, b) => a.scheduled.localeCompare(b.scheduled)) };
}

/** Airlines for the plate specimens: three logo marks (a disc, a wordmark, a long wordmark) and a name plate (no usable mark, D-5). */
const PLATE_SAMPLES = ['AK', 'JL', 'SQ', 'MH'] as const;

/**
 * Round 14 (spec 5): the airline plates as they ship (`AirlineMark` is server-safe), at both sizes on
 * the board's surface: a logo in full colour on white, or the airline's short name where Wikimedia
 * Commons has no usable mark. The board itself (one row per flight, the whole day in pages under
 * sticky hour dividers) is a Client Component fed by the flight feed; it is shown live on the board
 * page, linked below, rather than here, so the style guide stays within spec 7.3's +6 KB route budget
 * (a live `FlightBoard` here measured +10.4 KB).
 */
export function BoardSample({ c, lang }: { t: Translator; lang: Lang; c: DsCopy }) {
  return (
    <DsGroup title={c.groups.plates} note={c.notes.plates}>
      <DemoGrid cols={2}>
        {(['sm', 'lg'] as const).map((size) => (
          <Demo key={size} name={size === 'sm' ? 'AirlineMark size="sm" · 7rem × 1.375rem' : 'AirlineMark size="lg" · 7.5rem × 2.25rem'} className="surface-board">
            {PLATE_SAMPLES.map((code) => (
              <AirlineMark key={code} code={code} size={size} loading="eager" />
            ))}
          </Demo>
        ))}
      </DemoGrid>
      <p className="type-body-sm mt-4 max-w-reading text-ink-2">
        {c.notes.board}{' '}
        <LocaleLink href="/kul/flights" className="link-action" lang={lang}>
          {c.samples.boardLink}
        </LocaleLink>
      </p>
    </DsGroup>
  );
}
