'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/cn';
import { hasTranslation, pick } from '@/content/values';
import type { Notice, Source } from '@/content/types';
import type { Flight } from '@/lib/flights';
import { useJourneyMode } from '@/lib/hooks/use-journey-mode';
import { useLang, useT } from '@/lib/i18n/client';
import { buildJourney, type JourneyAirportContent, type JourneyMode } from '@/lib/journey';
import { formatTime, type Instant } from '@/lib/time';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { SectionSourceList } from '@/components/common/section-source-list';
import { TranslationNotice } from '@/components/common/translation-notice';
import { useSectionAvailability } from '@/components/shell/shell-context';
import { AIRPORT_SECTIONS, hasSection } from '@/components/shell/sections';
import { Icon } from '@/components/ui/icon';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { LiHTMLAttributes, ReactNode } from 'react';
import { getWaitTimeProvider } from '@/lib/providers/operations';
import type { WaitCheckpoint } from '@/lib/providers/types';
import { DemoMark } from './demo-mark';
import { stepAnchor } from './flight-summary';
import { OpsStatus } from './ops-status';

// Moved to `journey-preferences.ts` in round 5 (the flight page needs them before this module loads).
import { modesForFlight, useJourneyPreferences } from './journey-preferences';
import { keepRanges } from '@/components/common/keep-ranges';
export { modesForFlight, useJourneyPreferences };

export interface JourneyTimelineProps {
  flight: Flight;
  /** `{ airport, guidesNotes }` of the flight's airport, passed from the server. */
  content: JourneyAirportContent;
  /** Sources cited by the airport's notes, by id. */
  sources: Readonly<Record<string, Source>>;
  now: Instant;
  /** The airport's notices, for the status lines of the C-gate, immigration and transfer steps (B-01). */
  notices?: readonly Notice[];
  /** Heading of the section (an `h2`); steps are `h3`. */
  title: string;
  headingId: string;
  /** The mode to start in when the visitor's journey mode does not fit this flight (a saved flight's own mode). */
  preferredMode?: JourneyMode;
  intro?: boolean;
  /** `md` where the page's other section headings are `type-title-md` (the flight page, A-14 type sizes). */
  headingSize?: 'md' | 'lg';
  /**
   * Classes for the Demo tag of the simulated steps at the top of the timeline, for a page that
   * shows a demonstration banner directly above them at some widths (My journey: `lg:hidden`).
   */
  leadingDemoTagClassName?: string;
  /**
   * Round 15 (spec 3.7 block 7): the flight page's calm form. The next two steps are open, the
   * others are one-line titles until "Show all steps"; each step's information boxes sit behind
   * one "Good to know" disclosure; the sources move to the page's one Sources and dates disclosure.
   */
  compact?: boolean;
  className?: string;
}

/**
 * The personal journey for a flight, from `buildJourney`: each step with its time or moment,
 * a provenance tag, the airport's sourced notes, and links onward. Links to sections an airport
 * does not have are left out.
 */
export function JourneyTimeline({ flight, content, sources, now, notices, title, headingId, preferredMode, intro = true, headingSize = 'lg', leadingDemoTagClassName, compact = false, className }: JourneyTimelineProps) {
  const t = useT();
  const lang = useLang();
  const availability = useSectionAvailability();
  const { effectiveMode } = useJourneyMode();
  const modes = modesForFlight(flight);
  const [chosen, setChosen] = useState<JourneyMode | null>(null);
  const mode =
    chosen && modes.includes(chosen)
      ? chosen
      : preferredMode && modes.includes(preferredMode)
        ? preferredMode
        : modes.includes(effectiveMode)
          ? effectiveMode
          : modes[0];
  const zone = content.airport.timezone;

  const preferences = useJourneyPreferences();
  const [showAll, setShowAll] = useState(false);
  const steps = buildJourney({ flight, mode, airportContent: content, now, preferences });
  // The next two steps from the first that is not behind the traveller (spec 3.7: "the next 2 steps open").
  const focus = Math.max(0, steps.findIndex((step) => step.state === 'current' || step.state === 'upcoming'));
  // Never folded: the delay notice (it says which times the steps below follow, round 4 6.1.2) and a
  // step with a warning to act on (assistance booked too late, a document to prepare).
  const keepOpen = (index: number) => steps[index]?.id === 'delay' || Boolean(steps[index]?.warning);
  const folded = (index: number) => compact && !showAll && !keepOpen(index) && (index < focus || index > focus + 1);
  // Round 5 (A-14, one Demo label per view): a run of simulated steps shares the label of its first
  // step. Round 15: a folded step is one line, so on the flight page a simulated step a few folded
  // lines under another Demo label (a step's, or the queue estimates' in an open step) is in the same
  // view and shares that label too (at most three folded steps between them).
  const sharesDemo: boolean[] = [];
  steps.forEach((step, index) => {
    let shares = step.provenance === 'demo' && index > 0 && steps[index - 1].provenance === 'demo';
    if (!shares && compact && step.provenance === 'demo') {
      for (let back = index - 1, skipped = 0; back >= 0 && skipped <= 3; back -= 1) {
        const labelled = (steps[back].provenance === 'demo' && !sharesDemo[back]) || (Boolean(steps[back].queues) && !folded(back));
        if (labelled) {
          shares = true;
          break;
        }
        if (!folded(back)) break;
        skipped += 1;
      }
    }
    sharesDemo[index] = shares;
  });
  const untranslated = lang !== 'en' && steps.some((step) => step.notes.some((note) => !hasTranslation(note.body, lang) || !hasTranslation(note.title, lang)));

  const resolve = (ids: readonly string[] | undefined): Source[] => (ids ?? []).map((id) => sources[id]).filter((source): source is Source => Boolean(source));
  const allowed = (href: string): boolean => {
    const match = /^\/([a-z]{3})\/([a-z-]+)/.exec(href);
    if (!match) return true;
    const section = AIRPORT_SECTIONS.find((item) => item.segment === match[2]);
    return section ? hasSection(availability, match[1], section.id) : true;
  };
  // Round 4 (6.1.2): a past step is "Past", not "Done" (only a landing the feed confirms is done),
  // and the delayed-flight step is the flight's status, not a step of the journey.
  const stateLabel = { done: t('journey.timeline.done'), past: t('flightPages.timeline.past'), current: t('journey.timeline.current'), upcoming: t('journey.timeline.upcoming') };

  return (
    <section aria-labelledby={headingId} className={className}>
      <h2 id={headingId} className={cn(headingSize === 'md' ? 'type-title-md' : 'type-title-lg', 'text-ink')}>
        {title}
      </h2>
      {intro ? <p className="type-body-sm mt-1.5 max-w-reading text-ink-2">{t('journey.timeline.intro')}</p> : null}
      {modes.length > 1 ? (
        <SegmentedControl<JourneyMode>
          label={t('flightPages.detail.timelineMode')}
          showLabel
          value={mode}
          onValueChange={setChosen}
          className="mt-4"
          options={modes.map((value) => ({ value, label: t(`journey.modes.${value}.label`), icon: value }))}
        />
      ) : null}
      {untranslated ? <TranslationNotice className="mt-4" /> : null}

      <ol className="mt-6 flex flex-col">
        {steps.map((step, index) => {
          // Redesign round one: the first step after "now" is marked "Next".
          const next = step.state === 'upcoming' && (index === 0 ? true : steps[index - 1].state !== 'upcoming');
          const actions = step.actions.filter((action) => allowed(action.href));
          // Round 5 (A-14, one Demo label per view): a run of simulated steps (boarding, then
          // departure) shares the label of its first step, a few lines above in the same view.
          const demoAbove = sharesDemo[index];
          const leading = steps.slice(0, index + 1).every((item) => item.provenance === 'demo');
          const fold = folded(index);
          return (
            <JourneyStepItem
              folded={fold}
              key={step.id}
              next={next}
              nowLabel={t('flightPages.journey.now')}
              nextLabel={t('flightPages.journey.next')}
              id={stepAnchor(step.id)}
              tabIndex={-1}
              data-step={step.id}
              className="scroll-mt-32 focus-visible:focus-ring"
              state={step.state}
              stateLabel={step.flightStatus ? t('flightPages.timeline.flightStatus') : stateLabel[step.state]}
              time={step.time ? <time dateTime={step.time}>{formatTime(step.time, zone)}</time> : undefined}
              timeInTitle={step.time ? pick(step.title, lang).includes(formatTime(step.time, zone)) : false}
              eyebrow={step.relative ? t(step.relative) : undefined}
              title={pick(step.title, lang)}
              // A folded step is a one-line title (spec 3.7 block 7): its Official, Estimated or
              // Suggestion tag shows once "Show all steps" opens it (tags stay on each open step); a
              // simulated step keeps its Demo label in every view (HO-2). I4, BU-1 flight detail.
              meta={
                fold && step.provenance !== 'demo' ? null : (
                <>
                  {step.optional ? <span className="type-caption rounded-xs border border-dashed border-line-control px-1.5 py-0.5 font-semibold text-ink-2">{t('flightPages.timeline.optional')}</span> : null}
                  {demoAbove ? null : <ProvenanceTag provenance={step.provenance} length="short" className={leading ? leadingDemoTagClassName : undefined} />}
                </>
                )
              }
              actions={
                !fold && actions.length > 0
                  ? actions.map((action) =>
                      action.handoff ? (
                        // A measured hand-off to another site (round 4, re-review 6.1.9).
                        <ExternalLink key={`${action.labelKey}-${action.href}`} href={action.href} variant="action" className="type-body-sm text-ink" data-handoff={action.handoff}>
                          {t(action.labelKey, action.labelVars)}
                        </ExternalLink>
                      ) : (
                        <LocaleLink key={`${action.labelKey}-${action.href}`} href={action.href} className="link-action type-body-sm" data-step-action={action.href === '/guides/departing' ? 'departing-guide' : undefined}>
                          {t(action.labelKey, action.labelVars)}
                          <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
                        </LocaleLink>
                      ),
                    )
                  : undefined
              }
            >
              {fold ? null : (
              <>
              <p>{keepRanges(pick(step.body, lang))}</p>
              {step.warning ? (
                <p data-step-warning="" className="type-body-sm mt-2 flex items-start gap-2 rounded-md border border-warning-border bg-warning-bg px-3 py-2 text-warning-fg">
                  <Icon name="triangle-alert" size="sm" className="mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold">{t('flightPages.timeline.warning')}:</strong> {pick(step.warning, lang)}
                  </span>
                </p>
              ) : null}
              {step.places && step.places.length > 0 ? (
                <ul aria-label={t('flightPages.timeline.placesLabel')} className="mt-3 flex flex-col gap-1.5">
                  {step.places.map((place) => (
                    <li key={place.id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <Icon name={place.kind === 'lounge' ? 'armchair' : 'utensils'} size="sm" className="text-ink-2" />
                      <LocaleLink href={place.href} className="link type-body-sm" lang={hasTranslation(place.name, lang) ? undefined : 'en'}>
                        {pick(place.name, lang)}
                      </LocaleLink>
                      {place.location ? <span className="type-caption text-ink-2">{pick(place.location, lang)}</span> : null}
                      <ProvenanceTag provenance={place.provenance} length="short" />
                    </li>
                  ))}
                </ul>
              ) : null}
              {step.queues ? <QueueEstimates airport={content.airport.slug} terminal={flight.terminal} checkpoints={step.queues} now={now} /> : null}
              {step.ops && notices && !(compact && step.queues) ? (
                <OpsStatus
                  variant="inline"
                  airport={content.airport.slug}
                  notices={notices}
                  sources={sources}
                  services={step.ops}
                  terminal={flight.terminal}
                  checkpoints={flight.direction === 'd' ? ['security', 'immigration-departure'] : ['immigration-arrival']}
                />
              ) : null}
              {step.notes.length > 0 && compact ? (
                // Round 15 (spec 3.7 block 7): the information boxes move inside the step's disclosure.
                <details className="journey-notes mt-3" data-step-notes="">
                  <summary className="type-body-sm font-semibold text-primary-ink">{t('flightPages.r15.goodToKnow', { count: step.notes.length })}</summary>
                  <NoteList notes={step.notes} lang={lang} t={t} />
                </details>
              ) : step.notes.length > 0 ? (
                <ul aria-label={t('flightPages.timeline.notesLabel')} className="mt-3 flex flex-col gap-2">
                  {step.notes.map((note) => (
                    <li key={note.id} className="rounded-md border border-line bg-page-subtle px-3.5 py-3">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <p className="type-body-sm font-semibold text-ink" lang={hasTranslation(note.title, lang) ? undefined : 'en'}>
                          {pick(note.title, lang)}
                        </p>
                        <ProvenanceTag provenance={note.provenance} length="short" />
                      </div>
                      <p className="type-body-sm mt-1 text-ink-2" lang={hasTranslation(note.body, lang) ? undefined : 'en'}>
                        {pick(note.body, lang)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
              </>
              )}
            </JourneyStepItem>
          );
        })}
      </ol>
      {compact && steps.length > 2 ? (
        <button type="button" className="link-action type-body-sm mt-4" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)} data-show-all-steps="">
          {showAll ? t('flightPages.r15.showFewerSteps') : t('flightPages.r15.showAllSteps')}
          <Icon name={showAll ? 'chevron-up' : 'chevron-down'} size="sm" strokeWidth={2} />
        </button>
      ) : null}
      {/* Round 5 (A-14): one source list for the timeline instead of a toggle on every step and
          note; each source names the steps and notes it supports. Round 15: the flight page lists
          them in its one Sources and dates disclosure instead. */}
      {compact ? null : <SectionSourceList
        className="mt-6"
        items={steps.flatMap((step) => [
          { name: pick(step.title, lang), sources: resolve(step.sources) },
          ...step.notes.map((note) => ({ name: pick(note.title, lang), sources: resolve(note.sources) })),
        ])}
      />}
    </section>
  );
}

interface JourneyStepItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  state: 'done' | 'past' | 'current' | 'upcoming';
  /** Round 15: a one-line title (time, title, tag) until "Show all steps". */
  folded?: boolean;
  /** The first upcoming step after the current one. */
  next: boolean;
  /** The state in words for assistive technology. */
  stateLabel: string;
  nowLabel: string;
  nextLabel: string;
  time?: ReactNode;
  /** The title already says the time ("Board from 23:20"): phones, where the time sits above the title, do not print it twice. */
  timeInTitle?: boolean;
  eyebrow?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

/**
 * One step of the day-of-travel journey (redesign round one): a time rail on the left, a node on a
 * thread, and the step. States read by shape and words, never colour alone: done (a filled check),
 * past (a muted open circle on a solid thread: its time has gone but nothing confirms it), now (a
 * gold-ringed node and a raised card with a "Now" pill; `aria-current="step"`), next (an ink ring
 * and a "Next" pill) and upcoming (an open circle on a dotted thread).
 */
function JourneyStepItem({ state, next, folded = false, stateLabel, nowLabel, nextLabel, time, timeInTitle = false, eyebrow, title, meta, actions, className, children, ...rest }: JourneyStepItemProps) {
  const current = state === 'current';
  const gone = state === 'done' || state === 'past';
  return (
    <li
      aria-current={current ? 'step' : undefined}
      // Redesign round one (critique item 10): on phones the time sits above the step, so the
      // gutter is only the dot (about 38 px instead of 110) and the step cards get the width.
      data-folded={folded ? '' : undefined}
      className={cn('group/step relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2.5 pb-7 last:pb-0 sm:grid-cols-[4.5rem_2rem_minmax(0,1fr)] sm:gap-x-4', folded && 'pb-4', className)}
      {...rest}
    >
      <span
        className={cn(
          'type-data-lg text-right [font-variant-numeric:tabular-nums] max-sm:col-start-2 max-sm:row-start-1 max-sm:pb-1 max-sm:text-left max-sm:text-[0.875rem] max-sm:leading-[1.6] max-sm:empty:hidden sm:pt-2',
          gone ? 'text-ink-3' : 'text-ink',
          current && 'sm:pt-5',
          // I4 (BU-1, flight detail): "23:20" over "Board from 23:20" was the same time twice on a phone.
          timeInTitle && 'max-sm:hidden',
        )}
      >
        {time}
      </span>
      <span aria-hidden="true" className="relative flex justify-center max-sm:col-start-1 max-sm:row-span-2 max-sm:row-start-1">
        {/* The thread to the next step: solid once a step's time has gone, dotted ahead. Hidden on
            the last step by a child path, not `group-last/step:` (`:last-child *`, which restyles
            the whole subtree of any element whose last-child state changes; see ui/timeline.tsx). */}
        <span
          className={cn(
            'absolute top-8 -bottom-7 left-1/2 -translate-x-1/2 [:last-child>*>&]:hidden',
            gone ? 'w-0.5 bg-ink-3' : current ? 'w-0.5 bg-[linear-gradient(to_bottom,var(--color-gold),var(--color-line-control))]' : 'border-l-2 border-dotted border-line-control',
          )}
        />
        <span
          className={cn(
            'relative mt-2 flex size-7 items-center justify-center rounded-full border-2 sm:size-8',
            state === 'done' && 'border-ink bg-ink text-page',
            state === 'past' && 'border-ink-3 bg-surface',
            current && 'mt-4 border-gold bg-midnight ring-4 ring-gold/25 sm:mt-5',
            state === 'upcoming' && (next ? 'border-ink bg-surface' : 'border-line-control bg-surface'),
          )}
        >
          {state === 'done' ? <Icon name="check" size="xs" strokeWidth={2.5} /> : null}
          {current ? (
            <span className="relative flex size-2.5">
              <span className="absolute inset-0 rounded-full bg-gold-bright opacity-0 motion-ok:animate-pulse-ring" />
              <span className="relative size-2.5 rounded-full bg-gold-bright" />
            </span>
          ) : null}
          {next ? <span className="size-2 rounded-full bg-ink" /> : null}
        </span>
      </span>
      <div className={cn('min-w-0 max-sm:col-start-2', current ? 'rounded-2xl border border-gold/60 bg-surface p-4 shadow-lg sm:p-5' : next ? 'rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5' : 'pt-1.5')}>
        <span className="sr-only">{stateLabel}: </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {current ? (
            <span aria-hidden="true" className="type-caption inline-flex h-6 items-center gap-1.5 rounded-pill bg-gold px-2.5 font-semibold text-on-gold">
              {nowLabel}
            </span>
          ) : next ? (
            <span aria-hidden="true" className="type-caption inline-flex h-6 items-center rounded-pill bg-primary-soft px-2.5 font-semibold text-primary-ink">
              {nextLabel}
            </span>
          ) : null}
          {eyebrow && !folded ? <span className="type-body-sm font-medium text-ink">{eyebrow}</span> : null}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h3 className={cn('type-title-md', gone ? 'text-ink-2' : 'text-ink')}>{title}</h3>
          {meta}
        </div>
        {children ? <div className={cn('type-body mt-1.5 max-w-reading', gone ? 'text-ink-3' : 'text-ink-2')}>{children}</div> : null}
        {actions ? <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">{actions}</div> : null}
      </div>
    </li>
  );
}

/** A step's information boxes (the airport's sourced notes), each with its tag. */
function NoteList({ notes, lang, t }: { notes: ReturnType<typeof buildJourney>[number]['notes']; lang: ReturnType<typeof useLang>; t: ReturnType<typeof useT> }) {
  return (
    <ul aria-label={t('flightPages.timeline.notesLabel')} className="mt-2 flex flex-col gap-2">
      {notes.map((note) => (
        <li key={note.id} className="rounded-md border border-line bg-page-subtle px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <p className="type-body-sm font-semibold text-ink" lang={hasTranslation(note.title, lang) ? undefined : 'en'}>
              {pick(note.title, lang)}
            </p>
            <ProvenanceTag provenance={note.provenance} length="short" />
          </div>
          <p className="type-body-sm mt-1 text-ink-2" lang={hasTranslation(note.body, lang) ? undefined : 'en'}>
            {pick(note.body, lang)}
          </p>
        </li>
      ))}
    </ul>
  );
}

const QUEUE_KEYS: Record<WaitCheckpoint, string> = {
  'check-in': 'checkIn',
  security: 'security',
  'immigration-departure': 'immigrationDeparture',
  'immigration-arrival': 'immigrationArrival',
  customs: 'customs',
  'taxi-queue': 'taxiQueue',
};

/**
 * Round 15 (spec 3.7 block 7, HO-2): the simulated queue estimates of the security step, with one
 * Demo label ("Queues now: Security 12 min · Immigration 8 min [Demo]"), moved from the hub.
 */
function QueueEstimates({ airport, terminal, checkpoints, now }: { airport: string; terminal: Flight['terminal']; checkpoints: readonly WaitCheckpoint[]; now: Instant }) {
  const t = useT();
  const waits = useMemo(
    () => getWaitTimeProvider(now).getWaitTimesSync({ airport, terminal }).filter((wait) => checkpoints.includes(wait.checkpoint)),
    [airport, terminal, checkpoints, now],
  );
  if (waits.length === 0) return null;
  return (
    <p data-queue-estimates="" className="type-body-sm mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-page-subtle px-3.5 py-2.5 text-ink">
      <span className="font-semibold">{t('flightPages.r15.queues')}</span>
      {waits.map((wait) => (
        <span key={`${wait.terminal}-${wait.checkpoint}`} className="whitespace-nowrap">
          {t(`flightPages.ops.checkpoints.${QUEUE_KEYS[wait.checkpoint]}` as 'flightPages.ops.checkpoints.security')}: <span className="tabular font-semibold">{t('flightPages.ops.wait', { minutes: wait.minutes })}</span>
        </span>
      ))}
      <DemoMark />
    </p>
  );
}
