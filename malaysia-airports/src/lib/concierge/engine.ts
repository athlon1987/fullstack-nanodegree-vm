/**
 * The concierge answer engine: deterministic, grounded, bilingual.
 *
 * `answerQuestion(input, deps)` understands the question (intent and slots), looks up the
 * structured content first (airline check-in facts, facilities by category, transport by
 * destination, car parks, outlets), then the citable passages (FAQs, guide steps, airport notes),
 * then the site search engine. Every statement it returns carries a provenance tag and the ids
 * of its sources; flights come only from the injected demo flight source and are tagged `demo`.
 * When the content does not have the answer it says so and adds an escalation block with the
 * official contacts. It never writes a fact of its own: the templates in
 * `src/lib/i18n/features/concierge.ts` (`engine`) only frame values taken from the content.
 *
 * Pure: no clock, no randomness, no network. The same function runs in `/api/concierge` and,
 * as the offline fallback, in the browser.
 */
import type { CarPark, Contact, Facility, Hours, Lang, Notice, Outlet, Provenance, TerminalId, TransportOption } from '@/content/types';
import { isAuthoritativeSource } from '@/content/values';
import { formatCurrency } from '@/lib/format';
import { gatePrefixesOf } from '@/lib/flights/gates';
import { decodeFlightId } from '@/lib/flights/id';
import { formatFlightNumber, isInternationalFlight } from '@/lib/flights/query';
import { flightStatusLabel } from '@/lib/flights/status';
import type { Flight } from '@/lib/flights/types';
import { calculateParking, rateFacts, rateStatusText } from '@/lib/parking';
import { DemoWaitTimeProvider } from '@/lib/providers/demo-operations';
import { OPS_SERVICES } from '@/lib/providers/ops-services';
import type { WaitCheckpoint } from '@/lib/providers/types';
import { areaWordsIn, gateTier, inArea, namedPlaces, openAt, rankPlaces, type PlaceRecord } from '@/lib/search/place-query';
import { formatTime } from '@/lib/time';
import { ANSWER_LIMITS, CONCIERGE_MAX_QUESTION } from './constants';
import { hrefFor, retrievePassages, searchKnowledge, type PassageQuery } from './retrieve';
import { facilityKind, fellBack, hasPhrase, list, minutesLabel, missingFacility, normalise, phrase, pickText, questionLang, tokens, type EnginePhrase } from './text';
import { asksPowerBank, asksWhoLeads, understand } from './understand';
import type {
  AnswerAction,
  AnswerCard,
  AnswerContact,
  AnswerEscalation,
  AnswerStatement,
  ConciergeAnswer,
  ConciergeContext,
  ConciergeDeps,
  ConciergeInput,
  ConciergeIntent,
  ConciergeKnowledge,
  KnowledgeAirport,
  KnowledgePassage,
  Understanding,
} from './types';

/* -------------------------------------------------------------------------------------------
 * The answer builder
 * ---------------------------------------------------------------------------------------- */

class Builder {
  text = '';
  statements: AnswerStatement[] = [];
  cards: AnswerCard[] = [];
  actions: AnswerAction[] = [];
  limits: string[] = [];
  hint?: string;
  clarify?: ConciergeAnswer['clarify'];
  escalation?: AnswerEscalation;
  demo = false;
  fallback = false;
  /** The answer is complete and honest as it is: do not add loosely related passages (B-08). */
  direct = false;
  /** The lead only frames what follows: the first detail's own answer replaces it (round 6). */
  framed = false;
  private seen = new Set<string>();
  private said: Set<string>[] = [];

  constructor(
    readonly k: ConciergeKnowledge,
    readonly lang: Lang,
  ) {}

  /** Bilingual content in the asked language; remembers when Malay fell back to English. */
  pick(text: Parameters<typeof pickText>[0]): string {
    if (fellBack(text, this.lang)) this.fallback = true;
    return pickText(text, this.lang);
  }

  say(key: EnginePhrase, vars?: Record<string, string | number>): string {
    return phrase(this.lang, key, vars);
  }

  /**
   * A lead that only introduces the details ("Here is what our sources say about …"). Round 6
   * (third review 9.1 item 4): when a detail follows, its first sentence becomes the lead, so the
   * answer comes first; the framing line stays only when nothing does.
   */
  frame(key: EnginePhrase, vars?: Record<string, string | number>): void {
    this.text = this.say(key, vars);
    this.framed = true;
  }

  once(key: string): boolean {
    if (this.seen.has(key)) return false;
    this.seen.add(key);
    return true;
  }

  statement(statement: AnswerStatement, key?: string): void {
    if (this.statements.length >= ANSWER_LIMITS.statements) return;
    if (!statement.text.trim()) return;
    if (key && this.seen.has(`s:${key}`)) return;
    // Near-duplicates: the same fact often appears in an FAQ, a guide step and an airport note.
    const words = new Set(tokens(statement.text));
    const overlaps = this.said.some((other) => {
      let shared = 0;
      for (const word of words) if (other.has(word)) shared += 1;
      return shared / Math.max(1, Math.min(words.size, other.size)) >= 0.6;
    });
    if (overlaps) return;
    if (key) this.seen.add(`s:${key}`);
    this.said.push(words);
    this.statements.push(statement);
  }

  passage(passage: KnowledgePassage): void {
    this.statement(
      {
        title: this.pick(passage.title),
        text: this.pick(passage.body),
        provenance: passage.provenance,
        sourceIds: passage.sourceIds,
        href: passage.href,
      },
      passage.id,
    );
  }

  card(card: AnswerCard): void {
    if (this.cards.length >= ANSWER_LIMITS.cards) return;
    if (!this.once(`c:${card.type}:${card.id}`)) return;
    if (card.type === 'flight') this.demo = true;
    this.cards.push(card);
  }

  link(label: string, href: string | undefined, icon?: string): void {
    if (!href || this.actions.length >= ANSWER_LIMITS.actions) return;
    if (!this.once(`a:${href}`)) return;
    this.actions.push({ kind: 'link', label, href, icon });
  }

  ask(label: string, question: string, context?: ConciergeContext): void {
    if (this.actions.length >= ANSWER_LIMITS.actions) return;
    if (!this.once(`q:${question}`)) return;
    this.actions.push({ kind: 'ask', label, question, context });
  }

  limit(text: string): void {
    if (this.once(`l:${text}`)) this.limits.push(text);
  }

  get grounded(): boolean {
    return this.statements.some((item) => item.sourceIds.length > 0) || this.cards.some((card) => card.type !== 'flight' && card.sourceIds.length > 0);
  }
}

/* -------------------------------------------------------------------------------------------
 * Helpers over the knowledge
 * ---------------------------------------------------------------------------------------- */

interface Scope {
  b: Builder;
  k: ConciergeKnowledge;
  lang: Lang;
  now: number;
  /** Round 13: the visitor's clock (the page clock), for opening hours only. */
  clock: number;
  question: string;
  u: Understanding;
  airport?: KnowledgeAirport;
  terminal?: TerminalId;
  flight: Flight | null;
  /** A flight number was asked about but not found. */
  missingFlight?: string;
  /** The flight boards could not be loaded (round 5: offline, or the feed failed). */
  flightsUnavailable?: boolean;
  context: ConciergeContext;
}

/** "Not found" only when the boards were searched; otherwise say they could not be loaded. */
const flightMissingText = (s: Scope, flight: string) => s.b.say(s.flightsUnavailable ? 'flightUnavailable' : 'flightNotFound', { flight });

const getAirport = (k: ConciergeKnowledge, slug: string | undefined): KnowledgeAirport | undefined =>
  slug ? k.airports.find((airport) => airport.slug === slug) : undefined;

function terminalName(s: Scope, terminal: TerminalId | undefined, short = false): string | undefined {
  const found = s.airport?.terminals.find((item) => item.id === terminal);
  if (!found || !s.airport || s.airport.terminals.length < 2) return undefined;
  return s.b.pick(short ? found.shortName : found.name);
}

/** "KLIA Terminal 1" when a terminal is in scope, otherwise the airport's everyday name. */
function placeName(s: Scope): string {
  return terminalName(s, s.terminal) ?? s.airport?.shortName ?? '';
}

function hasSection(s: Scope, section: string): boolean {
  return s.airport?.sections.includes(section) ?? false;
}

function sectionHref(s: Scope, section: string): string | undefined {
  if (!s.airport || !hasSection(s, section)) return undefined;
  return `/${s.airport.slug}/${section}${s.terminal && s.airport.terminals.length > 1 ? `?t=${s.terminal}` : ''}`;
}

function formatHours(b: Builder, hours: Hours | undefined): string | undefined {
  if (!hours) return undefined;
  if (hours.kind === '24h') return b.say('hours24');
  if (hours.kind === 'daily') return b.say('hoursDaily', { open: hours.open, close: hours.close });
  return b.pick(hours.text);
}

function noticeState(notice: Notice, now: number): 'upcoming' | 'active' | 'expired' {
  if (notice.validFrom && now < Date.parse(notice.validFrom)) return 'upcoming';
  if (notice.validTo && now > Date.parse(notice.validTo)) return 'expired';
  return 'active';
}

function addNotice(s: Scope, notice: Notice): void {
  const state = noticeState(notice, s.now);
  // Round 4 (6.1.4): a current notice is titled by itself. "In effect" read as if the change it
  // announces had started ("In effect: … RM65 from 1 January 2027"); only upcoming and ended
  // notices carry a label.
  const label = state === 'upcoming' ? s.b.say('noticeUpcoming') : state === 'expired' ? s.b.say('noticeEnded') : undefined;
  const title = s.b.pick(notice.title);
  s.b.statement(
    { title: label ? `${label}: ${title}` : title, text: s.b.pick(notice.body), provenance: notice.provenance, sourceIds: notice.sources, href: hrefFor(s.k, 'notice', notice.id) },
    `notice:${notice.id}`,
  );
}

/** Notices for the airport (and network-wide) that are not over, most serious first. */
function liveNotices(s: Scope, filter: (notice: Notice) => boolean = () => true): Notice[] {
  const rank = { critical: 0, warning: 1, advisory: 2, info: 3 } as const;
  return s.k.notices
    .filter((notice) => !notice.airport || notice.airport === s.airport?.slug)
    .filter((notice) => noticeState(notice, s.now) !== 'expired')
    .filter(filter)
    .sort((a, b) => rank[a.severity] - rank[b.severity]);
}

const GENERIC_WORDS = new Set(tokens('train trains bus buses coach coaches shuttle free between terminal terminals the to and klia express ekspres car park long term building main satellite non stop service'));

/** True when the question names this option by a distinctive word ("Aerotrain"). */
function namedIn(question: string, name: string): boolean {
  const asked = new Set(tokens(question));
  return tokens(name.split('(')[0]).some((word) => !GENERIC_WORDS.has(word) && asked.has(word));
}

/** "KLIA Ekspres (non-stop train to KL Sentral)" is mentioned as "KLIA Ekspres". */
function shortName(name: string): string {
  return name.split('(')[0].trim();
}

const GENERIC_STARTS = new Set(['train', 'trains', 'free', 'bus', 'buses', 'shuttle', 'coupon', 'taxi', 'taxis', 'airport', 'car', 'e-hailing']);

/** "Free shuttle bus …" reads "free shuttle bus …" mid-sentence; names such as "KLIA Ekspres" keep their capitals. */
function midSentence(name: string, lang: Lang): string {
  const first = name.split(' ')[0].toLowerCase();
  return lang === 'en' && GENERIC_STARTS.has(first) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
}

function mentions(text: string, name: string): boolean {
  const needle = normalise(name);
  return needle.length > 2 && ` ${normalise(text)} `.includes(` ${needle} `);
}

function passages(s: Scope, query: Omit<PassageQuery, 'airport'> & { airport?: string }): void {
  for (const { passage } of retrievePassages(s.k, { airport: s.airport?.slug, terminal: s.terminal, ...query })) s.b.passage(passage);
}

function toContact(b: Builder, contact: Contact): AnswerContact {
  return {
    kind: contact.kind,
    label: b.pick(contact.label),
    value: contact.value,
    href: contact.href,
    note: contact.note ? b.pick(contact.note) : undefined,
    sourceIds: contact.sources,
  };
}

function escalate(s: Scope, reason: AnswerEscalation['reason'], airline = false): void {
  if (s.b.escalation) return;
  const contacts = s.airport && s.airport.contacts.length > 0 ? s.airport.contacts : s.k.groupContacts;
  const key: EnginePhrase = reason === 'missing' ? 'escalateMissing' : reason === 'human' ? 'escalateHuman' : 'escalateDisruption';
  s.b.escalation = {
    reason,
    text: s.b.say(key),
    contacts: contacts.map((contact) => toContact(s.b, contact)),
    airline,
    officialUrl: s.k.officialSiteUrl,
  };
}

function needAirport(s: Scope): boolean {
  if (s.airport) return false;
  s.b.text = s.b.say('clarifyAirport');
  s.b.clarify = {
    prompt: s.b.say('clarifyAirport'),
    options: s.k.featured.map((item) => ({ label: item.label, context: { ...s.context, airport: item.airport, terminal: item.terminal, intent: s.u.intent } })),
  };
  return true;
}

/* ---- cards ------------------------------------------------------------------------------- */

function flightCard(s: Scope, flight: Flight): void {
  const airport = getAirport(s.k, flight.airport);
  const terminal = airport?.terminals.find((item) => item.id === flight.terminal);
  const terminalLabel = airport && airport.terminals.length > 1 && terminal ? s.b.pick(terminal.name) : (airport?.shortName ?? flight.airport.toUpperCase());
  const place = flight.direction === 'd' ? flight.destination.city : flight.origin.city;
  s.b.card({
    type: 'flight',
    id: flight.id,
    number: formatFlightNumber(flight),
    airline: flight.airline.name,
    direction: flight.direction,
    place,
    airport: flight.airport,
    terminal: flight.terminal,
    terminalLabel,
    scheduled: flight.scheduled,
    estimated: flight.estimated,
    status: flight.status,
    delayMinutes: flight.delayMinutes,
    gate: flight.gate,
    belt: flight.belt,
    href: `/${flight.airport}/flights/${flight.id}`,
    provenance: 'demo',
  });
  const delayed = flight.estimated !== flight.scheduled;
  s.b.statement(
    {
      text: s.b.say(delayed ? 'flightDemoDelayed' : 'flightDemo', {
        flight: formatFlightNumber(flight),
        route: s.b.say(flight.direction === 'd' ? 'routeTo' : 'routeFrom', { place }),
        status: flightStatusLabel(flight.status, s.lang).toLowerCase(),
        time: formatTime(delayed ? flight.estimated : flight.scheduled),
        terminal: terminalLabel,
      }),
      provenance: 'demo',
      sourceIds: [],
      href: `/${flight.airport}/flights/${flight.id}`,
    },
    `flight:${flight.id}`,
  );
}

function facilityCard(s: Scope, facility: Facility): void {
  const airport = getAirport(s.k, facility.airport);
  const terminal = airport?.terminals.find((item) => item.id === facility.terminal);
  const place = airport && airport.terminals.length > 1 && terminal ? s.b.pick(terminal.name) : (airport?.shortName ?? '');
  const hasMap = airport?.sections.includes('map') && facility.mapPoint;
  s.b.card({
    type: 'facility',
    id: facility.id,
    name: s.b.pick(facility.name),
    category: facility.category,
    categoryLabel: s.b.pick(s.k.labels.categories[facility.category]),
    place,
    zone: facility.zone,
    description: s.b.pick(facility.description),
    location: facility.locationNote ? s.b.pick(facility.locationNote) : undefined,
    hours: formatHours(s.b, facility.hours),
    provenance: facility.provenance,
    sourceIds: facility.sources,
    href: hrefFor(s.k, 'facility', facility.id),
    mapHref: hasMap ? `/${facility.airport}/map?poi=${facility.mapPoint}` : undefined,
  });
}

function facilityStatement(s: Scope, facility: Facility): void {
  s.b.statement(
    { title: s.b.pick(facility.name), text: s.b.pick(facility.description), provenance: facility.provenance, sourceIds: facility.sources, href: hrefFor(s.k, 'facility', facility.id) },
    `facility:${facility.id}`,
  );
}

/**
 * Outlets carry no provenance field, so their tag follows their sources: Official only when an
 * authoritative source backs them, as on every other record (D-01). Verification round: both
 * outlet statements said Official, even for a magazine report.
 */
function outletProvenance(s: Scope, outlet: Outlet): Provenance {
  return s.k.sources.some((source) => outlet.sources.includes(source.id) && isAuthoritativeSource(source)) ? 'official' : 'estimated';
}

function outletCard(s: Scope, outlet: Outlet): void {
  const airport = getAirport(s.k, outlet.airport);
  const terminal = airport?.terminals.find((item) => item.id === outlet.terminal);
  // Review six: a curated outlet merged into its listing record (`mapPoint`) takes the record's
  // published location, side of security and hours where it has none ("PAUL Le Cafe … Location:
  // Not published" while the listing gives lot SAT-M-A17), as on the shops page.
  const listed = outlet.mapPoint ? s.k.places.find((place) => place.airport === outlet.airport && place.id === outlet.mapPoint) : undefined;
  s.b.card({
    type: 'outlet',
    id: outlet.id,
    name: outlet.name,
    category: outlet.cuisine ?? outlet.category,
    place: airport && airport.terminals.length > 1 && terminal ? s.b.pick(terminal.name) : (airport?.shortName ?? ''),
    zone: outlet.zone === 'unknown' && listed?.side ? listed.side : outlet.zone,
    description: outlet.description ? s.b.pick(outlet.description) : undefined,
    location: outlet.locationNote ? s.b.pick(outlet.locationNote) : listed ? s.b.pick(listed.location) : undefined,
    hours: formatHours(s.b, outlet.hours) ?? (listed ? placeHoursText(s, listed) : undefined),
    halal: outlet.halal,
    provenance: outletProvenance(s, outlet),
    sourceIds: outlet.sources,
    href: hrefFor(s.k, 'outlet', outlet.id),
  });
}

function fareText(s: Scope, fare: NonNullable<TransportOption['destinations'][number]['fare']>): string {
  return formatCurrency(fare.amount, s.lang);
}

function transportCard(s: Scope, option: TransportOption, rows: TransportOption['destinations'], highlight?: 'lowest-fare' | 'quickest'): void {
  s.b.card({
    type: 'transport',
    id: option.id,
    name: s.b.pick(option.name),
    mode: option.mode,
    modeLabel: s.b.pick(s.k.labels.modes[option.mode]),
    operator: option.operator,
    rows: rows.map((row) => ({
      name: s.b.pick(row.name),
      fare: row.fare ? fareText(s, row.fare) : undefined,
      duration: row.durationMinutes ? minutesLabel(row.durationMinutes, s.lang) : undefined,
      note: row.note ? s.b.pick(row.note) : undefined,
    })),
    frequency: option.frequency ? s.b.pick(option.frequency) : undefined,
    highlight,
    provenance: option.provenance,
    sourceIds: option.sources,
    href: hrefFor(s.k, 'transport', option.id),
  });
}

/** A car park's rate status: the sentence the parking page and the help FAQ use (round 4, 6.1.3). */
function rateLine(s: Scope, carPark: CarPark): string {
  return s.b.pick(rateStatusText(carPark, (id) => s.k.sources.find((source) => source.id === id)));
}

function carParkCard(s: Scope, carPark: CarPark, estimate?: string): void {
  const officialUrl = carPark.bookingUrl ?? s.k.sources.find((source) => carPark.sources.includes(source.id) && source.url.startsWith('https:'))?.url;
  const airport = getAirport(s.k, carPark.airport);
  const terminal = airport?.terminals.find((item) => item.id === carPark.terminal);
  const facts = rateFacts(carPark);
  s.b.card({
    type: 'car-park',
    id: carPark.id,
    name: s.b.pick(carPark.name),
    place: airport && airport.terminals.length > 1 && terminal ? s.b.pick(terminal.name) : (airport?.shortName ?? ''),
    ratesPublished: facts.verified,
    rateText: rateLine(s, carPark),
    rateMissing: facts.basis === 'none' ? true : undefined,
    estimate,
    officialUrl,
    // The card's fact is the rate: a figure that is not from a tariff is an estimate, as on the
    // parking page's price table, even where the car park itself is on the official site.
    provenance: facts.basis === 'daily-max' || facts.basis === 'reported' ? 'estimated' : carPark.provenance,
    sourceIds: carPark.sources,
    href: hrefFor(s.k, 'parking', carPark.id),
  });
}

/* ---- places from the floor plans (round 13) ---------------------------------------------- */

/** "KLIA Terminal 2", or the airport's name where it has one terminal. */
function placeTerminal(s: Scope, place: PlaceRecord): string {
  const airport = getAirport(s.k, place.airport);
  const terminal = airport?.terminals.find((item) => item.id === place.terminal);
  return airport && airport.terminals.length > 1 && terminal ? s.b.pick(terminal.name) : (airport?.shortName ?? '');
}

function placeHoursText(s: Scope, place: PlaceRecord): string | undefined {
  const hours = place.hours;
  if (!hours) return undefined;
  return hours.kind === 'daily' ? s.b.say('placeHoursDaily', { open: hours.open, close: hours.close }) : formatHours(s.b, hours);
}

/**
 * Where a place is, which side of security, and its published hours, in one or two sentences:
 * "Caring Pharmacy is in KLIA Terminal 2: Level 3, departure level (airside), lot S2-3-A42,
 * after security. 07:00 to 23:00, open now by the published hours."
 */
function placeSentence(s: Scope, place: PlaceRecord): string {
  const vars = { name: s.b.pick(place.name), terminal: placeTerminal(s, place), location: s.b.pick(place.location) };
  const side = place.side === 'airside' ? s.b.say('sideAirside') : place.side === 'landside' ? s.b.say('sideLandside') : undefined;
  const where = !place.drawn ? s.b.say('placeListed', vars) : side ? s.b.say('placeAtSide', { ...vars, side }) : s.b.say('placeAt', vars);
  const hours = placeHoursText(s, place);
  if (!hours) return where;
  if (place.hours?.kind === '24h') return `${where} ${hours}.`;
  const open = openAt(place.hours, s.clock);
  return `${where} ${open === undefined ? s.b.say('placeHoursOnly', { hours }) : s.b.say('placeHours', { hours, open: s.b.say(open ? 'placeOpenNow' : 'placeClosedNow') })}`;
}

function placeCard(s: Scope, place: PlaceRecord, gate?: string): void {
  const tier = gate ? gateTier(place, s.k.places, gate) : undefined;
  s.b.card({
    type: 'place',
    id: `${place.map}:${place.id}`,
    name: s.b.pick(place.name),
    kind: place.kind,
    categoryLabel: place.category ? s.b.pick(place.category) : undefined,
    place: placeTerminal(s, place),
    zone: place.side ?? 'unknown',
    location: s.b.pick(place.location),
    published: place.published,
    hours: placeHoursText(s, place),
    openNow: openAt(place.hours, s.clock),
    nearGate: gate && tier !== undefined && tier < 2 ? s.b.say('placeNearGateLabel', { gate: gate[0].toUpperCase() }) : undefined,
    provenance: place.provenance,
    sourceIds: place.sources,
    mapHref: place.href,
  });
}

/** The places the question narrows to: its airport, side of security and area, when any match. */
function narrowPlaces(s: Scope, places: readonly PlaceRecord[]): PlaceRecord[] {
  let chosen = [...places];
  const prefer = (keep: (place: PlaceRecord) => boolean) => {
    const kept = chosen.filter(keep);
    if (kept.length > 0) chosen = kept;
  };
  if (s.airport) prefer((place) => place.airport === s.airport?.slug);
  // A lot code picks one outlet of a brand ("Starbucks S2-3-L01").
  const asked = ` ${normalise(s.question)} `;
  prefer((place) => (place.lots ?? []).some((lot) => asked.includes(` ${normalise(lot)} `)));
  const side = s.u.slots.side;
  if (side) prefer((place) => place.side === side);
  const area = areaWordsIn(s.question);
  if (area.length > 0) prefer((place) => inArea(place, area));
  return chosen;
}

/**
 * Answer from the floor plans' published places, one terminal per answer (round 13, fifth
 * review): the asked terminal when it has the place, otherwise the best-ranked one, with the
 * other terminal offered as a follow-up. Leads with the location, side of security and hours.
 *
 * `lead`: a kind of place was asked for ("where can I eat"), so with several the lead names them.
 */
function answerFromPlaces(s: Scope, places: readonly PlaceRecord[], lead?: 'dining' | 'facility'): boolean {
  const narrowed = narrowPlaces(s, places);
  if (narrowed.length === 0) return false;
  const gate = s.u.slots.gate;
  const ranked = rankPlaces(narrowed, s.k.places, { gate, now: s.clock });
  const asked = s.terminal;
  const inAsked = asked ? ranked.filter((place) => place.terminal === asked) : [];
  const terminal = inAsked.length > 0 ? asked : ranked[0].terminal;
  const chosen = ranked.filter((place) => place.terminal === terminal && place.airport === ranked[0].airport);
  const first = chosen[0];
  if (!s.airport || s.airport.slug !== first.airport) s.airport = getAirport(s.k, first.airport);
  if (s.airport && s.airport.terminals.length > 1) s.terminal = first.terminal;
  // Polish check: asked for in a terminal that has none published, the answer says so first
  // ("No pharmacy is published for KLIA Terminal 1."), then names the other terminal's place.
  let none: string | undefined;
  if (asked && inAsked.length === 0) {
    const label = terminalName(s, asked) ?? '';
    const category = lead === 'facility' ? s.u.slots.category : undefined;
    if (category) none = s.b.say('facilityNoneInTerminal', { kind: facilityKind(s.lang, category), terminal: label });
    else none = lead === 'dining' ? s.b.say('diningNone', { place: label }) : s.b.say('placeOtherTerminal', { name: s.b.pick(first.name), terminal: label });
    s.b.statement({ text: none, provenance: 'suggestion', sourceIds: [] }, 'place-other-terminal');
  }
  const near = gate ? chosen.filter((place) => (gateTier(place, s.k.places, gate) ?? 2) < 2) : [];
  const names = [...new Set((near.length > 0 ? near : chosen).map((place) => s.b.pick(place.name)))].slice(0, 5);
  const where = placeTerminal(s, first);
  const sentence = placeSentence(s, first);
  s.b.text = sentence;
  if (lead && chosen.length > 1) {
    const named = list(names, s.lang);
    s.b.text = near.length > 0 && gate ? s.b.say('placeKindsNearGate', { gate: gate.toUpperCase(), place: where, names: named }) : s.b.say(lead, { place: where, names: named, outlets: named });
    s.b.statement({ text: s.b.text, provenance: first.provenance, sourceIds: first.sources }, 'place-list');
  }
  s.b.statement({ text: sentence, provenance: first.provenance, sourceIds: first.sources, href: first.href }, `place:${first.map}:${first.id}`);
  if (none) s.b.text = `${none} ${s.b.text}`;
  // "Near my gate" with no gate named: the plans give areas, not positions (as before round 13).
  if (!gate && /\b(gate|gates|pintu|near|nearest|berhampiran|terdekat)\b/.test(normalise(s.question))) s.b.limit(s.b.say('diningNearGate'));
  if (gate) {
    const known = gateTier(first, s.k.places, gate) !== undefined;
    s.b.statement({ text: s.b.say(known ? 'placeNearGateNote' : 'placeNoneNearGate', { gate: gate.toUpperCase() }), provenance: 'estimated', sourceIds: [] }, 'place-near-gate');
  }
  for (const place of chosen.slice(0, 2)) placeCard(s, place, gate);
  if (first.href) s.b.link(s.b.say('actionShowOnPlan'), first.href, 'map');
  // One terminal per answer; the other is a follow-up when the question named none.
  const other = s.u.slots.terminals.length === 0 ? ranked.find((place) => place.terminal !== terminal && place.airport === first.airport) : undefined;
  if (other) {
    const label = placeTerminal(s, other);
    s.b.ask(s.b.say('placeAsk', { terminal: label }), s.question, { ...s.context, airport: other.airport, terminal: other.terminal });
  }
  s.b.direct = true;
  return true;
}

/* -------------------------------------------------------------------------------------------
 * Intent handlers
 * ---------------------------------------------------------------------------------------- */

type Handler = (s: Scope) => void;

const CHECK_IN_WORDS = ['check in', 'counter', 'counters', 'bag drop', 'daftar masuk', 'kaunter'];

const checkIn: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const code = s.flight?.airline.code ?? s.u.slots.airline;
  if (s.flight) flightCard(s, s.flight);
  if (code) {
    const fact = s.k.airlines.find((airline) => airline.airport === airport.slug && airline.code === code);
    const name = fact?.name ?? s.flight?.airline.name ?? code;
    const provenance: Provenance = fact?.basis === 'third-party' ? 'estimated' : 'official';
    if (fact?.terminal && airport.terminals.length > 1) {
      s.b.statement({ text: s.b.say('checkInAirlineTerminal', { airline: name, terminal: terminalName(s, fact.terminal) ?? '' }), provenance, sourceIds: fact.sources }, `airline-terminal:${fact.code}`);
    }
    if (fact?.checkIn) {
      if (s.lang === 'ms' && !fact.checkIn.ms) s.b.fallback = true;
      s.b.text = s.b.say('checkInAirline', { airline: name, airport: airport.shortName });
      s.b.statement({ title: name, text: s.b.pick(fact.checkIn), provenance, sourceIds: fact.sources }, `airline-checkin:${fact.code}`);
    } else {
      s.b.text = s.b.say('checkInAirlineMissing', { airline: name, airport: airport.shortName });
      escalate(s, 'missing', true);
    }
    passages(s, { text: `${s.question} check in`, airline: code, topics: ['check-in'], require: CHECK_IN_WORDS, limit: 2, minScore: 4 });
  } else {
    s.b.frame('checkInGeneral', { airport: placeName(s) });
    passages(s, { text: `${s.question} check in counter`, topics: ['check-in'], require: CHECK_IN_WORDS, limit: 3, minScore: 4 });
    s.b.hint = s.b.say('checkInAskFlight');
  }
  s.b.link(s.b.say('actionDeparturesBoard'), sectionHref(s, 'flights'), 'plane-takeoff');
  if (s.k.guides.includes('check-in')) s.b.link(s.b.say('actionCheckinAndBagDrop'), '/guides/check-in', 'ticket-check');
};

const terminalTransfer: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  if (airport.terminals.length < 2) {
    s.b.text = s.b.say('transferNone', { airport: airport.shortName });
    escalate(s, 'missing');
    return;
  }
  const names = airport.terminals.map((terminal) => normalise(terminal.shortName.en));
  const options = s.k.transport.filter(
    (option) => option.airport === airport.slug && option.mode === 'inter-terminal' && option.destinations.some((row) => names.every((name) => normalise(row.name.en).includes(name))),
  );
  if (options.length === 0) {
    s.b.text = s.b.say('transferNone', { airport: airport.shortName });
    escalate(s, 'missing');
  } else {
    s.b.text = s.b.say('transfer', {
      terminals: list(airport.terminals.map((terminal) => s.b.pick(terminal.shortName)), s.lang),
      airport: airport.shortName,
      // "our sources list the train … and the free shuttle bus …" (A-28 hand-off: articles).
      options: list(options.map((option) => `${s.lang === 'en' ? 'the ' : ''}${midSentence(s.b.pick(option.name), s.lang)}`), s.lang),
    });
  }
  const later = normalise(airport.terminals[airport.terminals.length - 1].shortName.en);
  passages(s, { text: `${s.question} change terminals`, terminal: undefined, topics: ['parking-transport', 'transit', 'terminals'], require: [later], limit: 2, minScore: 4 });
  for (const option of options) {
    transportCard(s, option, option.destinations);
    if (option.description) s.b.statement({ title: s.b.pick(option.name), text: s.b.pick(option.description), provenance: option.provenance, sourceIds: option.sources, href: hrefFor(s.k, 'transport', option.id) }, `transport:${option.id}`);
  }
  for (const notice of liveNotices(s, (notice) => options.some((option) => mentions(`${notice.title.en} ${notice.body.en}`, shortName(option.name.en))))) addNotice(s, notice);
  s.b.link(s.b.say('actionConnectionsAndTransit'), sectionHref({ ...s, terminal: undefined }, 'transit'), 'route');
  s.b.link(s.b.say('actionTransportPlanner'), sectionHref({ ...s, terminal: undefined }, 'transport'), 'train-front');
};

/** Ways of travelling a question names: by name ("KLIA Ekspres") or by mode ("taxi"). */
function namedOptions(s: Scope, options: readonly TransportOption[]): TransportOption[] {
  const text = normalise(s.question);
  const byName = options.filter((option) => mentions(text, shortName(option.name.en)) || (option.name.ms ? mentions(text, shortName(option.name.ms)) : false));
  if (byName.length > 0) return byName;
  const modeWords: Partial<Record<TransportOption['mode'], string[]>> = {
    rail: ['train', 'trains', 'tren', 'kereta api', 'rail'],
    bus: ['bus', 'buses', 'bas', 'coach'],
    taxi: ['taxi', 'taxis', 'teksi', 'cab'],
    'e-hailing': ['grab', 'e hailing', 'ehailing'],
    shuttle: ['shuttle'],
    'car-rental': ['car rental', 'hire car', 'sewa kereta'],
  };
  return options.filter((option) => (modeWords[option.mode] ?? []).some((word) => ` ${text} `.includes(` ${word} `)));
}

const LIFT_WORDS = ['lift', 'lifts', 'lif', 'elevator', 'elevators', 'ramp'];

/** "accessible taxi", "step-free access to KLIA Ekspres": only step-free facts, or "not published, ask" (B-08). */
function accessibleTransport(s: Scope, options: readonly TransportOption[]): void {
  const shown = options.slice(0, ANSWER_LIMITS.cards);
  const names = list(shown.map((option) => midSentence(shortName(s.b.pick(option.name)), s.lang)), s.lang);
  const known = shown.filter((option) => option.accessibility && (option.accessibility.stepFree !== undefined || option.accessibility.note));
  if (known.length > 0) {
    s.b.frame('accessibleTransport', { options: names });
    for (const option of known) {
      const note = option.accessibility?.note ? s.b.pick(option.accessibility.note) : '';
      s.b.statement({ title: s.b.pick(option.name), text: note || s.b.say('accessibleTransport', { options: shortName(s.b.pick(option.name)) }), provenance: option.provenance, sourceIds: option.sources }, `access:${option.id}`);
    }
  } else {
    s.b.text = s.b.say('accessibleNotPublished', { options: names });
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'access-unpublished');
    escalate(s, 'missing');
  }
  passages(s, { text: `${s.question} step free wheelchair assistance`, terminal: undefined, topics: ['accessibility', 'assistance', 'reduced-mobility', 'older-travellers'], limit: 2, minScore: 4 });
  for (const option of shown) transportCard(s, option, option.destinations);
  s.b.direct = true;
}

const transport: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const all = s.k.transport.filter((option) => option.airport === airport.slug && option.mode !== 'inter-terminal');
  if (s.u.slots.accessible && all.length > 0) {
    const named = namedOptions(s, all);
    accessibleTransport(s, named.length > 0 ? named : all);
    // "Is there a lift from arrivals to the train?" (round 4, 6.1.4): the map plans step-free routes.
    if (LIFT_WORDS.some((word) => hasPhrase(normalise(s.question), word))) s.b.link(s.b.say('actionTerminalMap'), sectionHref(s, 'map'), 'map');
    s.b.link(s.b.say('actionCompareAllTransport'), sectionHref({ ...s, terminal: undefined }, 'transport'), 'train-front');
    return;
  }
  if (all.length === 0) {
    s.b.text = s.b.say('transportNone', { airport: airport.shortName });
    escalate(s, 'missing');
    return;
  }
  const wanted = s.u.slots.destination;
  const matches = wanted
    ? all
        .map((option) => ({ option, rows: option.destinations.filter((row) => normalise(row.name.en).includes(wanted) || normalise(row.name.ms ?? '').includes(wanted)) }))
        .filter((match) => match.rows.length > 0)
    : [];

  if (wanted && matches.length > 0) {
    const destination = s.b.pick(matches[0].rows[0].name).split('(')[0].trim();
    const priced = matches.flatMap((match) => match.rows.filter((row) => row.fare).map((row) => ({ ...match, row })));
    const timed = matches.flatMap((match) => match.rows.filter((row) => row.durationMinutes).map((row) => ({ ...match, row })));
    const cheapest = [...priced].sort((a, b) => (a.row.fare?.amount ?? 0) - (b.row.fare?.amount ?? 0))[0];
    const quickest = [...timed].sort((a, b) => (a.row.durationMinutes ?? 0) - (b.row.durationMinutes ?? 0))[0];
    const priority = s.u.slots.priority;
    if (priority === 'time' && quickest) {
      s.b.text = s.b.say('transportFastest', { destination, option: shortName(s.b.pick(quickest.option.name)), duration: minutesLabel(quickest.row.durationMinutes ?? 0, s.lang) });
    } else if (priority === 'price' && cheapest) {
      s.b.text = s.b.say('transportCheapest', { destination, option: shortName(s.b.pick(cheapest.option.name)), fare: cheapest.row.fare ? fareText(s, cheapest.row.fare) : '' });
    } else {
      s.b.text = s.b.say('transportList', { destination, airport: airport.shortName, options: list(matches.map((match) => midSentence(shortName(s.b.pick(match.option.name)), s.lang)), s.lang) });
    }
    const ordered = [...matches].sort((a, b) => {
      const fa = Math.min(...a.rows.map((row) => row.fare?.amount ?? Number.POSITIVE_INFINITY));
      const fb = Math.min(...b.rows.map((row) => row.fare?.amount ?? Number.POSITIVE_INFINITY));
      return priority === 'time'
        ? Math.min(...a.rows.map((row) => row.durationMinutes ?? Infinity)) - Math.min(...b.rows.map((row) => row.durationMinutes ?? Infinity))
        : fa - fb;
    });
    for (const match of ordered) {
      for (const row of match.rows) {
        if (row.fare) {
          s.b.statement(
            { text: s.b.say('destinationFare', { option: shortName(s.b.pick(match.option.name)), destination: s.b.pick(row.name), fare: fareText(s, row.fare) }), provenance: match.option.provenance, sourceIds: match.option.sources, href: hrefFor(s.k, 'transport', match.option.id) },
            `fare:${match.option.id}:${row.name.en}`,
          );
        } else if (row.durationMinutes && priority === 'time') {
          s.b.statement(
            { text: s.b.say('destinationDuration', { option: shortName(s.b.pick(match.option.name)), destination: s.b.pick(row.name), duration: minutesLabel(row.durationMinutes, s.lang) }), provenance: match.option.provenance, sourceIds: match.option.sources },
            `time:${match.option.id}:${row.name.en}`,
          );
        }
      }
      const highlight = cheapest?.option.id === match.option.id && priority === 'price' ? 'lowest-fare' : quickest?.option.id === match.option.id && priority === 'time' ? 'quickest' : undefined;
      transportCard(s, match.option, match.rows, highlight);
    }
    for (const notice of liveNotices(s, (notice) => matches.some((match) => mentions(`${notice.title.en} ${notice.body.en}`, shortName(match.option.name.en))))) addNotice(s, notice);
    const unpriced = matches.filter((match) => match.rows.every((row) => !row.fare));
    if (priority === 'price' && unpriced.length > 0) {
      s.b.statement({ text: s.b.say('transportFareGap', { options: list(unpriced.map((match) => midSentence(s.b.pick(match.option.name), s.lang)), s.lang) }), provenance: 'suggestion', sourceIds: [] });
    }
    if (priority === 'price' && !cheapest) s.b.limit(s.b.say('transportNoFare', { destination }));
    for (const match of ordered.slice(0, 2)) {
      if (match.option.description) s.b.statement({ title: s.b.pick(match.option.name), text: s.b.pick(match.option.description), provenance: match.option.provenance, sourceIds: match.option.sources }, `transport:${match.option.id}`);
    }
  } else {
    if (wanted) s.b.limit(s.b.say('transportNoDestination', { destination: wanted, airport: airport.shortName }));
    s.b.text = s.b.say('transportGeneral', { airport: airport.shortName, options: list(all.map((option) => midSentence(shortName(s.b.pick(option.name)), s.lang)), s.lang) });
    for (const option of all.slice(0, ANSWER_LIMITS.cards)) transportCard(s, option, option.destinations);
    passages(s, { text: `${s.question} transport`, topics: ['parking-transport', 'onward-transport', 'getting-there'], limit: 2, minScore: 4 });
  }
  s.b.link(s.b.say('actionCompareAllTransport'), sectionHref({ ...s, terminal: undefined }, 'transport'), 'train-front');
};

/**
 * Review six: a halal question. Malaysia Airports' listing (the place model) publishes where to
 * eat, not halal status; only some outlet records carry it (PAUL Le Cafe, certified). Lead with
 * those in the asked terminal (or the gate's); where there are none, say that halal status is
 * published only for some outlets and list the terminal's places to eat from the directory, never
 * "no food outlets are published" (the review found that for klia2 in both languages).
 */
function halalDining(s: Scope, plan: readonly PlaceRecord[]): boolean {
  const airport = s.airport as KnowledgeAirport;
  const certified = s.k.outlets
    .filter((outlet) => outlet.airport === airport.slug && outlet.kind === 'dine' && outlet.halal === 'certified')
    .sort((a, b) => a.name.localeCompare(b.name));
  const inScope = s.terminal ? certified.filter((outlet) => outlet.terminal === s.terminal) : certified;
  if (inScope.length > 0) {
    // One terminal per answer: the first certified outlet's, with any other offered as a follow-up.
    const terminal = inScope[0].terminal;
    if (airport.terminals.length > 1) s.terminal = terminal;
    const here = inScope.filter((outlet) => outlet.terminal === terminal);
    s.b.text = s.b.say('halalCertified', { place: placeName(s), outlets: list(here.map((outlet) => outlet.name), s.lang) });
    s.b.statement({ text: s.b.text, provenance: outletProvenance(s, here[0]), sourceIds: here[0].sources }, 'halal-certified');
    for (const outlet of here) outletCard(s, outlet);
    if (s.u.slots.terminals.length === 0) {
      for (const other of airport.terminals.filter((item) => item.id !== terminal && plan.some((place) => place.terminal === item.id))) {
        s.b.ask(s.b.say('placeAsk', { terminal: s.b.pick(other.name) }), s.question, { ...s.context, airport: airport.slug, terminal: other.id });
      }
    }
    s.b.direct = true;
    // The directory's "Halal certified" filter (published certification only).
    const href = sectionHref(s, 'shop-dine');
    s.b.link(s.b.say('actionShopAndDine'), href ? `${href}${href.includes('?') ? '&' : '?'}halal=1` : undefined, 'utensils');
    return true;
  }
  if (plan.length === 0 || !answerFromPlaces(s, plan, 'dining')) return false;
  const note = s.b.say(certified.length > 0 ? 'halalSomeOutlets' : 'halalNotPublished', { place: placeName(s) });
  s.b.text = `${note} ${s.b.text}`;
  s.b.statements.unshift({ text: note, provenance: 'suggestion', sourceIds: [] });
  if (s.b.statements.length > ANSWER_LIMITS.statements) s.b.statements.pop();
  s.b.link(s.b.say('actionShopAndDine'), sectionHref(s, 'shop-dine'), 'utensils');
  return true;
}

const dining: Handler = (s) => {
  if (needAirport(s)) return;
  // Round 13 (fifth review): the floor plans publish where to eat (Malaysia Airports' listing),
  // ranked by the gate's area and open now. Halal status is only in the outlet records.
  const plan = s.k.places.filter((place) => place.airport === s.airport?.slug && place.kind === 'dine');
  if (/\bhalal\b/.test(normalise(s.question)) && halalDining(s, plan)) return;
  if (plan.length > 0 && !/\bhalal\b/.test(normalise(s.question)) && answerFromPlaces(s, plan, 'dining')) {
    s.b.link(s.b.say('actionShopAndDine'), sectionHref(s, 'shop-dine'), 'utensils');
    return;
  }
  const airport = s.airport as KnowledgeAirport;
  const outlets = s.k.outlets.filter((outlet) => outlet.airport === airport.slug && outlet.kind === 'dine' && (!s.terminal || outlet.terminal === s.terminal));
  const zoneRank = { airside: 0, both: 1, unknown: 2, landside: 3 } as const;
  outlets.sort((a, b) => zoneRank[a.zone] - zoneRank[b.zone] || a.name.localeCompare(b.name));
  if (outlets.length > 0) {
    s.b.text = s.b.say('dining', { place: placeName(s), outlets: list(outlets.slice(0, 6).map((outlet) => outlet.name), s.lang) });
    for (const outlet of outlets) outletCard(s, outlet);
  } else {
    s.b.text = s.b.say('diningNone', { place: placeName(s) });
    escalate(s, 'missing');
  }
  const text = normalise(s.question);
  if (/\b(gate|gates|pintu|near|nearest|berhampiran|terdekat)\b/.test(text)) s.b.limit(s.b.say('diningNearGate'));
  const gate = s.u.slots.gate;
  if (gate) passages(s, { text: `gate ${gate}`, gatePrefix: gate[0], topics: ['gate'], limit: 1, minScore: 3 });
  s.b.link(s.b.say('actionShopAndDine'), sectionHref(s, 'shop-dine'), 'utensils');
};

const facility: Handler = (s) => {
  if (needAirport(s)) return;
  const category = s.u.slots.category;
  if (!category) return fallback(s);
  const airport = s.airport as KnowledgeAirport;
  const label = s.b.pick(s.k.labels.categories[category]);
  const all = s.k.facilities.filter((item) => item.airport === airport.slug && item.category === category);
  const inTerminal = s.terminal ? all.filter((item) => item.terminal === s.terminal) : all;
  // Round 13 (fifth review): no facility record here, but the floor plans publish the place
  // (Caring Pharmacy, the money changers, the SIM counters): answer from the plan, never "not published".
  const plan = s.k.places.filter((place) => place.airport === airport.slug && place.kind === category);
  if (inTerminal.length === 0 && plan.length > 0 && answerFromPlaces(s, plan, 'facility')) {
    s.b.link(s.b.say(category === 'lounge' || category === 'hotel' ? 'actionLoungesAndRest' : 'actionAllFacilities'), sectionHref(s, category === 'lounge' || category === 'hotel' ? 'lounges' : 'facilities'), 'layers');
    return;
  }
  const chosen = inTerminal.length > 0 ? inTerminal : all;
  if (chosen.length > 0) {
    // Polish check: none in the asked terminal is said first, and the other terminal is named.
    const elsewhere = s.terminal !== undefined && inTerminal.length === 0;
    const terminals = new Set(chosen.map((item) => item.terminal));
    const where = !elsewhere ? (inTerminal.length > 0 ? placeName(s) : airport.shortName) : ((terminals.size === 1 ? terminalName(s, chosen[0].terminal) : undefined) ?? airport.shortName);
    s.b.text = s.b.say('facility', { category: label, place: where, names: list(chosen.slice(0, 5).map((item) => s.b.pick(item.name)), s.lang) });
    if (elsewhere) {
      const none = s.b.say('facilityNoneInTerminal', { kind: facilityKind(s.lang, category), terminal: terminalName(s, s.terminal) ?? '' });
      s.b.text = `${none} ${s.b.text}`;
      s.b.statement({ text: none, provenance: 'suggestion', sourceIds: [] }, 'place-other-terminal');
    }
    if (s.u.slots.nearest) s.b.limit(s.b.say('facilityNearest'));
    for (const item of chosen) facilityCard(s, item);
    const mapped = chosen.find((item) => item.mapPoint && airport.sections.includes('map'));
    if (mapped) s.b.link(s.b.say('actionShowOnTheTerminal'), `/${airport.slug}/map?poi=${mapped.mapPoint}`, 'map');
  } else {
    // Round 4 (6.1.4): a phrase written for each category, not the label slotted into a frame
    // ("Our sources do not publish accessible toilet for KLIA yet").
    s.b.text = s.b.say('facilityNone', { what: missingFacility(s.lang, category), place: placeName(s) });
    escalate(s, 'missing');
    passages(s, { text: `${s.k.labels.categories[category].en} not verified`, includeGaps: true, require: tokens(s.k.labels.categories[category].en).slice(0, 1), limit: 1, minScore: 1 });
    // Round 13 (fifth review): one terminal per answer: the information counter in the asked terminal only.
    const info = s.k.facilities.find((item) => item.airport === airport.slug && item.category === 'information' && (!s.terminal || !item.terminal || item.terminal === s.terminal));
    if (info) facilityCard(s, info);
    // The accessibility hub lists every access fact we have not published, with who to ask.
    if (category === 'accessible-toilet') s.b.link(s.b.say('actionAccessibilityGaps'), '/about-this-prototype#gaps-kul', 'accessibility');
  }
  passages(s, { text: `${s.question} ${s.k.labels.categories[category].en}`, limit: 2, minScore: 5 });
  const page = category === 'lounge' || category === 'hotel' ? 'lounges' : 'facilities';
  s.b.link(s.b.say(page === 'lounges' ? 'actionLoungesAndRest' : 'actionAllFacilities'), sectionHref(s, page), 'layers');
};

const layover: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const duration = s.u.slots.durationMinutes;
  const long = duration === undefined || duration >= 240;
  const order = long
    ? (['rest', 'hotel', 'lounge', 'calm-room', 'other', 'shower', 'viewing'] as const)
    : (['lounge', 'other', 'calm-room', 'viewing', 'rest', 'hotel', 'shower'] as const);
  const here = s.k.facilities.filter((item) => item.airport === airport.slug && (!s.terminal || item.terminal === s.terminal));
  const picked = order.flatMap((category) => here.filter((item) => item.category === category));
  s.b.text = duration
    ? s.b.say('layover', { duration: minutesLabel(duration, s.lang), airport: placeName(s) })
    : s.b.say('layoverNoDuration', { airport: placeName(s) });
  passages(s, { text: `${s.question} transit layover`, topics: ['transit'], limit: 2, minScore: 4 });
  for (const item of picked.slice(0, ANSWER_LIMITS.cards)) facilityCard(s, item);
  const food = s.k.outlets.filter((outlet) => outlet.airport === airport.slug && outlet.kind === 'dine' && (!s.terminal || outlet.terminal === s.terminal));
  for (const outlet of food.slice(0, 1)) outletCard(s, outlet);
  if (picked.length === 0 && food.length === 0) {
    s.b.text = s.b.say('noAnswerAt', { airport: placeName(s) });
    escalate(s, 'missing');
  } else {
    s.b.statement({ text: s.b.say('layoverReturn'), provenance: 'suggestion', sourceIds: [] });
  }
  if (s.u.slots.leave) s.b.limit(s.b.say('layoverLeave'));
  s.b.link(s.b.say('actionLoungesAndRest'), sectionHref(s, 'lounges'), 'sofa');
  s.b.link(s.b.say('actionConnectionsAndTransit'), sectionHref({ ...s, terminal: undefined }, 'transit'), 'route');
  s.b.link(s.b.say('actionShopAndDine'), sectionHref(s, 'shop-dine'), 'utensils');
};

const parking: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const all = s.k.carParks.filter((item) => item.airport === airport.slug);
  const inTerminal = s.terminal ? all.filter((item) => !item.terminal || item.terminal === s.terminal) : all;
  const parks = inTerminal.length > 0 ? inTerminal : all;
  if (parks.length === 0) {
    s.b.text = s.b.say('parkingNone', { airport: airport.shortName });
    escalate(s, 'missing');
    return;
  }
  // One fact, one answer (round 4, 6.1.3): every car park's rate status comes from its record,
  // in the words of the parking page and the help FAQ. The right car park leads: a captured
  // tariff, then the lowest daily figure in our sources, then the rest (premium parking last).
  const facts = new Map(parks.map((park) => [park.id, rateFacts(park)]));
  const fact = (park: CarPark) => facts.get(park.id) ?? rateFacts(park);
  const ranked = [...parks].sort((a, b) => {
    const [fa, fb] = [fact(a), fact(b)];
    if (fa.verified !== fb.verified) return fa.verified ? -1 : 1;
    return (fa.lowestDaily ?? Infinity) - (fb.lowestDaily ?? Infinity);
  });
  const duration = s.u.slots.durationMinutes;
  const published = ranked.filter((park) => fact(park).verified);
  const lowest = ranked.find((park) => !fact(park).verified && fact(park).lowestDaily !== undefined);
  for (const park of ranked) {
    const result = fact(park).verified && duration ? calculateParking(park, duration) : undefined;
    if (result && !result.unavailable) {
      const total = formatCurrency(result.total, s.lang, { alwaysShowSen: !Number.isInteger(result.total) });
      s.b.statement({ text: s.b.say('parkingEstimate', { total, duration: minutesLabel(duration ?? 0, s.lang), carPark: s.b.pick(park.name) }), provenance: 'estimated', sourceIds: park.sources }, `estimate:${park.id}`);
      carParkCard(s, park, total);
    } else {
      carParkCard(s, park);
    }
  }
  // Round 6: "parking for 3 days" gets the upper bound the parking page shows from the daily
  // maximum (≤ RM 96), not only the daily figure, and says it is not verified.
  const days = duration !== undefined && duration >= 1440 ? Math.ceil(duration / 1440) : 0;
  const bounded = s.b.statements.length === 0 && days > 0 && lowest && fact(lowest).basis === 'daily-max' ? lowest : undefined;
  if (bounded) {
    const total = formatCurrency((fact(bounded).dailyMax ?? 0) * days, s.lang);
    const span = s.lang === 'ms' ? `${days} hari` : `${days} ${days === 1 ? 'day' : 'days'}`;
    s.b.statement({ text: s.b.say('parkingUpperBound', { duration: span, total, carPark: s.b.pick(bounded.name) }), provenance: 'estimated', sourceIds: bounded.sources, href: hrefFor(s.k, 'parking', bounded.id) }, `bound:${bounded.id}`);
  }
  const estimate = s.b.statements[0];
  if (estimate) s.b.text = estimate.text;
  else if (published[0]) s.b.text = s.b.say('parkingRates', { carPark: s.b.pick(published[0].name) });
  else if (lowest) s.b.text = s.b.say('parkingLowest', { place: placeName(s), amount: formatCurrency(fact(lowest).lowestDaily ?? 0, s.lang), carPark: s.b.pick(lowest.name) });
  else s.b.text = s.b.say('parkingUnpublished', { place: placeName(s) });
  if (published.length === 0) escalate(s, 'missing');
  passages(s, { text: `${s.question} car park`, topics: ['parking-transport', 'getting-there'], limit: 2, minScore: 4 });
  s.b.direct = true;
  s.b.link(s.b.say('actionParkingAndCalculator'), sectionHref({ ...s, terminal: undefined }, 'parking'), 'square-parking');
};

const lostProperty: Handler = (s) => {
  const baggage = s.u.slots.baggage;
  s.b.text = s.airport ? s.b.say('lost', { airport: s.airport.shortName }) : s.b.say('lostGeneral');
  passages(s, { text: `${s.question} lost${baggage ? ' baggage bag' : ''}`, terminal: undefined, topics: baggage ? ['lost-property', 'baggage'] : ['lost-property'], limit: 3, minScore: 4 });
  if (s.airport) {
    for (const item of s.k.facilities.filter((entry) => entry.airport === s.airport?.slug && entry.category === 'lost-property')) facilityCard(s, item);
  }
  escalate(s, 'human', baggage);
  if (s.k.helpTopics.includes('lost-property')) s.b.link(s.b.say('actionLostPropertyHelp'), '/help/lost-property', 'package-search');
};

/** Words that ask about hidden disabilities: only these bring the calm room and sensory places. */
const HIDDEN_DISABILITY_WORDS = ['autism', 'autistic', 'adhd', 'hidden', 'sensory', 'butterfly', 'calm', 'quiet', 'anxiety', 'anxious', 'dementia', 'neurodivergent', 'tersembunyi', 'autisme', 'deria', 'tenang'];

const assistance: Handler = (s) => {
  const text = normalise(s.question);
  const hidden = HIDDEN_DISABILITY_WORDS.some((word) => hasPhrase(text, word));
  const code = s.u.slots.airline;
  const airline = code ? (s.k.airlines.find((item) => item.code === code && item.airport === s.airport?.slug) ?? s.k.airlines.find((item) => item.code === code)) : undefined;
  const otherAirlines = airline ? s.k.airlines.filter((item) => item.code !== airline.code).map((item) => normalise(item.name)) : [];
  // Round 4 (6.1.4, B-08): a named airline leads, with its published rule or an honest "not published".
  if (airline) {
    const rule = s.k.assistanceNotice?.[airline.code];
    if (rule) {
      s.b.text = s.b.say('assistanceAirline', { airline: airline.name, hours: rule.hours, late: s.b.pick(rule.late) });
      s.b.statement({ text: s.b.text, provenance: rule.provenance, sourceIds: [...rule.sources] }, `assist:${airline.code}`);
    } else {
      // No rule to cite: the lead says so, and the escalation names who to ask.
      s.b.text = s.b.say('assistanceAirlineMissing', { airline: airline.name });
    }
  } else {
    if (s.airport) s.b.frame('assistance', { airport: s.airport.shortName });
    else s.b.frame('assistanceGeneral');
  }
  const topics = hidden ? ['neurodivergent', 'assistance', 'accessibility'] : ['reduced-mobility', 'assistance', 'accessibility', 'older-travellers'];
  for (const { passage } of retrievePassages(s.k, { text: s.question, airport: s.airport?.slug, topics, limit: 6, minScore: 4 })) {
    const words = ` ${normalise(`${passage.title.en} ${passage.body.en}`)} `;
    // Another airline's rule does not answer a question about this one.
    if (otherAirlines.some((name) => name && words.includes(` ${name} `)) && !(airline && words.includes(` ${normalise(airline.name)} `))) continue;
    if (!hidden && /\b(?:hidden disabilit|butterfly effect|autism|sensory)/.test(words)) continue;
    s.b.passage(passage);
  }
  if (s.airport && hidden) {
    const related = s.k.facilities.filter((item) => item.airport === s.airport?.slug && (item.category === 'assistance' || item.category === 'calm-room'));
    for (const item of related.slice(0, 2)) facilityCard(s, item);
  }
  escalate(s, 'human', true);
  s.b.direct = true;
  s.b.link(s.b.say('actionAssistanceAndAccessibility'), '/accessibility', 'accessibility');
  if (s.k.guides.includes('reduced-mobility') && !hidden) s.b.link(s.b.say('actionReducedMobilityGuide'), '/guides/reduced-mobility', 'person-standing');
};

const flightDelay: Handler = (s) => {
  if (s.flight) {
    flightCard(s, s.flight);
    s.b.text = s.b.say('delayFlight', { flight: formatFlightNumber(s.flight), status: flightStatusLabel(s.flight.status, s.lang).toLowerCase() });
    s.b.link(s.b.say('actionFlightDetails'), `/${s.flight.airport}/flights/${s.flight.id}`, 'plane');
  } else {
    s.b.text = s.b.say('delayGeneral');
    if (s.missingFlight) s.b.limit(flightMissingText(s, s.missingFlight));
    else s.b.hint = s.b.say('flightAsk');
  }
  passages(s, { text: `${s.question} delay delayed airline`, terminal: undefined, topics: ['flights'], limit: 3, minScore: 4 });
  for (const notice of liveNotices(s, (notice) => notice.severity === 'warning' || notice.severity === 'critical').slice(0, 1)) addNotice(s, notice);
  escalate(s, 'disruption', true);
  if (s.k.helpTopics.includes('flights')) s.b.link(s.b.say('actionFlightsAndDisruptionHelp'), '/help/flights', 'circle-help');
  s.b.link(s.b.say('actionMyJourney'), '/journey', 'bookmark');
};

const flightStatus: Handler = (s) => {
  if (s.flight) {
    flightCard(s, s.flight);
    s.b.text = s.b.say('statusText', { flight: formatFlightNumber(s.flight), status: flightStatusLabel(s.flight.status, s.lang).toLowerCase() });
    s.b.link(s.b.say('actionFlightDetails'), `/${s.flight.airport}/flights/${s.flight.id}`, 'plane');
  } else {
    s.b.text = s.missingFlight ? flightMissingText(s, s.missingFlight) : s.b.say('flightAsk');
    escalate(s, 'missing', true);
  }
  passages(s, { text: `${s.question} real status flight`, terminal: undefined, topics: ['flights'], limit: 1, minScore: 4 });
  s.b.link(s.b.say('actionDeparturesBoard'), sectionHref(s, 'flights'), 'plane-takeoff');
};

const gate: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const gateSlot = s.u.slots.gate;
  s.b.frame('gate', { airport: placeName(s) });
  // Round 13 (fifth review): "Gate C12" leads with where the gate is, then how to get there.
  const gateArea = gateSlot
    ? s.k.places.find((place) => place.airport === airport.slug && place.kind === 'gate' && place.area && place.gates?.includes(gateSlot[0]) && (!s.terminal || place.terminal === s.terminal))
    : undefined;
  if (gateSlot && gateArea?.area) {
    const area = s.b.pick(gateArea.area).split(':')[0].trim();
    s.b.statement({ text: s.b.say('gateWhere', { gate: gateSlot, area, terminal: placeTerminal(s, gateArea) }), provenance: gateArea.provenance, sourceIds: gateArea.sources, href: gateArea.href }, `gate-where:${gateArea.id}`);
  }
  const named = s.k.transport.filter((option) => option.airport === airport.slug && (namedIn(s.question, option.name.en) || (option.mode === 'inter-terminal' && option.destinations.some((row) => gateSlot && mentions(row.name.en, `${gateSlot[0]} gates`)))));
  for (const option of named) {
    transportCard(s, option, option.destinations);
    if (option.description) s.b.statement({ title: s.b.pick(option.name), text: s.b.pick(option.description), provenance: option.provenance, sourceIds: option.sources }, `transport:${option.id}`);
    for (const notice of liveNotices(s, (notice) => mentions(`${notice.title.en} ${notice.body.en}`, shortName(option.name.en)))) addNotice(s, notice);
  }
  if (/\b(running|operating|working|open|beroperasi|berjalan)\b/.test(normalise(s.question))) s.b.limit(s.b.say('liveStatus'));
  passages(s, { text: `${s.question} gate`, gatePrefix: gateSlot?.[0], topics: ['gate', 'terminals'], limit: 3, minScore: 4 });
  s.b.link(s.b.say('actionTerminalMap'), sectionHref(s, 'map'), 'map');
};

const notices: Handler = (s) => {
  const items = liveNotices(s);
  const name = s.airport?.shortName;
  if (items.length === 0) {
    s.b.text = name ? s.b.say('noticesNone', { airport: name }) : s.b.say('noAnswer');
  } else {
    s.b.text = name ? s.b.say('notices', { airport: name }) : s.b.say('topic');
    for (const notice of items) addNotice(s, notice);
  }
  s.b.link(s.b.say('actionAllNotices'), '/notices', 'megaphone');
};

const contact: Handler = (s) => {
  if (s.airport) s.b.text = s.b.say('contact', { who: s.airport.name });
  else s.b.frame('topic');
  passages(s, { text: `${s.question} contact`, terminal: undefined, topics: ['contact', 'feedback'], limit: 2, minScore: 3 });
  escalate(s, 'human');
  if (s.k.helpTopics.includes('contact')) s.b.link(s.b.say('actionContactHelp'), '/help/contact', 'phone');
};

const greeting: Handler = (s) => {
  s.b.text = s.b.say('greeting');
};

const vocabularyCache = new WeakMap<ConciergeKnowledge, Set<string>>();

/** Every word the knowledge uses: a question word outside it is a topic we cannot answer. */
function vocabulary(k: ConciergeKnowledge): Set<string> {
  let words = vocabularyCache.get(k);
  if (!words) {
    words = new Set<string>();
    const add = (text: string | undefined) => {
      for (const token of tokens(text ?? '')) words?.add(token);
    };
    for (const passage of k.passages) for (const text of [passage.title.en, passage.title.ms, passage.body.en, passage.body.ms]) add(text);
    for (const doc of k.searchDocs) add(`${doc.title} ${doc.summary} ${doc.keywords.join(' ')}`);
    vocabularyCache.set(k, words);
  }
  return words;
}

/** The first sentence of a passage, or two when the first is a bare "Yes." or "No.". */
function leadSentence(text: string): string {
  // Split where a full stop is followed by a space, so "myairportfasttrack.com." stays whole (round 6).
  const sentences = text.split(/(?<=[.!?])\s+/).map((item) => item.trim()).filter(Boolean);
  if (sentences.length === 0) return text.trim();
  return (sentences[0].length < 40 && sentences[1] ? `${sentences[0]} ${sentences[1]}` : sentences[0]).trim();
}

/**
 * Structured retrieval found nothing to say: passages, then the site search engine, keeping only
 * items that cover the question (round 4, 6.1.4: "weather" no longer brings rail fares, nor
 * "durian in hand luggage" the power-bank rule). When nothing covers it, the answer says plainly
 * that it cannot answer and names the official contact from the content.
 *
 * `supplement`: called after a handler whose answer was not grounded; its lead stays.
 */
function fallback(s: Scope, supplement = false): void {
  const wanted = [...new Set(tokens(s.question))];
  const known = vocabulary(s.k);
  // A word our content never uses is what the question is about: nothing we have answers it.
  const outside = wanted.filter((word) => word.length >= 4 && !known.has(word));
  const covers = (text: string) => {
    const have = new Set(tokens(text));
    return wanted.length > 0 && wanted.filter((word) => have.has(word)).length / wanted.length >= 0.6;
  };
  if (outside.length === 0) {
    for (const { passage } of retrievePassages(s.k, { text: s.question, airport: s.airport?.slug, limit: 3, minScore: 4 })) {
      if (covers([passage.title.en, passage.title.ms, passage.body.en, passage.body.ms].join(' '))) s.b.passage(passage);
    }
    for (const hit of searchKnowledge(s.k, s.question, { airport: s.airport?.slug, limit: 4 })) {
      if (!covers(`${hit.title} ${hit.summary} ${Array.isArray(hit.keywords) ? hit.keywords.join(' ') : String(hit.keywords ?? '')}`)) continue;
      const [type, id] = [hit.type, hit.id.slice(hit.id.indexOf(':') + 1)];
      if (type === 'faq') {
        const passage = s.k.passages.find((item) => item.id === `faq:${id}`);
        if (passage) s.b.passage(passage);
      } else if (type === 'facility') {
        const item = s.k.facilities.find((entry) => entry.id === id);
        if (item) facilityStatement(s, item);
      } else if (type === 'transport') {
        const option = s.k.transport.find((entry) => entry.id === id);
        if (option?.description) s.b.statement({ title: s.b.pick(option.name), text: s.b.pick(option.description), provenance: option.provenance, sourceIds: option.sources, href: hit.href }, `transport:${option.id}`);
      } else if (type === 'notice') {
        const notice = s.k.notices.find((entry) => entry.id === id);
        if (notice) addNotice(s, notice);
      } else if (type === 'parking') {
        const park = s.k.carParks.find((entry) => entry.id === id);
        if (park) carParkCard(s, park);
      } else {
        s.b.link(hit.title, hit.href, type === 'guide' ? 'file-text' : 'arrow-right');
      }
    }
  }
  if (supplement) {
    if (s.b.statements.length === 0 && !s.b.grounded) escalate(s, 'missing');
    return;
  }
  const first = s.b.statements[0];
  if (first) {
    s.b.text = leadSentence(first.text);
    return;
  }
  // Round 4 (6.1.4, B-08): say plainly that this cannot be answered, and who can answer it.
  const contacts = s.airport && s.airport.contacts.length > 0 ? s.airport.contacts : s.k.groupContacts;
  const contact = contacts[0];
  s.b.text = contact ? s.b.say('cannotAnswer', { contact: `${s.b.pick(contact.label)}, ${contact.value}` }) : s.b.say('cannotAnswerOfficial');
  escalate(s, 'missing');
  s.b.link(s.b.say('actionSearchTheSite'), `/search?q=${encodeURIComponent(s.question.slice(0, 80))}`, 'search');
}

/* ---- direct answers (B-08) ------------------------------------------------------------------ */

const fare: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const options = namedOptions(s, s.k.transport.filter((option) => option.airport === airport.slug));
  if (options.length === 0) return transport(s);
  if (s.u.slots.accessible) return accessibleTransport(s, options);
  const wanted = s.u.slots.destination;
  const priced = options
    .flatMap((option) => option.destinations.filter((row) => row.fare && (!wanted || normalise(row.name.en).includes(wanted))).map((row) => ({ option, row })))
    .sort((a, b) => (a.row.fare?.amount ?? 0) - (b.row.fare?.amount ?? 0));
  if (priced.length > 0) {
    const first = priced[0];
    // The direct answer first, with its source; the dated fare change follows from the notices.
    s.b.text = s.b.say('fareLead', { option: shortName(s.b.pick(first.option.name)), destination: s.b.pick(first.row.name), fare: first.row.fare ? fareText(s, first.row.fare) : '' });
    for (const { option, row } of priced) {
      s.b.statement(
        { text: s.b.say('destinationFare', { option: shortName(s.b.pick(option.name)), destination: s.b.pick(row.name), fare: row.fare ? fareText(s, row.fare) : '' }), provenance: option.provenance, sourceIds: option.sources, href: hrefFor(s.k, 'transport', option.id) },
        `fare:${option.id}:${row.name.en}`,
      );
    }
  } else {
    // No fare in our sources: say so first, then what the records do say about each stop (often a
    // dated or indicative fare with its source), never a fare we do not have.
    s.b.text = s.b.say('fareNone', { option: list(options.map((option) => shortName(s.b.pick(option.name))), s.lang) });
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'fare-none');
    const noted = options.flatMap((option) =>
      option.destinations.filter((row) => row.note && (!wanted || normalise(row.name.en).includes(wanted))).map((row) => ({ option, row })),
    );
    for (const { option, row } of noted.slice(0, 3)) {
      s.b.statement(
        { title: `${shortName(s.b.pick(option.name))} · ${s.b.pick(row.name)}`, text: row.note ? s.b.pick(row.note) : '', provenance: option.provenance, sourceIds: option.sources, href: hrefFor(s.k, 'transport', option.id) },
        `fare-note:${option.id}:${row.name.en}`,
      );
    }
    escalate(s, 'missing');
  }
  for (const option of options.slice(0, 2)) {
    transportCard(s, option, option.destinations);
    // A dated fare change always follows the fare, even though it repeats some of its words.
    for (const notice of liveNotices(s, (notice) => mentions(`${notice.title.en} ${notice.body.en}`, shortName(option.name.en)))) {
      // Round 4 (6.1.4): no "In effect" label on a notice about a fare that changes later.
      const title = noticeState(notice, s.now) === 'upcoming' ? `${s.b.say('noticeUpcoming')}: ${s.b.pick(notice.title)}` : s.b.pick(notice.title);
      if (s.b.statements.length < ANSWER_LIMITS.statements && s.b.once(`s:notice:${notice.id}`)) {
        s.b.statements.push({ title, text: s.b.pick(notice.body), provenance: notice.provenance, sourceIds: notice.sources, href: hrefFor(s.k, 'notice', notice.id) });
      }
    }
  }
  s.b.direct = true;
  s.b.link(s.b.say('actionCompareAllTransport'), sectionHref({ ...s, terminal: undefined }, 'transport'), 'train-front');
};

const airlineTerminal: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const code = s.flight?.airline.code ?? s.u.slots.airline;
  const fact = code ? s.k.airlines.find((airline) => airline.airport === airport.slug && airline.code === code) : undefined;
  const name = fact?.name ?? s.flight?.airline.name ?? s.u.slots.airlineName;
  if (s.flight) flightCard(s, s.flight);
  if (airport.terminals.length < 2) {
    s.b.text = s.b.say('airlineTerminalSingle', { airport: airport.shortName });
    s.b.statement({ text: s.b.text, provenance: 'official', sourceIds: airport.sources }, 'single-terminal');
  } else if (!name) {
    s.b.text = s.b.say('airlineTerminalAsk');
    passages(s, { text: 'one airport two terminals airlines', terminal: undefined, topics: ['terminal'], limit: 1, minScore: 2 });
    escalate(s, 'missing', true);
  } else if (fact?.terminal) {
    const provenance: Provenance = fact.basis === 'third-party' ? 'estimated' : 'official';
    s.b.text = s.b.say('airlineTerminal', { airline: name, terminal: terminalName(s, fact.terminal) ?? '', airport: airport.shortName });
    s.b.statement({ title: name, text: s.b.text, provenance, sourceIds: fact.sources }, `airline-terminal:${fact.code}`);
    if (provenance === 'estimated') s.b.statement({ text: s.b.say('airlineTerminalConfirm'), provenance: 'suggestion', sourceIds: [] }, 'confirm-booking');
    if (fact.checkIn) {
      if (s.lang === 'ms' && !fact.checkIn.ms) s.b.fallback = true;
      s.b.statement({ title: s.b.say('checkInAirline', { airline: name, airport: airport.shortName }), text: s.b.pick(fact.checkIn), provenance, sourceIds: fact.sources }, `airline-checkin:${fact.code}`);
    }
  } else {
    s.b.text = s.b.say('airlineTerminalMissing', { airline: name, airport: airport.shortName });
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'airline-terminal-missing');
    passages(s, { text: 'one airport two terminals airlines full service', terminal: undefined, topics: ['terminal'], limit: 1, minScore: 2 });
    escalate(s, 'missing', true);
  }
  s.b.direct = true;
  s.b.link(s.b.say('actionDeparturesBoard'), sectionHref({ ...s, terminal: undefined }, 'flights'), 'plane-takeoff');
};

const lounge: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const flight = s.flight && s.flight.airport === airport.slug && s.flight.direction === 'd' ? s.flight : null;
  const gateSlot = s.u.slots.gate ?? flight?.gate;
  const terminal = s.terminal ?? flight?.terminal;
  const international = flight ? isInternationalFlight(flight) : undefined;
  const all = s.k.facilities.filter((item) => item.airport === airport.slug && item.category === 'lounge' && (!terminal || item.terminal === terminal));
  const near = (item: Facility): boolean => Boolean(gateSlot && gatePrefixesOf(item.locationNote?.en).includes(gateSlot[0].toUpperCase()));
  const domestic = (item: Facility): boolean => /domestic/i.test(`${item.name.en} ${item.locationNote?.en ?? ''}`);
  // A first-class lounge only leads when the question asks for first class.
  const firstClass = /\bfirst class\b|\bkelas pertama\b/.test(normalise(s.question));
  const first = (item: Facility): boolean => /\bfirst\b/i.test(item.name.en);
  const ranked = [...all].sort((a, b) => {
    const score = (item: Facility) =>
      (near(item) ? 0 : 4) + (international && domestic(item) ? 4 : 0) + (item.zone === 'airside' ? 0 : 2) + (first(item) && !firstClass ? 1 : 0);
    return score(a) - score(b) || s.b.pick(a.name).localeCompare(s.b.pick(b.name));
  });
  const best = ranked[0];
  if (gateSlot && best && near(best)) {
    s.b.text = s.b.say('loungeNearGate', { gate: gateSlot, lounge: s.b.pick(best.name), location: best.locationNote ? s.b.pick(best.locationNote) : '' }).trim();
    s.b.statement({ title: s.b.pick(best.name), text: best.locationNote ? s.b.pick(best.locationNote) : s.b.pick(best.description), provenance: best.provenance, sourceIds: best.sources, href: hrefFor(s.k, 'facility', best.id) }, `facility:${best.id}`);
  } else if (ranked.length > 0) {
    if (gateSlot) s.b.limit(s.b.say('loungeNoneNear', { gate: gateSlot }));
    const label = s.b.pick(s.k.labels.categories.lounge);
    s.b.text = s.b.say('facility', { category: label, place: placeName({ ...s, terminal }), names: list(ranked.slice(0, 5).map((item) => s.b.pick(item.name)), s.lang) });
    facilityStatement(s, ranked[0]);
  } else {
    // Round 10: the template takes `what` (it printed "{what}" here before).
    s.b.text = s.b.say('facilityNone', { what: missingFacility(s.lang, 'lounge'), place: placeName(s) });
    escalate(s, 'missing');
  }
  for (const item of ranked) facilityCard(s, item);
  if (flight) flightCard(s, flight);
  s.b.limit(s.b.say('loungeAccess'));
  s.b.direct = true;
  s.b.link(s.b.say('actionLoungesAndRest'), sectionHref(s, 'lounges'), 'layers');
};

const fastTrack: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const pattern = /fast[\s-]?track|laluan pantas/i;
  const records = s.k.facilities.filter((item) => item.airport === airport.slug && pattern.test(`${item.id} ${item.name.en} ${item.name.ms ?? ''}`));
  const found = s.k.passages.filter((item) => (item.airports.length === 0 || item.airports.includes(airport.slug)) && pattern.test(`${item.title.en} ${item.body.en}`));
  if (records.length > 0 || found.length > 0) {
    s.b.frame('fastTrack', { airport: airport.shortName });
    for (const item of records) {
      facilityStatement(s, item);
      facilityCard(s, item);
    }
    for (const item of found.slice(0, 2)) s.b.passage(item);
    // Round 6: "Fast Track at KLIA: an optional service you book on a separate website, …".
    const first = s.b.statements[0];
    if (first) {
      s.b.text = s.b.say('fastTrackLead', { airport: airport.shortName, detail: lowerFirstWord(leadSentence(first.text), s.lang) });
      s.b.framed = false;
    }
  } else {
    // Honest, and never a loosely related programme instead (exec-commerce-17).
    s.b.text = s.b.say('fastTrackMissing', { airport: airport.shortName });
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'fast-track-missing');
    escalate(s, 'missing');
  }
  s.b.direct = true;
  s.b.link(s.b.say('actionFastTrackSearch'), `/search?q=${encodeURIComponent('fast track')}`, 'search');
};

const dutyFree: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const words = tokens(s.question).filter((word) => word.length > 3 && !['duty', 'free', 'where', 'shop', 'shops', 'kedai', 'bebas', 'cukai'].includes(word));
  const outlets = s.k.outlets
    .filter((outlet) => outlet.airport === airport.slug && /duty.?free/i.test(`${outlet.category} ${outlet.name}`) && (!s.terminal || outlet.terminal === s.terminal))
    .sort((a, b) => {
      const hits = (outlet: Outlet) => words.filter((word) => normalise(`${outlet.name} ${outlet.description?.en ?? ''}`).includes(word)).length;
      return hits(b) - hits(a) || a.name.localeCompare(b.name);
    });
  if (outlets.length > 0) {
    s.b.text = s.b.say('dutyFree', { place: placeName(s), names: list(outlets.slice(0, 4).map((outlet) => outlet.name), s.lang) });
    const first = outlets[0];
    const where = first.locationNote ? s.b.pick(first.locationNote) : first.description ? s.b.pick(first.description) : '';
    if (where) s.b.statement({ title: first.name, text: where, provenance: outletProvenance(s, first), sourceIds: first.sources, href: hrefFor(s.k, 'outlet', first.id) }, `outlet:${first.id}`);
    for (const outlet of outlets) outletCard(s, outlet);
  } else {
    s.b.text = s.b.say('dutyFreeNone', { place: placeName(s) });
    escalate(s, 'missing');
  }
  s.b.direct = true;
  s.b.link(s.b.say('actionShopAndDine'), sectionHref(s, 'shop-dine'), 'shopping-bag');
};

const serviceStatus: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const text = normalise(s.question);
  const id = /\baerotrain\b/.test(text)
    ? 'aerotrain'
    : /\bshuttle\b|\bulang alik\b/.test(text)
      ? 'inter-terminal-shuttle'
      : /\b(?:train|tren|kereta api|transit|ekspres|erl)\b/.test(text)
        ? 'inter-terminal-train'
        : undefined;
  const service = OPS_SERVICES.find((item) => item.id === id && item.airports.includes(airport.slug));
  if (!service) {
    s.b.text = s.b.say('serviceStatusUnknown');
    for (const notice of liveNotices(s).slice(0, 2)) addNotice(s, notice);
    if (s.b.statements.length === 0) escalate(s, 'missing');
  } else {
    const label = s.b.pick(service.name);
    // "the train between …", but "the Aerotrain …".
    const name = s.lang === 'en' && /^(Train|Shuttle)\b/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label;
    const relevant = liveNotices(s, (notice) => service.pattern.test(notice.id) || service.pattern.test(notice.title.en));
    const active = relevant.find((notice) => noticeState(notice, s.now) === 'active');
    const planned = relevant.find((notice) => noticeState(notice, s.now) === 'upcoming');
    if (active) {
      s.b.text = s.b.say('serviceStatusNotice', { service: name, title: s.b.pick(active.title) });
      addNotice(s, active);
    } else if (planned) {
      s.b.text = s.b.say('serviceStatusPlanned', { service: name, title: s.b.pick(planned.title) });
      addNotice(s, planned);
    } else {
      // The status is the answer, so it leads; the notices page is where it would change.
      s.b.text = s.b.say('serviceStatusClear', { service: name });
      s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [], href: '/notices' }, 'service-clear');
    }
    // What the service is, from its published record (grounds the answer either way). The
    // inter-terminal record first: "shuttle" also names the car-park shuttle.
    const records = s.k.transport.filter((option) => option.airport === airport.slug && (service.pattern.test(option.id) || service.pattern.test(option.name.en)));
    const record = records.find((option) => option.mode === 'inter-terminal') ?? records[0];
    // Pushed directly: it shares words with the status line but states different facts.
    if (record?.description && s.b.statements.length < ANSWER_LIMITS.statements && s.b.once(`s:transport:${record.id}`)) {
      s.b.statements.push({ title: s.b.pick(record.name), text: s.b.pick(record.description), provenance: record.provenance, sourceIds: record.sources, href: hrefFor(s.k, 'transport', record.id) });
    }
    s.b.limit(s.b.say('serviceStatusLive'));
  }
  s.b.direct = true;
  s.b.link(s.b.say('actionAllNotices'), '/notices', 'megaphone');
};

/** Leaving Malaysia, Malaysian citizens and older travellers (round 6; inclusion review weakness 4). */
const DEPARTING_WORDS = ['leave', 'leaving', 'depart', 'departing', 'departure', 'departures', 'outbound', 'exit', 'exiting', 'going abroad', 'travel abroad', 'travelling abroad', 'traveling abroad', 'fly out', 'flying out', 'berlepas', 'keluar negara', 'ke luar negara', 'meninggalkan malaysia', 'luar negara'];
const CITIZEN_WORDS = ['malaysian', 'malaysians', 'citizen', 'citizens', 'mykad', 'warga malaysia', 'warganegara', 'rakyat malaysia', 'pasport malaysia'];
const OLDER_WORDS = ['elderly', 'older', 'senior', 'seniors', 'warga emas', 'tua', 'pesara'];
/** Arrival questions keep the visitor autogate and arrival card (MDAC) content. */
const ARRIVING_WORDS = ['arrive', 'arriving', 'arrival', 'arrivals', 'tiba', 'ketibaan', 'mdac', 'arrival card', 'visitor', 'visitors', 'tourist', 'tourists', 'pelawat', 'pelancong', 'enter malaysia', 'entering malaysia', 'masuk malaysia', 'masuk ke malaysia'];

/**
 * Departure, citizen and older-traveller autogate questions get the departing-citizen card first,
 * in both languages, and never the visitor and arrival-card content, which answers another
 * question (round 6; "Bolehkah ibu saya yang warga emas guna autogate semasa berlepas?").
 */
function departingImmigration(s: Scope): boolean {
  const text = normalise(s.question);
  const has = (words: readonly string[]) => words.some((word) => hasPhrase(text, word));
  if (has(ARRIVING_WORDS) || !(has(DEPARTING_WORDS) || has(CITIZEN_WORDS) || has(OLDER_WORDS))) return false;
  const notes = s.k.passages.filter((item) => /departing-immigration/.test(item.id));
  const note = s.airport ? notes.find((item) => item.airports.includes(s.airport?.slug ?? '') || item.airports.length === 0) : notes[0];
  if (note) {
    s.b.passage(note);
    s.b.text = leadSentence(s.b.pick(note.body));
  } else {
    s.b.text = s.b.say('immigrationDepartingMissing');
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'departing-missing');
    escalate(s, 'missing');
  }
  if (has(OLDER_WORDS) || s.u.slots.accessible) {
    passages(s, { text: `${s.question} older travellers assistance wheelchair`, terminal: undefined, topics: ['older-travellers', 'assistance', 'reduced-mobility'], limit: 1, minScore: 3 });
  }
  s.b.direct = true;
  if (s.k.guides.includes('immigration-customs')) s.b.link(s.b.say('actionImmigrationGuide'), '/guides/immigration-customs', 'file-text');
  return true;
}

const immigration: Handler = (s) => {
  if (departingImmigration(s)) return;
  const where = s.airport ? placeName(s) : '';
  s.b.frame('immigration', { airport: s.airport ? where : (s.k.featured[0]?.label ?? '') });
  passages(s, { text: `${s.question} autogate autogates immigration passport`, terminal: undefined, require: ['autogate', 'autogates', 'immigration', 'imigresen', 'passport', 'pasport'], limit: 3, minScore: 3 });
  if (s.u.slots.accessible) passages(s, { text: `${s.question} older travellers assistance`, terminal: undefined, topics: ['older-travellers', 'assistance', 'accessibility', 'reduced-mobility'], limit: 1, minScore: 3 });
  if (s.b.statements.length === 0) {
    s.b.text = s.b.say('immigrationMissing');
    escalate(s, 'missing');
  }
  s.b.direct = true;
  if (s.k.guides.includes('immigration-customs')) s.b.link(s.b.say('actionImmigrationGuide'), '/guides/immigration-customs', 'file-text');
};

const arrivalTime: Handler = (s) => {
  // The published guidance first, then the flight lookup (first-time-access-09).
  s.b.text = s.b.say('arrivalTime');
  // The published guide step that gives both the international and the domestic figure leads.
  const both = s.k.passages.find((item) => /international/i.test(item.body.en) && /domestic/i.test(item.body.en) && /\b3 hours\b/.test(item.body.en) && /\b2 hours\b/.test(item.body.en));
  if (both) s.b.passage(both);
  passages(s, { text: 'aim to be at the airport at least 3 hours before an international flight 2 hours domestic airline deadlines', terminal: undefined, require: ['hours', 'jam'], limit: 1, minScore: 3 });
  if (s.b.statements.length === 0) s.b.statement({ text: s.b.text, provenance: 'estimated', sourceIds: [] }, 'arrival-guide');
  if (s.u.slots.accessible) s.b.statement({ text: s.b.say('arrivalTimeHelp'), provenance: 'suggestion', sourceIds: [] }, 'arrival-help');
  if (s.flight) flightCard(s, s.flight);
  else s.b.hint = s.b.say('arrivalTimeAsk');
  s.b.direct = true;
  s.b.link(s.b.say('actionDeparturesBoard'), s.airport ? sectionHref({ ...s, terminal: undefined }, 'flights') : undefined, 'plane-takeoff');
  if (s.u.slots.accessible) s.b.link(s.b.say('actionAssistanceAndAccessibility'), '/accessibility', 'accessibility');
};

/* ---- round 6: what it cannot do, "now" queues, business, outside its scope ------------------- */

const TAXI_WORDS = ['taxi', 'taxis', 'teksi', 'cab', 'cabs'];
const RIDE_WORDS = ['grab', 'e hailing', 'ehailing', 'ride hailing', 'ride', 'rides'];
const PARK_WORDS = ['park', 'parking', 'car park', 'carpark', 'parkir', 'letak kereta'];
const FLIGHT_BOOK_WORDS = ['flight', 'flights', 'plane ticket', 'air ticket', 'seat', 'seats', 'penerbangan', 'tiket penerbangan', 'tiket kapal terbang'];

/**
 * "Can you book me a taxi?": it cannot book, order or pay, says so first, then gives the official
 * way to do it from the content (the coupon counter, the app's pick-up area, the parking page),
 * and never implies a booking was made (round 6; design and business lenses).
 */
const cannotDo: Handler = (s) => {
  const text = normalise(s.question);
  const has = (words: readonly string[]) => words.some((word) => hasPhrase(text, word));
  const taxi = has(TAXI_WORDS);
  if (taxi || has(RIDE_WORDS)) {
    const key: EnginePhrase = taxi ? 'cannotBookTaxi' : 'cannotBookRide';
    if (needAirport(s)) {
      s.b.text = `${s.b.say(key, { detail: '' }).trim()} ${s.b.say('clarifyAirport')}`;
      return;
    }
    const airport = s.airport as KnowledgeAirport;
    const options = s.k.transport.filter((option) => option.airport === airport.slug && option.mode === (taxi ? 'taxi' : 'e-hailing'));
    if (options.length === 0) {
      s.b.text = s.b.say('cannotBookTransportNone', { airport: airport.shortName });
      escalate(s, 'missing');
    } else {
      const first = options[0];
      s.b.text = s.b.say(key, { detail: first.description ? leadSentence(s.b.pick(first.description)) : '' }).trim();
      for (const option of options) {
        transportCard(s, option, option.destinations);
        if (option.description) s.b.statement({ title: s.b.pick(option.name), text: s.b.pick(option.description), provenance: option.provenance, sourceIds: option.sources, href: hrefFor(s.k, 'transport', option.id) }, `transport:${option.id}`);
      }
    }
    s.b.direct = true;
    s.b.link(s.b.say('actionCompareAllTransport'), sectionHref({ ...s, terminal: undefined }, 'transport'), 'train-front');
    return;
  }
  if (has(PARK_WORDS)) {
    parking(s);
    if (!s.b.clarify) s.b.text = s.b.say('cannotBookParking');
    return;
  }
  s.b.text = s.b.say(has(FLIGHT_BOOK_WORDS) ? 'cannotBookFlight' : 'cannotBookGeneral');
  s.b.direct = true;
};

const QUEUE_CHECKPOINTS: readonly [WaitCheckpoint, EnginePhrase, readonly string[]][] = [
  ['check-in', 'queueCheckIn', ['check in', 'checkin', 'daftar masuk', 'bag drop']],
  ['security', 'queueSecurity', ['security', 'screening', 'keselamatan', 'pemeriksaan']],
  ['customs', 'queueCustoms', ['customs', 'kastam']],
  ['taxi-queue', 'queueTaxi', ['taxi', 'taxis', 'teksi']],
  ['immigration-departure', 'queueImmigrationDeparture', ['immigration', 'imigresen', 'passport control', 'kawalan pasport', 'autogate', 'autogates']],
];

/**
 * "What is the queue at immigration right now?": there is no live queue feed, so it says so
 * first, then gives the overview's demonstration estimates with their label, never as a
 * measurement (round 6; business lens).
 */
const queue: Handler = (s) => {
  if (needAirport(s)) return;
  const airport = s.airport as KnowledgeAirport;
  const text = normalise(s.question);
  const arriving = ARRIVING_WORDS.some((word) => hasPhrase(text, word));
  let wanted = QUEUE_CHECKPOINTS.filter(([, , words]) => words.some((word) => hasPhrase(text, word))).map(([checkpoint]) => checkpoint);
  if (arriving) wanted = wanted.map((checkpoint) => (checkpoint === 'immigration-departure' ? 'immigration-arrival' : checkpoint));
  if (wanted.length === 0) wanted = arriving ? ['immigration-arrival', 'customs'] : ['security', 'immigration-departure'];
  const label = (checkpoint: WaitCheckpoint): string =>
    s.b.say(checkpoint === 'immigration-arrival' ? 'queueImmigrationArrival' : (QUEUE_CHECKPOINTS.find(([item]) => item === checkpoint)?.[1] ?? 'queueSecurity'));
  const waits = new DemoWaitTimeProvider(s.now)
    .getWaitTimesSync({ airport: airport.slug, terminal: s.terminal })
    .filter((wait) => wanted.includes(wait.checkpoint))
    .slice(0, 4);
  s.b.text = s.b.say('queueNoLive');
  if (waits.length > 0) {
    const place = (terminal: TerminalId) => (airport.terminals.length > 1 ? (terminalName(s, terminal, true) ?? airport.shortName) : airport.shortName);
    const items = waits.map((wait) => s.b.say('queueItem', { checkpoint: label(wait.checkpoint), terminal: place(wait.terminal), minutes: wait.minutes }));
    s.b.statement({ text: s.b.say('queueDemo', { items: list(items, s.lang) }), provenance: 'demo', sourceIds: [], href: `/${airport.slug}` }, 'queue-demo');
  } else {
    s.b.statement({ text: s.b.say('queueNone', { airport: airport.shortName }), provenance: 'suggestion', sourceIds: [] }, 'queue-none');
  }
  // A dated notice about immigration still applies; the status line says "not available" without one.
  const service = OPS_SERVICES.find((item) => item.id === 'immigration');
  if (service && wanted.some((checkpoint) => checkpoint.startsWith('immigration'))) {
    for (const notice of liveNotices(s, (notice) => service.pattern.test(notice.id) || service.pattern.test(notice.title.en)).slice(0, 1)) addNotice(s, notice);
  }
  s.b.direct = true;
  s.b.link(s.b.say('actionStatusAndQueues', { airport: airport.shortName }), `/${airport.slug}`, 'timer');
};

const BUSINESS_TOPICS: readonly [EnginePhrase, readonly string[]][] = [
  ['businessAdvertising', ['advertising', 'advertise', 'advertisement', 'advertisements', 'billboard', 'billboards', 'iklan', 'mengiklan', 'pengiklanan', 'papan iklan']],
  ['businessProcurement', ['tender', 'tenders', 'procurement', 'supplier', 'suppliers', 'become a supplier', 'vendor registration', 'perolehan', 'pembekal']],
  ['businessRoutes', ['route development', 'new route', 'new routes', 'laluan baharu']],
  ['businessCargo', ['cargo', 'freight', 'kargo']],
  ['businessAeropolis', ['aeropolis']],
  ['businessRetail', ['retail space', 'shop space', 'commercial space', 'office space', 'rent space', 'lease', 'tenancy', 'tenant', 'concession', 'ruang runcit', 'ruang niaga', 'ruang komersial', 'sewa ruang', 'sewa kedai', 'pajakan', 'penyewa', 'konsesi']],
];

/**
 * Business enquiries (advertising, retail space, tenders, routes, cargo): no dedicated channel is
 * published, as the corporate business page says, so it says that and names the group contacts
 * (round 6; business lens: "Advertising space at KLIA?").
 */
const business: Handler = (s) => {
  const text = normalise(s.question);
  const key = BUSINESS_TOPICS.find(([, words]) => words.some((word) => hasPhrase(text, word)))?.[0] ?? 'businessRetail';
  s.b.text = s.b.say('businessNotPublished', { topic: s.b.say(key) });
  s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [], href: '/corporate/business' }, 'business');
  // The group's own contacts, not an airport's passenger lines.
  s.b.escalation = {
    reason: 'missing',
    text: s.b.say('escalateMissing'),
    contacts: s.k.groupContacts.map((contact) => toContact(s.b, contact)),
    airline: false,
    officialUrl: s.k.officialSiteUrl,
  };
  s.b.direct = true;
  s.b.link(s.b.say('actionBusinessPage'), '/corporate/business', 'building-2');
};

const WEATHER_WORDS = ['weather', 'forecast', 'rain', 'raining', 'rainy', 'temperature', 'humidity', 'haze', 'sunny', 'thunderstorm', 'cuaca', 'ramalan cuaca', 'hujan', 'suhu', 'jerebu', 'panas terik', 'ribut petir'];

/** Outside what it covers: says so, without sending the visitor to the airport's support line. */
const outOfScope: Handler = (s) => {
  const weather = WEATHER_WORDS.some((word) => hasPhrase(normalise(s.question), word));
  s.b.text = s.b.say(weather ? 'outOfScopeWeather' : 'outOfScope');
  s.b.direct = true;
  if (weather && s.k.helpTopics.includes('flights')) s.b.link(s.b.say('actionFlightsAndDisruptionHelp'), '/help/flights', 'circle-help');
};

/** Intents whose answer never sends the visitor to the airport's support line. */
const NO_ESCALATION: ReadonlySet<ConciergeIntent> = new Set<ConciergeIntent>(['greeting', 'out-of-scope', 'cannot-do', 'queue']);

/** "an optional service …", "Ia …": a leading function word is lower-cased after a colon. */
function lowerFirstWord(text: string, lang: Lang): string {
  const words = lang === 'ms' ? ['Ia', 'Ini', 'Anda', 'Satu', 'Sebuah'] : ['A', 'An', 'The', 'It', 'This', 'You', 'Your', 'There'];
  const first = text.split(' ')[0];
  return words.includes(first) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
}

/** Which airport (and terminal) a gate letter belongs to, when only one has it ("gate C" is KLIA Terminal 1). */
const gateIndexCache = new WeakMap<ConciergeKnowledge, Map<string, { airports: Set<string>; terminals: Set<TerminalId> }>>();
function gateHome(k: ConciergeKnowledge, letter: string): { airport: string; terminal?: TerminalId } | undefined {
  let index = gateIndexCache.get(k);
  if (!index) {
    const built = new Map<string, { airports: Set<string>; terminals: Set<TerminalId> }>();
    const add = (prefix: string, airport: string, terminal?: TerminalId) => {
      const entry = built.get(prefix) ?? { airports: new Set<string>(), terminals: new Set<TerminalId>() };
      entry.airports.add(airport);
      if (terminal) entry.terminals.add(terminal);
      built.set(prefix, entry);
    };
    for (const passage of k.passages) for (const prefix of passage.gatePrefixes ?? []) for (const airport of passage.airports) add(prefix.toUpperCase(), airport, passage.terminal);
    for (const item of k.facilities) for (const prefix of gatePrefixesOf(item.locationNote?.en)) add(prefix, item.airport, item.terminal);
    for (const item of k.outlets) for (const prefix of gatePrefixesOf(item.locationNote?.en)) add(prefix, item.airport, item.terminal);
    gateIndexCache.set(k, built);
    index = built;
  }
  const entry = index.get(letter.toUpperCase());
  if (!entry || entry.airports.size !== 1) return undefined;
  return { airport: [...entry.airports][0], terminal: entry.terminals.size === 1 ? [...entry.terminals][0] : undefined };
}

/** The terminal whose floor-plan areas serve a gate letter at an airport, when only one does. */
function gateTerminal(k: ConciergeKnowledge, airport: string, letter: string): TerminalId | undefined {
  const terminals = new Set(k.places.filter((place) => place.airport === airport && place.gates?.includes(letter.toUpperCase())).map((place) => place.terminal));
  return terminals.size === 1 ? [...terminals][0] : undefined;
}

/**
 * A passage that quotes an unverified car park's price carries the same qualifier as the car
 * park's card and the parking page (round 6, 9.1 item 6: the long-stay card said "costs at most
 * RM32 a day" with no "not verified").
 */
function qualifyParkingPrices(b: Builder, k: ConciergeKnowledge): void {
  const unverified = k.carParks.filter((park) => !rateFacts(park).verified && rateFacts(park).basis !== 'none');
  for (const statement of b.statements) {
    if (!/RM\s?\d/.test(statement.text) || /not verified|belum disahkan/i.test(statement.text)) continue;
    // The car park whose own figure is quoted ("Long Term Car Park costs at most RM32"), not
    // another named in passing ("Terminal 1 Car Park Level 2").
    const quoted = (item: CarPark) => new RegExp(`RM\\s?${rateFacts(item).lowestDaily}(?![\\d.])`).test(statement.text);
    const named = (item: CarPark) => mentions(statement.text, shortName(b.pick(item.name))) || mentions(statement.text, shortName(item.name.en));
    const park = unverified.find((item) => named(item) && quoted(item));
    if (park) statement.text = `${statement.text} ${b.pick(rateStatusText(park, (id) => k.sources.find((source) => source.id === id)))}`;
  }
}

/** Round 13: a place the floor plans publish, by name ("Where is Kapten Batik?"). */
const place: Handler = (s) => {
  const named = namedPlaces(s.k.places, s.question);
  // Verification, round 13: a name only another airport's plan uses ("Shower facility" is Penang's
  // record) does not answer a question about this airport; its kind of place does.
  const airport = s.airport?.slug;
  if (airport && named.length > 0 && !named.some((item) => item.airport === airport)) return s.u.slots.category ? facility(s) : fallback(s);
  if (named.length === 0 || !answerFromPlaces(s, named)) return fallback(s);
  const page = named[0].kind === 'dine' || named[0].kind === 'shop' ? 'shop-dine' : named[0].kind === 'lounge' || named[0].kind === 'hotel' ? 'lounges' : 'facilities';
  s.b.link(s.b.say(page === 'shop-dine' ? 'actionShopAndDine' : page === 'lounges' ? 'actionLoungesAndRest' : 'actionAllFacilities'), sectionHref(s, page), 'layers');
};

/**
 * Round 13 (fifth review): lift positions are not published and the plans' lifts are
 * illustrative, so say that, and give the plan's step-free route (opened at the gate when named).
 */
const lift: Handler = (s) => {
  s.b.text = s.b.say('liftNotPublished');
  s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'lift-not-published');
  const airport = s.airport;
  if (airport && hasSection(s, 'map')) {
    const query = new URLSearchParams();
    if (s.terminal && airport.terminals.length > 1) query.set('t', s.terminal);
    query.set('sf', '1');
    if (s.u.slots.gate) query.set('gate', s.u.slots.gate);
    s.b.link(s.b.say('actionStepFreeRoute'), `/${airport.slug}/map?${query.toString()}`, 'accessibility');
  }
  passages(s, { text: `${s.question} step free wheelchair assistance`, terminal: undefined, topics: ['accessibility', 'assistance', 'reduced-mobility'], limit: 1, minScore: 4 });
  s.b.link(s.b.say('actionAccessibilityGaps'), '/about-this-prototype#gaps-kul', 'accessibility');
  s.b.direct = true;
};

/** Round 13 (fifth review): pets and baggage allowances are the airline's rules: send the question there. */
const airlinePolicy: Handler = (s) => {
  const text = normalise(s.question);
  // Review six: a power bank is the airline's rule too ("Can I take my power bank on the plane?"
  // went to MAHB's line in English, while the Malay question got Malaysia Airlines' rule): lead
  // with the published rule and its date, which says other airlines set their own.
  if (asksPowerBank(text, s.u.slots.category)) passages(s, { text: `${s.question} power bank`, require: ['power bank'], limit: 2, minScore: 2 });
  if (s.b.statements[0]) s.b.text = leadSentence(s.b.statements[0].text);
  else {
    s.b.text = s.b.say('airlinePolicy');
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'airline-policy');
  }
  s.b.escalation = { reason: 'missing', text: s.b.say('escalateAirline'), contacts: [], airline: true };
  s.b.direct = true;
};

/** Round 13 (fifth review): "Who is the managing director?" from the corporate leadership pages. */
const leadership: Handler = (s) => {
  // Polish check: another company's leaders are not ours to name ("Who is the CEO of AirAsia?"
  // was answered with Malaysia Airports' Managing Director): say so, and point to that company.
  if (s.u.slots.company) {
    s.b.text = s.b.say('leaderOtherCompany', { company: s.u.slots.company });
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'leader-other-company');
    s.b.direct = true;
    return;
  }
  const text = normalise(s.question);
  let best = 0;
  let found: ConciergeKnowledge['leaders'] = [];
  for (const leader of s.k.leaders) {
    const lengths = [leader.name, leader.title.en, leader.title.ms ?? ''].map(normalise).filter((value) => value && hasPhrase(text, value)).map((value) => value.length);
    const score = Math.max(0, ...lengths);
    if (score > best) [best, found] = [score, [leader]];
    else if (score > 0 && score === best) found.push(leader);
  }
  // Review six: "Who runs Malaysia Airports?", "Who is the CEO?": no role named, so the people
  // who lead it: the Managing Director (management) and the Chairman (the board).
  if (found.length === 0 && asksWhoLeads(text)) {
    const lead = (title: string) => s.k.leaders.find((leader) => leader.title.en === title);
    found = [lead('Managing Director'), lead('Chairman')].filter((leader): leader is ConciergeKnowledge['leaders'][number] => leader !== undefined);
  }
  if (found.length === 0) {
    s.b.text = s.b.say('leaderNone');
    s.b.statement({ text: s.b.text, provenance: 'suggestion', sourceIds: [] }, 'leader-none');
  }
  const date = (value: string) => new Intl.DateTimeFormat(s.lang === 'ms' ? 'ms-MY' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
  for (const leader of found.slice(0, 3)) {
    const vars = { name: leader.name, title: s.b.pick(leader.title), date: leader.appointed ? date(leader.appointed) : '' };
    const text = s.b.say(leader.appointed ? 'leaderSince' : 'leader', vars);
    if (!s.b.text) s.b.text = text;
    s.b.statement({ text, provenance: 'official', sourceIds: leader.sources, href: '/corporate/leadership' }, `leader:${leader.name}`);
  }
  s.b.link(s.b.say('actionLeadership'), '/corporate/leadership', 'id-card');
  s.b.direct = true;
};

const HANDLERS: Record<ConciergeIntent, Handler> = {
  'check-in': checkIn,
  'terminal-transfer': terminalTransfer,
  transport,
  dining,
  facility,
  layover,
  parking,
  'lost-property': lostProperty,
  assistance,
  'flight-delay': flightDelay,
  'flight-status': flightStatus,
  gate,
  notices,
  contact,
  fare,
  'airline-terminal': airlineTerminal,
  lounge,
  'fast-track': fastTrack,
  'duty-free': dutyFree,
  'service-status': serviceStatus,
  immigration,
  'arrival-time': arrivalTime,
  'cannot-do': cannotDo,
  queue,
  business,
  place,
  lift,
  'airline-policy': airlinePolicy,
  leadership,
  'out-of-scope': outOfScope,
  greeting,
  unknown: fallback,
};

/* -------------------------------------------------------------------------------------------
 * Entry point
 * ---------------------------------------------------------------------------------------- */

function resolveFlight(
  u: Understanding,
  context: ConciergeContext,
  deps: ConciergeDeps,
  airport: string | undefined,
): { flight: Flight | null; missing?: string; unavailable?: boolean } {
  const source = deps.flights;
  const unavailable = source?.unavailable === true;
  const designator = u.slots.flight ? `${u.slots.flight.airline}${u.slots.flight.number}` : undefined;
  if (designator) {
    const label = formatFlightNumber(designator);
    if (!source) return { flight: null, missing: label };
    const found = (airport ? source.find(designator, airport) : []).concat(source.find(designator));
    const best = found.find((flight) => flight.direction === 'd') ?? found[0];
    return best ? { flight: best } : { flight: null, missing: label, unavailable };
  }
  if (context.flightId && source) {
    const flight = source.get(context.flightId, context.airport);
    // The saved flight's board could not be loaded: name it, so the answer can say why.
    if (!flight && unavailable) {
      const parts = decodeFlightId(context.flightId);
      return { flight: null, missing: parts ? formatFlightNumber(`${parts.airlineCode}${parts.number}`) : undefined, unavailable };
    }
    return { flight };
  }
  return { flight: null };
}

/**
 * Answer a question from the knowledge, the demo flight source and nothing else.
 *
 * @example
 * const answer = answerQuestion({ question: 'Where is the nearest prayer room?', lang: 'en', context: { airport: 'kul', terminal: 'T1' } }, { knowledge, now: Date.now() });
 */
export function answerQuestion(input: ConciergeInput, deps: ConciergeDeps): ConciergeAnswer {
  const { knowledge: k, now } = deps;
  const question = input.question.trim().slice(0, CONCIERGE_MAX_QUESTION);
  // Round 13 (fifth review): answer in the question's language ("Di mana surau?" on the English page).
  const lang = questionLang(question, input.lang);
  const context = input.context ?? {};
  const u = understand(question, k, context);
  const b = new Builder(k, lang);

  const multiTerminal = k.airports.filter((airport) => airport.terminals.length > 1);
  let airportSlug = u.slots.airport;
  if (!airportSlug && u.slots.terminals.length > 0 && multiTerminal.length === 1) airportSlug = multiTerminal[0].slug;
  // Round 6: a gate letter only one airport has implies it ("near gate C" is KLIA Terminal 1).
  const gateAt = u.slots.gate ? gateHome(k, u.slots.gate[0]) : undefined;
  if (!airportSlug && gateAt && (!context.airport || context.airport === gateAt.airport)) airportSlug = gateAt.airport;
  const { flight, missing, unavailable } = resolveFlight(u, context, deps, airportSlug ?? context.airport);
  if (!airportSlug && flight && u.intent !== 'flight-delay') airportSlug = flight.airport;
  airportSlug ??= context.airport;
  const airport = getAirport(k, airportSlug);

  let terminal: TerminalId | undefined;
  if (airport && airport.terminals.length > 1) {
    terminal =
      u.slots.terminals[0] ??
      (gateAt?.airport === airport.slug ? gateAt.terminal : undefined) ??
      // Review six: at an airport with several terminals a gate letter names one ("gate P16" is
      // KLIA Terminal 2), by the floor plans' gate areas, even where another airport has a gate P.
      (u.slots.gate ? gateTerminal(k, airport.slug, u.slots.gate[0]) : undefined) ??
      (flight && flight.airport === airport.slug ? flight.terminal : undefined) ??
      (context.airport === airport.slug ? context.terminal : undefined);
    if (u.intent === 'terminal-transfer') terminal = undefined;
  }

  // Opening hours read the visitor's clock when it is given (the page clock), else `now`.
  const scope: Scope = { b, k, lang, now, clock: deps.clock ?? now, question, u, airport, terminal, flight, missingFlight: missing, flightsUnavailable: unavailable, context };
  HANDLERS[u.intent](scope);

  // Nothing grounded and nothing to clarify: try the passages and the search engine (not after a
  // direct answer, which is complete or honestly says what is not published).
  if (!b.clarify && !b.grounded && !b.direct && u.intent !== 'greeting' && u.intent !== 'unknown') {
    fallback(scope, true);
  }
  // Polish check: another company's leaders are that company's to name, not Malaysia Airports' support line's.
  const otherCompany = u.intent === 'leadership' && u.slots.company !== undefined;
  if (!b.clarify && !b.grounded && !NO_ESCALATION.has(u.intent) && !otherCompany && !b.escalation) escalate(scope, 'missing');
  // Round 6 (9.1 item 4): lead with the answer, not "Here is what our sources say".
  if (b.framed && !b.clarify && b.statements[0]) b.text = leadSentence(b.statements[0].text);
  qualifyParkingPrices(b, k);

  const ids = new Set<string>();
  for (const item of b.statements) item.sourceIds.forEach((id) => ids.add(id));
  for (const card of b.cards) if (card.type !== 'flight') card.sourceIds.forEach((id) => ids.add(id));
  for (const item of b.escalation?.contacts ?? []) item.sourceIds.forEach((id) => ids.add(id));
  const sources = k.sources.filter((source) => ids.has(source.id));
  const demo = b.demo || b.statements.some((item) => item.provenance === 'demo');
  // Round 13 (fifth review): the queue answer's label names queue estimates, not flight data.
  const demoKind = demo ? (b.demo ? 'flight' : u.intent === 'queue' ? 'queue' : 'flight') : undefined;

  return {
    lang,
    question,
    intent: u.intent,
    text: b.text || b.say('noAnswer'),
    statements: b.statements,
    cards: b.cards,
    actions: b.actions,
    limits: b.limits,
    hint: b.hint,
    clarify: b.clarify,
    escalation: b.escalation,
    sources,
    demo,
    demoKind,
    demoGeneratedAt: demoKind === 'flight' ? deps.flights?.generatedAt : undefined,
    translationFallback: b.fallback,
    context: {
      airport: scope.airport?.slug,
      terminal: scope.terminal,
      flightId: flight?.id ?? context.flightId,
      intent: b.clarify ? u.intent : u.intent === 'greeting' ? context.intent : u.intent,
      category: u.intent === 'facility' ? u.slots.category : undefined,
      destination: u.intent === 'transport' ? u.slots.destination : undefined,
    },
  };
}
