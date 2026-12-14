/**
 * Server-only builders for the transport and parking pages: they read the content layer, pick the
 * page language and resolve sources, so Client Components receive small, serialisable props and
 * never import `@/content`.
 */
import { FAQS, getGuide, getSource, hasTranslation, localizeAirport, pick, resolveSources, terminalLabel, type AirportContent, type GuideNote, type Lang, type LocalizedText, type Source } from '@/content';
import { IMAGES, serviceImageFor, type ImageId } from '@/content/images';
import { faqHref } from '@/lib/nav/faq-href';
import { toMediaImage, type MediaImage } from '@/components/ui/media';
import { PLANNER_MODES, farePeriods, placeChoices } from './transport-logic';
import type { NoteView, TerminalInfo, ToutsView, TransportContext } from './transport-types';

/** The Help answer about ride touts, scoped to the airports it applies to. */
const TOUTS_FAQ = 'scam-touts';
/** The arriving guide's statement it repeats ("Leaving the airport": book at a counter or in your app). */
const TOUTS_GUIDE = { slug: 'arriving', step: 'official-transport' };

/**
 * The airport's anti-touting statement for the transport page (C-02): the arriving guide's step,
 * with its sources, where the Help answer about touts applies to this airport and the airport has
 * taxis or e-hailing to warn about. Falls back to the Help answer's own words.
 */
export function toutsView(content: AirportContent, lang: Lang): ToutsView | undefined {
  const rides = content.transport.some((option) => option.mode === 'taxi' || option.mode === 'e-hailing');
  const faq = FAQS.find((item) => item.id === TOUTS_FAQ && item.airports?.includes(content.airport.slug));
  if (!rides || !faq) return undefined;
  const step = getGuide(TOUTS_GUIDE.slug)
    ?.sections.flatMap((section) => section.steps)
    .find((item) => item.id === TOUTS_GUIDE.step);
  // Round 15 (spec 2.10): the one FAQ link builder, so the link lands with no 308 hop.
  const helpHref = faqHref(faq);
  if (step?.body) return { body: pick(step.body, lang), provenance: step.provenance, sourceIds: step.sources ?? faq.sources, helpHref };
  const view: ToutsView = { body: pick(faq.answer, lang), provenance: faq.provenance, sourceIds: faq.sources, helpHref };
  if (faq.asOf) view.asOf = faq.asOf;
  return view;
}

const PASSENGER_SITE = 'https://airports.malaysiaairports.com.my/';

/** A source lookup for the given ids. */
export function sourceLookup(ids: Iterable<string>): Record<string, Source> {
  return Object.fromEntries(resolveSources([...new Set(ids)]).map((source) => [source.id, source]));
}

/** Terminals with short labels and short level names ("Level 1" from "Level 1: buses"). */
export function terminalInfo(content: AirportContent, lang: Lang): TerminalInfo[] {
  return content.airport.terminals.map((terminal) => ({
    id: terminal.id,
    label: terminalLabel(content.airport, terminal.id, lang, { short: true }),
    levels: Object.fromEntries(terminal.levels.map((level) => [level.id, pick(level.name, lang).split(':')[0].trim()])),
  }));
}

/** The airport's official website: the most specific official page we cite for it. */
export function officialSite(content: AirportContent): string {
  const candidates = resolveSources(content.airport.sources);
  const page = candidates.find((source) => source.kind === 'official' && source.url.startsWith(PASSENGER_SITE) && source.url.length > PASSENGER_SITE.length);
  return page?.url ?? getSource('mahb-airports-site')?.url ?? PASSENGER_SITE;
}

/** A guide note in the page language. */
export function noteView(note: GuideNote, lang: Lang): NoteView {
  const view: NoteView = { id: note.id, title: pick(note.title, lang), body: pick(note.body, lang), provenance: note.provenance, sourceIds: note.sources };
  if (note.asOf) view.asOf = note.asOf;
  return view;
}

/** True when some of the given texts fall back to English on a Malay page. */
export function needsTranslationNotice(texts: readonly (LocalizedText | undefined)[], lang: Lang): boolean {
  return lang !== 'en' && texts.some((text) => text !== undefined && !hasTranslation(text, lang));
}

/** Everything the transport page shows, split by section. */
export interface TransportPageModel {
  context: TransportContext;
  /** Options compared in the planner (rail, coach, taxi, e-hailing, car rental, private car, shuttle). */
  planner: AirportContent['transport'];
  /** Inter-terminal options that link two or more terminals. */
  between: AirportContent['transport'];
  /** Inter-terminal options inside a single terminal (people movers). */
  inside: AirportContent['transport'];
  /** Transit advice that applies to the whole airport (for KLIA: there is no airside link). */
  transferNotes: NoteView[];
  /** Planner modes with no published option. */
  missingModes: (typeof PLANNER_MODES)[number][];
  gaps?: NoteView;
  translationMissing: boolean;
  /** Round 15 (spec 3.8 Transport block 2): the answer card, where a scheduled option publishes a figure for the most widely served place. */
  answer?: TransportAnswerModel;
}

/** Round 15: one fare of the answer card, with the date that changes its meaning (HO-3 rule 3). */
export interface AnswerFare {
  amount: number;
  /** Date keys (`YYYY-MM-DD`) the fare applies from or until, read from the record (`farePeriods`). */
  from?: string;
  until?: string;
}

/**
 * Round 15 (spec 3.8 Transport, mockup transport-*): "To KL Sentral · KLIA Ekspres, non-stop · 28 min
 * · RM 55 until 31 Dec 2026 · RM 65 from 1 Jan 2027", every figure the option record's own. Static:
 * both fares are printed with their dates, so the card reads true on any day and needs no clock.
 */
export interface TransportAnswerModel {
  optionId: string;
  mode: AirportContent['transport'][number]['mode'];
  /** The place in the page language ("KL Sentral"). */
  place: string;
  /** The option's name in the page language. */
  name: string;
  minutes?: number;
  fares: AnswerFare[];
  provenance: AirportContent['transport'][number]['provenance'];
  sourceIds: string[];
}

/** Modes with a fixed fare and timetable: the answer comes from one of these (round 4's glance rule). */
const ANSWER_MODES = ['rail', 'bus', 'shuttle'] as const;

/**
 * The answer card: the most widely served place among the compared options, and the scheduled
 * option to it with the lowest published fare (else the one with a journey time). None when no
 * scheduled option publishes a fare or a time for that place.
 */
export function transportAnswer(planner: AirportContent['transport'], lang: Lang): TransportAnswerModel | undefined {
  const place = placeChoices(planner)[0];
  if (!place) return undefined;
  const key = place.value.toLowerCase();
  const candidates = planner
    .filter((option) => (ANSWER_MODES as readonly string[]).includes(option.mode))
    .flatMap((option) => {
      const fares = farePeriods(option).find((item) => item.key === key);
      if (!fares) return [];
      const priced = fares.periods.filter((period) => period.destination.fare !== undefined);
      const minutes = fares.periods.find((period) => period.destination.durationMinutes !== undefined)?.destination.durationMinutes;
      if (priced.length === 0 && minutes === undefined) return [];
      const lowest = priced.length > 0 ? Math.min(...priced.map((period) => period.destination.fare!.amount)) : Number.POSITIVE_INFINITY;
      return [{ option, fares, priced, minutes, lowest }];
    })
    .sort((a, b) => a.lowest - b.lowest || (a.minutes ?? Infinity) - (b.minutes ?? Infinity));
  const best = candidates[0];
  if (!best) return undefined;
  const answer: TransportAnswerModel = {
    optionId: best.option.id,
    mode: best.option.mode,
    place: pick(place.name, lang),
    name: pick(best.option.name, lang),
    fares: best.priced.map((period) => {
      const fare: AnswerFare = { amount: period.destination.fare!.amount };
      if (period.from) fare.from = period.from;
      if (period.until) fare.until = period.until;
      return fare;
    }),
    provenance: best.option.provenance,
    sourceIds: best.option.sources,
  };
  if (best.minutes !== undefined) answer.minutes = best.minutes;
  return answer;
}

/**
 * Redesign stage two: a photograph on an option's card only where the library holds that service's
 * own picture (the KLIA Ekspres train for the KLIA Ekspres). No other service gets a stand-in.
 */
const OPTION_PHOTOS: Readonly<Partial<Record<string, ImageId>>> = { 'kul-klia-ekspres': 'klia-ekspres' };

/**
 * The option photographs of an airport, by option id, in the page language (the card's title names
 * the train, so the alt is dropped). Redesign three: not when the page's place band already shows
 * the same photograph (KLIA's transport page opens with the KLIA Ekspres now), so the train is not
 * shown twice on one page.
 */
function optionPhotos(content: AirportContent, lang: Lang): Record<string, MediaImage> {
  const band = serviceImageFor(content.airport.slug, 'transport')?.id;
  return Object.fromEntries(
    content.transport.flatMap((option) => {
      const id = OPTION_PHOTOS[option.id];
      return id && id !== band ? [[option.id, toMediaImage(IMAGES[id], lang, { decorative: true })]] : [];
    }),
  );
}

/** Build the transport page model for an airport. */
export function transportPageModel(content: AirportContent, lang: Lang): TransportPageModel {
  const planner = content.transport.filter((option) => PLANNER_MODES.includes(option.mode));
  const movers = content.transport.filter((option) => option.mode === 'inter-terminal');
  const between = movers.filter((option) => new Set(option.boarding.map((point) => point.terminal)).size > 1);
  const inside = movers.filter((option) => !between.includes(option));
  const transfer = between.length > 0 ? content.guidesNotes.filter((note) => note.topic === 'transit' && !note.appliesTo) : [];
  const gaps = content.guidesNotes.find((note) => note.id === `${content.airport.slug}-content-gaps`);
  const present = new Set(planner.map((option) => option.mode));
  const touts = toutsView(content, lang);

  const sourceIds = [
    ...content.transport.flatMap((option) => option.sources),
    ...(touts?.sourceIds ?? []),
    ...transfer.flatMap((note) => note.sources),
    ...(gaps?.sources ?? []),
  ];

  const texts = [
    ...content.transport.flatMap((option) => [
      option.name,
      option.description,
      option.frequency,
      option.accessibility?.note,
      option.hours?.kind === 'text' ? option.hours.text : option.hours?.note,
      ...option.destinations.flatMap((destination) => [destination.name, destination.note]),
      ...option.boarding.map((point) => point.note),
    ]),
    ...transfer.flatMap((note) => [note.title, note.body]),
  ];

  const model: TransportPageModel = {
    context: {
      slug: content.airport.slug,
      airportName: localizeAirport(content.airport, lang).shortName,
      timezone: content.airport.timezone,
      terminals: terminalInfo(content, lang),
      sources: sourceLookup(sourceIds),
      officialUrl: officialSite(content),
      ...(touts ? { touts } : {}),
      photos: optionPhotos(content, lang),
    },
    planner,
    between,
    inside,
    transferNotes: transfer.map((note) => noteView(note, lang)),
    missingModes: PLANNER_MODES.filter((mode) => !present.has(mode)),
    translationMissing: needsTranslationNotice(texts, lang),
  };
  if (gaps) model.gaps = noteView(gaps, lang);
  const answer = transportAnswer(planner, lang);
  if (answer) model.answer = answer;
  return model;
}
