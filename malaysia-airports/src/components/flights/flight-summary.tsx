'use client';

import { Fragment } from 'react';
import { getAirport, terminalLabel } from '@/content/airports';
import { pick } from '@/content/values';
import { checkInLines, isInternationalFlight, type Flight } from '@/lib/flights';
import { useLang, useT } from '@/lib/i18n/client';
import { nextDeadline, nextStepSummary, type JourneyAirportContent, type JourneyService, type JourneyStep } from '@/lib/journey';
import { formatTime } from '@/lib/time';
import { ExternalLink } from '@/components/common/external-link';
import { keepRanges } from '@/components/common/keep-ranges';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { DEADLINE_KEYS } from './step-line';

/** Anchor id of a timeline step, shared with `JourneyTimeline`. */
export const stepAnchor = (id: string): string => `journey-step-${id}`;

export interface FlightSummaryProps {
  /** `null` until the flight feed has answered: the frame and its label are already there. */
  flight: Flight | null;
  /** The journey steps as built for this flight and the visitor's needs and options. */
  steps: readonly JourneyStep[] | null;
  now: number;
  /**
   * Polish 1b (critique-redesign1b item 1): the Fast Track record for this flight, known before the
   * feed answers (it depends on the timetable's route and terminal and on the airport's content,
   * never on the clock), so its row is in the frame from the first paint and nothing grows later.
   */
  fastTrack?: JourneyService;
}

/** The Fast Track record that applies to a departure: its terminal's own, else the airport's; none for a domestic flight. */
export function fastTrackFor(identity: Pick<Flight, 'direction' | 'terminal' | 'origin' | 'destination'>, content: JourneyAirportContent): JourneyService | undefined {
  if (identity.direction !== 'd' || !isInternationalFlight(identity)) return undefined;
  return (identity.terminal ? content.fastTrackByTerminal?.[identity.terminal] : undefined) ?? content.fastTrack;
}

const FRAME =
  // Round 5: the frame is the same while the feed loads and after, so the answer is filled in
  // place (no new block, no jump). Redesign round one: smoky glass on the flight page's midnight
  // band (an `on-media` scope). Polish 1b (critique-redesign1b item 1): every row of the frame has
  // a fixed height, whatever the answer says. The sentence holds exactly three lines on phones and
  // two from 640 px (clamped; the "See this step" link leads to the whole step), the link row is
  // as tall as the link, and the Fast Track row is there from the first paint. The panel grew from
  // 174 to 237 px when a delayed flight's answer arrived (CLS 0.106 at 1440, 0.081 at 390).
  // Review (December 2026): that fixed room is now held by the panel's unseen twin
  // (`Reserve`), so the visible panel fits its words; see `SENTENCE`.
  'glass-dark flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5';
/** The sentence: at most a fixed number of lines (`lh`: the paragraph's own line height, so it follows text size). */
// Polish (critique-redesign2 item 22): from 1024 px, beside the title, the sentence takes the
// panel's whole width (about 500 px a line instead of 380), the link under it, so "Check-in: Row X,…"
// is no longer cut. Two lines, not three: a reserved third line stood empty above the breadcrumbs
// for most flights (a departed flight's answer is one line).
// Round 13: the step and its labelled facts ("Check-in closes: 11:00"), each fact kept whole, need
// five lines on phones and three from 640 px (Malay at 390 px: five; English: four).
// Review (December 2026): the sentence no longer has a fixed height. A fixed five lines left a
// blank band of up to two lines inside the panel, between an English answer and "See this step".
// The room is now held outside the panel, by its unseen twin (`Reserve`), so the panel fits its words
// and nothing below it moves when the answer arrives.
const SENTENCE = 'type-body min-w-0 flex-1 basis-64 text-ink line-clamp-5 sm:line-clamp-3 lg:basis-full';
/** The most room the sentence may take: as many lines as the clamp allows. */
const SENTENCE_ROOM = 'type-body min-w-0 flex-1 basis-64 h-[5lh] sm:h-[3lh] lg:basis-full';
/** The link's row: as tall as `link-action` (44 px on phones and touch screens, 32 px otherwise). */
const LINK_ROW = 'flex min-h-8 items-center gap-3 max-md:min-h-11 touch:min-h-11';

/**
 * "Fast Track at Terminal 1 · Fast Track · Book Fast Track": content only. With `ghost`, the same
 * words and boxes without links or data attributes, for the panel's unseen twin (`Reserve`).
 */
function FastTrackRow({ service, ghost }: { service: JourneyService; ghost?: boolean }) {
  const t = useT();
  const lang = useLang();
  return (
    <p
      data-summary-fast-track={ghost ? undefined : ''}
      className="type-body-sm flex basis-full flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-2 text-ink-2"
    >
      <span>{pick(service.title, lang)}</span>
      {service.href ? (
        ghost ? (
          <span className="link-action">{t('flightPages.timeline.viewFastTrack')}</span>
        ) : (
          <LocaleLink href={service.href} className="link-action">
            {t('flightPages.timeline.viewFastTrack')}
          </LocaleLink>
        )
      ) : null}
      {service.bookingUrl ? (
        ghost ? (
          <span className="link-action">
            {t('airportPage.fastTrackBook')}
            <Icon name="arrow-up-right" size="xs" strokeWidth={2} className="ml-0.5 inline-block align-[-0.1em]" />
          </span>
        ) : (
          <ExternalLink href={service.bookingUrl} variant="action" className="text-ink" data-handoff="fast-track-booking">
            {t('airportPage.fastTrackBook')}
          </ExternalLink>
        )
      ) : null}
    </p>
  );
}

const hasFastTrackRow = (service?: JourneyService): service is JourneyService => Boolean(service && (service.href || service.bookingUrl));

/**
 * The panel's unseen twin (review, December 2026): the frame with the sentence's full room,
 * the link row and the Fast Track row, invisible and out of the accessibility tree. It shares a grid
 * cell with the panel, so the cell is as tall as the longest answer from the first paint (nothing
 * below moves when the answer arrives, as since polish 1b), while the visible panel fits its words.
 * The panel's own link and Fast Track rows are added with the answer: new boxes, not moved ones.
 */
function Reserve({ fastTrack }: { fastTrack?: JourneyService }) {
  const t = useT();
  return (
    <div aria-hidden="true" inert className={cn(FRAME, 'invisible col-start-1 row-start-1')}>
      <span className={SENTENCE_ROOM} />
      <span className={LINK_ROW}>
        <span className="link-action type-body-sm">
          {t('flightPages.summary.seeStep')}
          <Icon name="arrow-down" size="sm" strokeWidth={1.75} />
        </span>
      </span>
      {hasFastTrackRow(fastTrack) ? <FastTrackRow service={fastTrack} ghost /> : null}
    </div>
  );
}

/** The panel, in the grid cell its twin holds open. */
const PANEL = cn(FRAME, 'col-start-1 row-start-1 self-start');

export function FlightSummary({ flight, steps, now, fastTrack }: FlightSummaryProps) {
  const t = useT();
  const lang = useLang();
  // Both branches return the same root element and paragraph, so React fills them in place.
  if (!flight || !steps) {
    return (
      <div className="grid">
        <Reserve fastTrack={fastTrack} />
        <div data-flight-summary="" data-pending="" className={PANEL}>
          <p className={SENTENCE}>
            <span className="type-eyebrow mr-2 text-on-midnight-dim">{t('flightPages.summary.label')}</span>
            <span role="status">
              <Skeleton className="inline-block h-4 w-48 max-w-full align-middle" />
              <span className="sr-only">{t('flightPages.summary.loading')}</span>
            </span>
          </p>
        </div>
      </div>
    );
  }
  const airport = getAirport(flight.airport);
  const zone = airport?.timezone;
  const terminal = steps.find((step) => step.terminal);
  const current = steps.find((step) => step.state === 'current');
  // Round 13 (review five, ux and flight lifts): the facts after the step are labelled ("Check-in
  // closes: 10:30"), each kept whole on its line, not one dot-joined run.
  const parts: { label: string; value: string }[] = [];
  const delayed =
    flight.status !== 'cancelled' && !terminal && Date.parse(flight.estimated) > Date.parse(flight.scheduled)
      ? t('flightPages.summary.delayedNow', { time: formatTime(flight.estimated, zone) })
      : null;
  let lead: string;
  let anchor: string;
  let estimate = false;

  if (terminal) {
    lead = pick(terminal.title, lang);
    anchor = terminal.id;
  } else if (flight.direction === 'd') {
    const arrive = steps.find((item) => item.id === 'arrive');
    lead = '';
    anchor = 'arrive';
    if (arrive?.time && Date.parse(arrive.time) > now) {
      const place = airport ? terminalLabel(airport, flight.terminal, lang) : flight.terminal;
      lead = t('flightPages.summary.beAt', { place, time: formatTime(arrive.time, zone) });
      anchor = arrive.id;
      estimate = arrive.provenance === 'estimated';
    }
    const closed = flight.checkInClosesAt !== undefined && Date.parse(flight.checkInClosesAt) <= now;
    const desk = checkInLines(flight)[0];
    const summary = nextStepSummary(steps, now);
    const step = summary?.step ?? steps[steps.length - 1];
    const deadline = nextDeadline(flight, now);
    let deskLeads = false;
    let deadlineShown: string | null = null;
    if (!(arrive?.time && Date.parse(arrive.time) > now)) {
      // Past the arrive-by time, the step under way leads; at check-in, the desk itself is the
      // answer. Then the deadline that still matters, never a past time (round 4).
      deskLeads = step.id === 'check-in' && Boolean(desk) && !closed;
      lead = deskLeads && desk ? t('flightPages.summary.checkIn', { where: pick(desk, lang) }) : pick(step.title, lang);
      anchor = step.id;
      if (deadline && deadline.kind !== 'arrive-by') {
        deadlineShown = deadline.kind;
        parts.push({ label: t(DEADLINE_KEYS[deadline.kind]), value: formatTime(deadline.time, zone) });
      }
    }
    if (desk && !closed && !deskLeads) parts.push({ label: t('flightPages.summary.facts.checkIn'), value: pick(desk, lang) });
    if (flight.gate) parts.push({ label: t('flightPages.summary.facts.gate'), value: flight.gate });
    if (flight.boardingAt && flight.status !== 'cancelled' && deadlineShown !== 'boarding' && Date.parse(flight.boardingAt) > now)
      parts.push({ label: t('flightPages.summary.facts.boarding'), value: formatTime(flight.boardingAt, zone) });
  } else {
    const landed = flight.actual !== undefined;
    lead = landed ? t('flightPages.summary.landed', { time: formatTime(flight.actual ?? flight.estimated, zone) }) : t('flightPages.summary.lands', { time: formatTime(flight.estimated, zone) });
    anchor = (current ?? steps[0])?.id ?? 'landing';
    if (flight.belt) parts.push({ label: t('flightPages.summary.facts.belt'), value: flight.belt });
  }

  // Round 15 verify (V3-11): link only to a step the journey renders. A departed or cancelled
  // flight's state (`terminal.id`, "departed") is not a step of its own, so "See this step" pointed at
  // `#journey-step-departed`, which no element carries: it now points at the journey's last step.
  if (!steps.some((item) => item.id === anchor)) anchor = steps[steps.length - 1]?.id ?? anchor;

  // Round 6 (review-3 9.1 item 7): an international departure with a Fast Track record says it is
  // there, as an option, with its details and its booking site as a measured hand-off. Polish 1b:
  // the record comes from the timetable and the content (`fastTrack`), so the row is already there
  // before the feed answers (December 2026 review: its room, in the twin; the row itself with the answer);
  // a departed or cancelled flight keeps the room without the row.
  const fastTrackHidden = Boolean(terminal) || flight.direction !== 'd';
  return (
    <div className="grid">
      <Reserve fastTrack={fastTrack} />
      <div data-flight-summary="" className={PANEL}>
        <p className={SENTENCE}>
          <span className="type-eyebrow mr-2 text-on-midnight-dim">{t('flightPages.summary.label')}</span>
          <strong className="mr-4 font-semibold">
            {keepRanges(lead, { withWord: true })}
            {estimate ? <span className="font-normal text-ink-2"> ({t('flightPages.summary.estimate')})</span> : null}
          </strong>{' '}
          {/* Each fact is "label: value", kept whole (`inline-block`); the status comes first. */}
          {delayed ? (
            <span data-summary-delayed="" className="mr-4 inline-block text-ink">
              <Icon name="clock-alert" size="sm" className="mr-1 inline-block align-[-0.15em]" />
              <span className="text-ink-2">{t('flightPages.summary.facts.status')}:</span> <span className="font-semibold">{delayed}</span>
            </span>
          ) : null}{' '}
          {parts.map((part) => (
            <Fragment key={part.label}>
              <span className="mr-4 inline-block">
                <span className="text-ink-2">{part.label}:</span> <span className="font-semibold">{keepRanges(part.value, { withWord: true })}</span>
              </span>{' '}
            </Fragment>
          ))}
        </p>
        {/* Round 5 (A-14): no Demo label of its own; the demonstration banner that caps the status
            card directly below is in the same view on every screen size. */}
        <span className={LINK_ROW}>
          <a href={`#${stepAnchor(anchor)}`} className="link-action type-body-sm">
            {t('flightPages.summary.seeStep')}
            <Icon name="arrow-down" size="sm" strokeWidth={1.75} />
          </a>
        </span>
        {/* A departed or cancelled flight leaves the row out; its room stays held by the twin. */}
        {hasFastTrackRow(fastTrack) && !fastTrackHidden ? <FastTrackRow service={fastTrack} /> : null}
      </div>
    </div>
  );
}

