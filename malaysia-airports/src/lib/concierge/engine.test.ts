import { beforeAll, describe, expect, it } from 'vitest';
import type { CarPark, Lang } from '@/content/types';
import { conciergePageEn, conciergePageMs } from '@/lib/i18n/features/concierge';
import { calculateParking } from '@/lib/parking';
import { getFlightProvider } from '@/lib/providers';
import type { Flight } from '@/lib/flights/types';
import { answerQuestion } from './engine';
import { checkGrounded, prepareReference } from './fact-guard';
import { formatCurrency } from '@/lib/format';
import { flightSourceFromProvider } from './flights';
import { buildConciergeKnowledge } from './knowledge.server';
import type { ConciergeAnswer, ConciergeContext, ConciergeFlightSource, ConciergeKnowledge } from './types';
import { understand } from './understand';

/** A fixed instant: the engine never reads the clock. */
const NOW = Date.parse('2026-11-17T10:00:00+08:00');

let en: ConciergeKnowledge;
let ms: ConciergeKnowledge;
let flights: ConciergeFlightSource;
/** Every flight the demo source returned during a test, for the property check. */
const seenFlights: Flight[] = [];
let departure: Flight;

beforeAll(() => {
  en = buildConciergeKnowledge('en');
  ms = buildConciergeKnowledge('ms');
  const source = flightSourceFromProvider(getFlightProvider(NOW));
  flights = {
    generatedAt: source.generatedAt,
    get: (id, airport) => {
      const flight = source.get(id, airport);
      if (flight) seenFlights.push(flight);
      return flight;
    },
    find: (designator, airport) => {
      const found = source.find(designator, airport);
      seenFlights.push(...found);
      return found;
    },
  };
  const board = getFlightProvider(NOW).listFlightsSync({ airport: 'kul', direction: 'd' });
  departure = board.find((flight) => flight.airline.code === 'MH') ?? board[0];
  seenFlights.push(departure);
});

const ask = (question: string, context: ConciergeContext = {}, lang: Lang = 'en'): ConciergeAnswer =>
  answerQuestion({ question, lang, context }, { knowledge: lang === 'ms' ? ms : en, now: NOW, flights });

/** Statements and cards (other than demo flights) that cite at least one source. */
const sourced = (answer: ConciergeAnswer) => [
  ...answer.statements.filter((statement) => statement.sourceIds.length > 0),
  ...answer.cards.filter((card) => card.type !== 'flight' && card.sourceIds.length > 0),
];

/** Grounded with at least one source, or an honest "not available" with official contacts. */
function expectGroundedOrHonest(answer: ConciergeAnswer) {
  const grounded = sourced(answer).length > 0;
  const honest = answer.escalation !== undefined && answer.escalation.contacts.length > 0;
  expect(grounded || honest, `${answer.question} -> ${answer.text}`).toBe(true);
}

describe('understand', () => {
  it.each([
    ['Where do I check in for my flight?', 'check-in'],
    ['How do I get from Terminal 1 to Terminal 2?', 'terminal-transfer'],
    ['Where can I eat near my departure gate?', 'dining'],
    ['What is the cheapest way to get to KL Sentral?', 'transport'],
    ['My flight is delayed, what should I do?', 'flight-delay'],
    ['Where is the nearest prayer room?', 'facility'],
    ['What can I do during a six-hour layover?', 'layover'],
    ['How much does parking cost?', 'parking'],
    ['I lost my phone', 'lost-property'],
    ['I need a wheelchair', 'assistance'],
    ['Is there free Wi-Fi?', 'facility'],
    ['Bagaimana saya pergi dari Terminal 1 ke Terminal 2?', 'terminal-transfer'],
    ['Di mana surau terdekat?', 'facility'],
    ['Penerbangan saya lewat', 'flight-delay'],
    ['Berapakah kos parkir?', 'parking'],
    ['hello', 'greeting'],
  ])('%s -> %s', (question, intent) => {
    expect(understand(question, en).intent).toBe(intent);
  });

  it('extracts the slots passengers use', () => {
    const transfer = understand('How do I get from klia2 to Terminal 1?', en).slots;
    expect(transfer.terminals).toEqual(['T2', 'T1']);
    expect(understand('What can I do during a six-hour layover?', en).slots.durationMinutes).toBe(360);
    expect(understand('Parking for 2 days', en).slots.durationMinutes).toBe(2880);
    expect(understand('persinggahan enam jam', en).slots.durationMinutes).toBe(360);
    expect(understand('Where do I check in for MH 2610?', en).slots.flight).toEqual({ airline: 'MH', number: '2610' });
    expect(understand('Status of mas2610', en).slots.flight).toEqual({ airline: 'MH', number: '2610' });
    const sentral = understand('cheapest way to KL Sentral', en).slots;
    expect(sentral.destination).toBe('kl sentral');
    expect(sentral.priority).toBe('price');
    expect(sentral.airline).toBeUndefined();
    expect(sentral.flight).toBeUndefined();
    const gate = understand('Where can I eat near gate C12?', en).slots;
    expect(gate.gate).toBe('C12');
    expect(gate.flight).toBeUndefined();
    expect(understand('Where is the prayer room at Penang airport?', en).slots.airport).toBe('pen');
    expect(understand('I lost my pen at KLIA', en).slots.airport).toBe('kul');
    expect(understand('My flight to Kuching is delayed', en).slots.airport).toBeUndefined();
    expect(understand('Where can I eat?', en).slots.category).toBeUndefined();
    expect(understand('Where can I pray?', en).slots.category).toBe('prayer-room');
  });

  it('keeps the topic for a follow-up', () => {
    const follow = understand('and in Terminal 2?', en, { airport: 'kul', terminal: 'T1', intent: 'facility', category: 'prayer-room' });
    expect(follow.intent).toBe('facility');
    expect(follow.slots.category).toBe('prayer-room');
  });
});

describe('answers to the passenger questions', () => {
  it('check-in for a saved flight: the demo flight and the airline’s published check-in', () => {
    const answer = ask('Where do I check in for my flight?', { flightId: departure.id, airport: 'kul' });
    expect(answer.intent).toBe('check-in');
    expect(answer.cards.some((card) => card.type === 'flight' && card.id === departure.id)).toBe(true);
    expect(answer.demo).toBe(true);
    expect(answer.statements.some((statement) => statement.provenance === 'demo')).toBe(true);
    expectGroundedOrHonest(answer);
  });

  it('check-in without an airport asks which airport, and the options lead to an answer', () => {
    const answer = ask('Where do I check in for my flight?');
    expect(answer.clarify?.options.length).toBeGreaterThan(1);
    const followUp = ask('Where do I check in for my flight?', answer.clarify?.options[0].context);
    expect(followUp.clarify).toBeUndefined();
    expectGroundedOrHonest(followUp);
  });

  it('Terminal 1 to Terminal 2: inter-terminal options with sources', () => {
    const answer = ask('How do I get from Terminal 1 to Terminal 2?');
    expect(answer.intent).toBe('terminal-transfer');
    expect(answer.context.airport).toBe('kul');
    expect(answer.cards.filter((card) => card.type === 'transport').length).toBeGreaterThan(0);
    expect(sourced(answer).length).toBeGreaterThan(0);
  });

  it('eating near the gate: published outlets, and says it cannot rank by distance', () => {
    const answer = ask('Where can I eat near my departure gate?', { airport: 'kul', terminal: 'T1' });
    expect(answer.intent).toBe('dining');
    expect(answer.limits.length).toBeGreaterThan(0);
    expectGroundedOrHonest(answer);
  });

  it('cheapest way to KL Sentral: the lowest published fare, and flags options without a fare', () => {
    const answer = ask('What is the cheapest way to get to KL Sentral?');
    expect(answer.intent).toBe('transport');
    const fares = en.transport
      .filter((option) => option.airport === 'kul')
      .flatMap((option) => option.destinations.filter((row) => /kl sentral/i.test(row.name.en) && row.fare).map((row) => row.fare?.amount ?? 0));
    if (fares.length > 0) expect(answer.text).toContain(String(Math.min(...fares)));
    expect(sourced(answer).length).toBeGreaterThan(0);
  });

  it('a delayed flight: guidance with sources and an escalation to the airline', () => {
    const answer = ask('My flight is delayed, what should I do?');
    expect(answer.intent).toBe('flight-delay');
    expect(answer.escalation?.reason).toBe('disruption');
    expect(answer.escalation?.airline).toBe(true);
    expectGroundedOrHonest(answer);
  });

  it('a delayed flight with its number shows the demo flight, labelled', () => {
    const answer = ask(`${departure.number} is delayed, what should I do?`);
    expect(answer.cards[0]?.type).toBe('flight');
    expect(answer.demo).toBe(true);
  });

  it('nearest prayer room: asks for the airport, then answers from the facilities', () => {
    expect(ask('Where is the nearest prayer room?').clarify).toBeDefined();
    const answer = ask('Where is the nearest prayer room?', { airport: 'kul', terminal: 'T1' });
    expect(answer.cards.some((card) => card.type === 'facility' && card.category === 'prayer-room')).toBe(true);
    expect(answer.limits.length).toBeGreaterThan(0);
    expectGroundedOrHonest(answer);
  });

  it('six-hour layover at KLIA: places to rest, with sources', () => {
    const answer = ask('What can I do during a six-hour layover at KLIA?');
    expect(answer.intent).toBe('layover');
    expect(answer.text).toContain('6');
    expect(sourced(answer).length).toBeGreaterThan(0);
  });

  it('parking cost: an estimate only where rates are published, otherwise says so', () => {
    const pen = ask('How much does parking cost at Penang airport for 3 hours?');
    expect(pen.intent).toBe('parking');
    expectGroundedOrHonest(pen);
    const kul = ask('How much does parking cost at KLIA?');
    const published = en.carParks.filter((park) => park.airport === 'kul' && park.rateStatus === 'published');
    if (published.length === 0) {
      // Round 4 (6.1.3), intended change: instead of one blanket "rates are not published" line,
      // the answer leads with the lowest daily figure the records give, says it is not verified,
      // and states each car park's rate status on its card in the parking page's words.
      expect(kul.text).toMatch(/^No parking rates at KLIA are verified\. The lowest daily maximum in our sources is RM\s32, at Long Term Car Park/);
      expect(kul.escalation?.contacts.length).toBeGreaterThan(0);
      expect(kul.statements.some((statement) => /^About RM/.test(statement.text))).toBe(false);
      expect(kul.cards[0]).toMatchObject({ type: 'car-park', id: 'kul-long-term-car-park', ratesPublished: false });
    }
  });

  it('lost property, wheelchair and Wi-Fi each answer or escalate', () => {
    for (const question of ['I lost my phone at KLIA. Who do I contact?', 'How do I ask for a wheelchair?', 'Is there free Wi-Fi at KLIA?']) {
      const answer = ask(question);
      expectGroundedOrHonest(answer);
      expect(answer.escalation, question).toBeDefined();
    }
  });

  it('answers in Bahasa Malaysia', () => {
    const answer = ask('Bagaimana saya pergi dari Terminal 1 ke Terminal 2?', {}, 'ms');
    expect(answer.lang).toBe('ms');
    expect(answer.text).toContain('sumber kami');
    const prayer = ask('Di mana surau terdekat?', { airport: 'kul', terminal: 'T1' }, 'ms');
    expect(prayer.cards.some((card) => card.type === 'facility')).toBe(true);
  });

  it('says it does not know rather than guessing', () => {
    const answer = ask('What is the meaning of life?');
    expect(answer.escalation?.reason).toBe('missing');
    expect(answer.escalation?.contacts.length).toBeGreaterThan(0);
  });

  it('never invents a flight: an unknown number is reported as not found', () => {
    const answer = ask('What is the status of MH 9999?');
    expect(answer.cards.some((card) => card.type === 'flight')).toBe(false);
    expect(answer.text).toContain('MH 9999');
  });
});

/* -------------------------------------------------------------------------------------------
 * Property: no number or name in any answer that the content, the demo flights or the question
 * does not contain.
 * ---------------------------------------------------------------------------------------- */

const QUESTIONS = [
  'Where do I check in for my flight?',
  'How do I get from Terminal 1 to Terminal 2?',
  'Where can I eat near my departure gate?',
  'What is the cheapest way to get to KL Sentral?',
  'What is the fastest way to KL Sentral?',
  'My flight is delayed, what should I do?',
  'Where is the nearest prayer room?',
  'What can I do during a six-hour layover?',
  'What can I do with 90 minutes before my flight?',
  'How much does parking cost for 3 hours?',
  'How much is parking for 2 days?',
  'I lost my phone. Who do I contact?',
  'My bag did not arrive',
  'I left my laptop on the plane',
  'How do I ask for a wheelchair?',
  'Is there free Wi-Fi?',
  'Where are the toilets?',
  'Is there an ATM?',
  'Where is the lounge?',
  'Is there a hotel inside the airport?',
  'Where can I smoke?',
  'How do I get to Putrajaya?',
  'Taxi to KLCC',
  'How do I get to George Town?',
  'Bus to KK Sentral',
  'How do I get to the C gates?',
  'Is the Aerotrain running?',
  'How do I contact Malaysia Airports?',
  'Are there any notices?',
  'Can I bring a power bank?',
  'How much liquid can I take?',
  'What is the status of MH 1?',
  'hello',
  'qwerty asdf',
  'Di mana saya daftar masuk?',
  'Apakah cara termurah ke KL Sentral?',
  'Di mana surau terdekat?',
  'Telefon saya hilang',
  // Fix round B (B-08): every question quoted in ux-frequent-11, exec-commerce-17, first-time-access-09, usability-13, docs-03.
  'How much is the KLIA Ekspres?',
  'Berapa tambang KLIA Ekspres?',
  'Which terminal does Emirates use?',
  'Which terminal does AirAsia use?',
  'Which terminal does AirAsia use at KLIA?',
  'Which lounge can I use near gate G6 in business class?',
  'Can I buy fast track at KLIA?',
  'Is there fast track at KLIA?',
  'Where can I buy duty free chocolate?',
  'Where do I get an accessible taxi when I arrive?',
  'Is there step-free access to KLIA Ekspres at Terminal 1?',
  'Boleh ibu saya guna autogate?',
  'Saya pertama kali ke luar negara dengan ibu yang sudah tua. Pukul berapa perlu sampai?',
  // Fix round B: the same direct answers asked in the other language or another way.
  'Terminal mana untuk AirAsia?',
  'Boleh beli fast track di KLIA?',
  'Di mana kedai bebas cukai?',
  'Adakah Aerotrain beroperasi?',
  'Is the shuttle bus between terminals running?',
  'Adakah bas ulang-alik antara terminal beroperasi?',
  'Di mana teksi mesra OKU?',
  'Laluan tanpa tangga ke KLIA Ekspres?',
  'What is the bus fare to KL Sentral?',
  'Berapa harga tiket KLIA Transit?',
  'How early should I arrive for a domestic flight?',
  'How early should I get to the airport?',
];
const CONTEXTS: ConciergeContext[] = [{}, { airport: 'kul' }, { airport: 'kul', terminal: 'T2' }, { airport: 'pen' }, { airport: 'bki' }, { airport: 'lgk' }, { airport: 'iph' }];

/** Every string a passenger can read in an answer. */
function answerStrings(answer: ConciergeAnswer): string[] {
  const out = [answer.text, answer.hint ?? '', ...answer.limits, ...answer.statements.flatMap((statement) => [statement.title ?? '', statement.text])];
  for (const card of answer.cards) {
    if (card.type === 'flight') out.push(card.number, card.place, card.terminalLabel, card.airline, card.gate ?? '');
    else if (card.type === 'transport') out.push(card.name, card.modeLabel, card.operator ?? '', card.frequency ?? '', ...card.rows.flatMap((row) => [row.name, row.fare ?? '', row.duration ?? '', row.note ?? '']));
    else if (card.type === 'car-park') out.push(card.name, card.place, card.estimate ?? '');
    else if (card.type === 'place') out.push(card.name, card.place, card.location, card.hours ?? '', card.categoryLabel ?? '');
    else out.push(card.name, card.place, card.description ?? '', card.location ?? '', card.hours ?? '');
  }
  for (const action of answer.actions) out.push(action.label);
  if (answer.escalation) out.push(answer.escalation.text, ...answer.escalation.contacts.flatMap((contact) => [contact.label, contact.value, contact.note ?? '']));
  for (const option of answer.clarify?.options ?? []) out.push(option.label);
  return out.filter(Boolean);
}

/** Numbers the engine may derive: the question's duration and parking charges for it. */
function derived(answer: ConciergeAnswer, knowledge: ConciergeKnowledge, context: ConciergeContext): string {
  const minutes = understand(answer.question, knowledge, context).slots.durationMinutes;
  if (minutes === undefined) return '';
  const parts = [minutes, Math.floor(minutes / 60), minutes % 60, minutes / 60].map(String);
  // Round 6: whole days, and the upper bound a daily maximum gives for them (the parking page's "≤ RM 96").
  const days = Math.ceil(minutes / 1440);
  parts.push(String(days));
  for (const park of knowledge.carParks as CarPark[]) {
    const result = calculateParking(park, minutes);
    if (!result.unavailable) parts.push(result.total.toFixed(2), String(result.total));
    if (park.dailyMax !== undefined) parts.push(String(park.dailyMax * days));
  }
  return parts.join(' ');
}

describe('property: answers contain no invented numbers or names', () => {
  it('holds for every question, context and language', () => {
    // Round 4: the per-category "not published" phrases are part of the phrasebook too.
    const phrasebook = JSON.stringify([conciergePageEn.engine, conciergePageMs.engine, conciergePageEn.facilityMissing, conciergePageMs.facilityMissing]);
    const failures: string[] = [];
    let checked = 0;
    for (const lang of ['en', 'ms'] as const) {
      const knowledge = lang === 'ms' ? ms : en;
      // Formatting conventions are not facts: the currency prefix ("RM") comes from formatCurrency.
      const corpus = prepareReference([JSON.stringify(knowledge), phrasebook, formatCurrency(1, lang)].join('\n'));
      for (const context of CONTEXTS) {
        for (const question of QUESTIONS) {
          seenFlights.length = 0;
          const answer = ask(question, context, lang);
          const extra = prepareReference([question, JSON.stringify(seenFlights), derived(answer, knowledge, context)].join('\n'));
          for (const text of answerStrings(answer)) {
            const result = checkGrounded(text, corpus, extra);
            if (!result.ok) failures.push(`[${lang} ${JSON.stringify(context)}] ${question}: ${result.unsupported.join(', ')} in "${text}"`);
          }
          // Every source id resolves; demo data is always flagged.
          const ids = new Set(knowledge.sources.map((source) => source.id));
          for (const statement of answer.statements) for (const id of statement.sourceIds) if (!ids.has(id)) failures.push(`unknown source ${id}`);
          if (answer.cards.some((card) => card.type === 'flight') && !answer.demo) failures.push(`${question}: flight card without demo flag`);
          if (answer.statements.some((statement) => statement.provenance === 'demo') && !answer.demo) failures.push(`${question}: demo statement without the demo flag`);
          // Grounded, or an honest "not available" with official contacts, or a clarifying question.
          if (!answer.clarify && answer.intent !== 'greeting') {
            const grounded = sourced(answer).length > 0 || (answer.escalation?.contacts.length ?? 0) > 0;
            if (!grounded) failures.push(`${question} [${JSON.stringify(context)}]: neither grounded nor escalated`);
          }
          checked += 1;
        }
      }
    }
    expect(failures).toEqual([]);
    expect(checked).toBe(2 * CONTEXTS.length * QUESTIONS.length);
  });
});

/* ------------------------------------------------------------------------------------------
 * Fix round B (B-08): direct answers whose first statement is the answer, with its source
 * --------------------------------------------------------------------------------------- */

describe('direct answers (B-08)', () => {
  const kul = { airport: 'kul' } as const;
  const first = (answer: ConciergeAnswer) => answer.statements[0];

  it('a fare for a named mode leads with the fare and its source, then the dated fare change (EN and MS)', () => {
    for (const [question, lang] of [
      ['How much is the KLIA Ekspres?', 'en'],
      ['Berapa tambang KLIA Ekspres?', 'ms'],
    ] as const) {
      const answer = ask(question, kul, lang);
      expect(answer.intent).toBe('fare');
      expect(answer.text).toMatch(/RM\s?55/);
      expect(first(answer).text).toMatch(/KLIA Ekspres.*RM\s?55/);
      expect(first(answer).sourceIds.length).toBeGreaterThan(0);
      expect(answer.statements.some((statement) => /RM\s?65/.test(statement.text) && /2027/.test(statement.text))).toBe(true);
      expect(answer.statements.some((statement) => /shuttle/i.test(statement.text) && !/Ekspres/.test(statement.text))).toBe(false);
    }
  });

  it('airline to terminal at KLIA, with "confirm on your booking" when only third-party guides say so', () => {
    const airAsia = ask('Which terminal does AirAsia use at KLIA?');
    expect(airAsia.intent).toBe('airline-terminal');
    expect(first(airAsia).text).toBe('AirAsia flies from KLIA Terminal 2.');
    expect(first(airAsia).sourceIds.length).toBeGreaterThan(0);
    expect(ask('Which terminal does AirAsia use?', kul).intent).toBe('airline-terminal');
    const emirates = ask('Which terminal does Emirates use?', kul);
    expect(emirates.intent).toBe('airline-terminal');
    expect(first(emirates).text).toMatch(/^Emirates flies from KLIA Terminal 1\.$/);
    if (first(emirates).provenance === 'estimated') expect(emirates.statements[1].text).toMatch(/confirm the terminal on your booking/);
    const unknown = ask('Which terminal does Zed Air use?', kul);
    expect(unknown.intent).toBe('airline-terminal');
    expect(first(unknown).text).toMatch(/We have not published which terminal Zed Air uses at KLIA/);
    expect(unknown.escalation).toBeDefined();
  });

  it('the lounge nearest a gate, ranked by the flight context, with access rules honestly unpublished', () => {
    const answer = ask('Which lounge can I use near gate G6 in business class?', { airport: 'kul', flightId: departure.airport === 'kul' ? departure.id : undefined });
    expect(answer.intent).toBe('lounge');
    expect(answer.text).toMatch(/^Nearest to gate G6: Plaza Premium Lounge/);
    expect(first(answer).title).toBe('Plaza Premium Lounge');
    expect(first(answer).sourceIds.length).toBeGreaterThan(0);
    const lounges = answer.cards.filter((card) => card.type === 'facility').map((card) => card.name);
    expect(lounges[0]).toBe('Plaza Premium Lounge');
    expect(lounges.indexOf('Malaysia Airlines Golden Lounge (Domestic)')).not.toBe(0);
    expect(answer.limits.join(' ')).toMatch(/not published here/);
  });

  it('Fast Track: an honest "not published" with contacts, never a hidden-disability programme', () => {
    for (const question of ['Can I buy fast track at KLIA?', 'Is there fast track at KLIA?']) {
      const answer = ask(question);
      expect(answer.intent).toBe('fast-track');
      expect(JSON.stringify(answer.statements)).not.toMatch(/Butterfly/);
      // When the content layer publishes the Fast Track record (D-02), it leads instead.
      if (answer.escalation) expect(first(answer).text).toMatch(/Fast Track/);
      else expect(sourced(answer).length).toBeGreaterThan(0);
    }
  });

  it('duty free: the duty-free shops, the best match for the question first, with its source', () => {
    const answer = ask('Where can I buy duty free chocolate?', kul);
    expect(answer.intent).toBe('duty-free');
    expect(first(answer).title).toMatch(/Chocolate/);
    expect(first(answer).sourceIds.length).toBeGreaterThan(0);
    // D-01 (verification round): its only source is a magazine report, so it is not Official.
    expect(first(answer).provenance).toBe('estimated');
  });

  it('Aerotrain status: reads the current notices, says when nothing is reported, never claims live data', () => {
    const answer = ask('Is the Aerotrain running?', kul);
    expect(answer.intent).toBe('service-status');
    expect(answer.limits.join(' ')).toMatch(/no live operations feed/);
    expect(answer.text).toMatch(/Aerotrain/);
    const later = answerQuestion({ question: 'Is the Aerotrain running?', lang: 'en', context: kul }, { knowledge: en, now: Date.parse('2027-03-01T10:00:00+08:00'), flights });
    // Round 4 verification (6.1.1), intended change: no notice and no live feed reads "Status not available", as on the status lines.
    expect(later.text).toBe('Status not available for the Aerotrain to the C gates: our sources have no notice about it, and no live operations feed is connected. Check the signs at the airport or ask at an information counter.');
    const during = answerQuestion({ question: 'Is the Aerotrain running?', lang: 'en', context: kul }, { knowledge: en, now: Date.parse('2026-11-29T01:00:00+08:00'), flights });
    expect(during.text).toMatch(/^A notice about the Aerotrain to the C gates is in effect/);
    expect(first(during).sourceIds.length).toBeGreaterThan(0);
  });

  it('accessible qualifiers keep to step-free facts and say "not published, ask" when there are none', () => {
    for (const question of ['Where do I get an accessible taxi when I arrive?', 'Is there step-free access to KLIA Ekspres at Terminal 1?']) {
      const answer = ask(question, kul);
      expect(first(answer).text, question).toMatch(/^Step-free access for .* is not published in our sources\. Ask/);
      expect(answer.escalation).toBeDefined();
      expect(JSON.stringify(answer.statements)).not.toMatch(/Long Term Car Park shuttle/);
    }
  });

  it('autogates (Malay) answer from the immigration notes', () => {
    const answer = ask('Boleh ibu saya guna autogate?', kul, 'ms');
    expect(answer.intent).toBe('immigration');
    expect(first(answer).text).toMatch(/autogate/i);
    expect(first(answer).sourceIds.length).toBeGreaterThan(0);
  });

  it('"how early" gives the 3-hour and 2-hour guidance first, then offers the flight lookup', () => {
    const malay = ask('Saya pertama kali ke luar negara dengan ibu yang sudah tua. Pukul berapa perlu sampai?', kul, 'ms');
    expect(malay.intent).toBe('arrival-time');
    expect(malay.text).toMatch(/3 jam/);
    expect(first(malay).text).toMatch(/3 jam/);
    expect(malay.hint).toMatch(/nombor penerbangan/);
    const english = ask('How early should I get to the airport?', kul);
    expect(english.intent).toBe('arrival-time');
    expect(english.text).toMatch(/at least 3 hours before an international flight/);
  });

  it('answers the same direct questions in Malay, with the answer first (fix round B)', () => {
    const airAsia = ask('Terminal mana untuk AirAsia?', kul, 'ms');
    expect(airAsia.intent).toBe('airline-terminal');
    expect(first(airAsia).text).toMatch(/AirAsia .*KLIA Terminal 2/);
    expect(ask('Boleh beli fast track di KLIA?', kul, 'ms').intent).toBe('fast-track');
    const dutyFree = ask('Di mana kedai bebas cukai?', kul, 'ms');
    expect(dutyFree.intent).toBe('duty-free');
    expect(first(dutyFree).sourceIds.length).toBeGreaterThan(0);
    expect(ask('Adakah Aerotrain beroperasi?', kul, 'ms').intent).toBe('service-status');
    const shuttle = ask('Adakah bas ulang-alik antara terminal beroperasi?', kul, 'ms');
    expect(shuttle.intent).toBe('service-status');
    expect(shuttle.text).toMatch(/bas ulang-alik/i);
  });

  it('a status question leads with the status, then the service it is about (not the car-park shuttle)', () => {
    const later = Date.parse('2027-03-01T10:00:00+08:00');
    const answer = answerQuestion({ question: 'Is the shuttle bus between terminals running?', lang: 'en', context: kul }, { knowledge: en, now: later, flights });
    expect(answer.intent).toBe('service-status');
    expect(first(answer).text).toBe(answer.text);
    expect(first(answer).text).toMatch(/^Status not available for the shuttle bus between terminals: our sources have no notice about it/);
    expect(answer.statements[1].title).toMatch(/shuttle bus between the terminals/i);
    expect(answer.statements[1].sourceIds.length).toBeGreaterThan(0);
  });

  it('Malay access qualifiers ("mesra OKU", "tanpa tangga") keep to step-free facts or say they are not published', () => {
    for (const question of ['Di mana teksi mesra OKU?', 'Laluan tanpa tangga ke KLIA Ekspres?']) {
      const answer = ask(question, kul, 'ms');
      expect(answer.intent, question).toBe('transport');
      expect(first(answer).text, question).toMatch(/^Akses tanpa tangga untuk .* tidak diterbitkan dalam sumber kami\. Tanya/);
      expect(answer.escalation).toBeDefined();
    }
  });

  it('a fare we do not have is said first, then what the records say for that stop, with sources', () => {
    const bus = ask('What is the bus fare to KL Sentral?', kul);
    expect(bus.intent).toBe('fare');
    expect(first(bus).text).toMatch(/^A fare for .* is not published in our sources\.$/);
    expect(bus.statements[1].title).toMatch(/KL Sentral/);
    expect(bus.statements[1].sourceIds.length).toBeGreaterThan(0);
    expect(bus.escalation).toBeDefined();
  });

  it('"how early" for a domestic flight leads with the published step that gives both figures', () => {
    const answer = ask('How early should I arrive for a domestic flight?', kul);
    expect(answer.intent).toBe('arrival-time');
    expect(first(answer).text).toMatch(/3 hours before an international flight and at least 2 hours before a domestic flight/);
    expect(first(answer).sourceIds.length).toBeGreaterThan(0);
  });

  it('writes the transfer answer with articles (A-28 hand-off)', () => {
    expect(ask('How do I get from Terminal 1 to Terminal 2?', kul).text).toMatch(/our sources list the train between Terminal 1 and Terminal 2 and the free shuttle bus/);
  });
});

/* ------------------------------------------------------------------------------------------
 * Round 4 (re-review 6.1.3 and 6.1.4, B-08): one answer for parking rates, an honest fallback,
 * access qualifiers and a named airline in both languages, template grammar, notice labels
 * --------------------------------------------------------------------------------------- */

describe('round 4: fallback, access qualifiers, named airline, grammar (6.1.4)', () => {
  const kul = { airport: 'kul' } as const;
  const officialContact = (knowledge: ConciergeKnowledge) => {
    const airport = knowledge.airports.find((item) => item.slug === 'kul');
    return (airport && airport.contacts.length > 0 ? airport.contacts : knowledge.groupContacts)[0];
  };

  it('says plainly it cannot answer, and names the official contact from the content (EN and MS)', () => {
    // Round 6, intended change: the weather is outside what the concierge covers and no longer
    // goes to the airport's support line (tested below); these airport questions still do.
    for (const [question, lang] of [
      ['Can I bring durian in my hand luggage?', 'en'],
      ['Bolehkah saya bawa durian dalam beg tangan?', 'ms'],
    ] as const) {
      const answer = ask(question, kul, lang);
      const contact = officialContact(lang === 'ms' ? ms : en);
      expect(answer.intent, question).toBe('unknown');
      // Round 13 (fifth review): "our sourced content", not "verified content".
    expect(answer.text, question).toMatch(lang === 'en' ? /^I can’t answer that from our sourced content\./ : /^Saya tidak dapat menjawabnya/);
      expect(answer.text, question).toContain(contact.value);
      // No loosely related cards dressed up as an answer (weather → rail fares, durian → power banks).
      expect(answer.statements, question).toEqual([]);
      expect(answer.cards, question).toEqual([]);
      expect(answer.escalation?.reason, question).toBe('missing');
      expect(answer.escalation?.contacts.map((item) => item.value), question).toContain(contact.value);
    }
  });

  it('a new question that names the same airport is not a follow-up of the last topic', () => {
    const first = ask('Where is the accessible toilet?', { airport: 'kul' });
    const weather = ask('What will the weather be like tomorrow at KLIA?', first.context);
    // Round 6, intended change: outside what it covers, rather than "I can't answer that".
    expect(weather.intent).toBe('out-of-scope');
    expect(weather.text).toMatch(/^I can’t give weather forecasts/);
    // An elliptical follow-up still keeps the topic.
    const parking = ask('How much does parking cost at KLIA?');
    expect(ask('And at Penang?', parking.context).intent).toBe('parking');
    expect(ask('Dan di Pulau Pinang?', parking.context, 'ms').intent).toBe('parking');
  });

  it('still answers a question a published item covers, leading with its answer', () => {
    const answer = ask('Can I bring a power bank?');
    expect(answer.statements[0]?.title).toBe('Can I bring a power bank?');
    expect(answer.text).toBe(answer.statements[0]?.text.split('. ')[0] + '.');
  });

  it('a wheelchair on a named airline leads with that airline, never the Calm Room or another airline’s rule (EN and MS)', () => {
    for (const [question, lang, context] of [
      ['I need a wheelchair at the gate, I fly AirAsia', 'en', kul],
      ['kerusi roda untuk penerbangan AirAsia di KLIA T2', 'ms', {}],
    ] as const) {
      const answer = ask(question, context, lang);
      expect(answer.intent, question).toBe('assistance');
      expect(answer.text, question).toMatch(lang === 'en' ? /^The assistance rules of AirAsia are not published in our sources\. Ask AirAsia/ : /^Peraturan bantuan AirAsia tidak diterbitkan dalam sumber kami\./);
      expect(answer.cards.some((card) => card.type === 'facility' && card.category === 'calm-room'), question).toBe(false);
      // Not Malaysia Airlines' 48-hour rule, which the reviewers found third in this answer.
      expect(answer.statements.some((statement) => /\b48 (?:hours|jam)\b/.test(statement.text)), question).toBe(false);
      expect(answer.escalation?.airline, question).toBe(true);
    }
  });

  it('a wheelchair on an airline with a published rule leads with the rule and its source', () => {
    const answer = ask('I need a wheelchair, I am flying Malaysia Airlines', kul);
    expect(answer.text).toMatch(/^Malaysia Airlines asks for assistance requests at least 48 hours before departure; later requests depend on availability\./);
    expect(answer.statements[0]?.sourceIds.length).toBeGreaterThan(0);
  });

  it('hidden disabilities still bring the calm room and the Butterfly Effect', () => {
    const answer = ask('Is there support for my autistic son at KLIA?', kul);
    expect(answer.cards.some((card) => card.type === 'facility' && (card.category === 'calm-room' || card.category === 'assistance'))).toBe(true);
  });

  it('"tandas OKU" and "accessible toilet" ask where the toilet is, and say it is not published, in natural grammar', () => {
    const malay = ask('Di mana tandas OKU berhampiran pintu C?', kul, 'ms');
    expect(malay.intent).toBe('facility');
    // Round 6, intended change: gate C is in Terminal 1, so the answer names the terminal.
    expect(malay.text).toBe('Lokasi tandas OKU di KLIA Terminal 1 belum diterbitkan dalam sumber kami.');
    const english = ask('Where is the accessible toilet?', kul);
    expect(english.text).toBe('Our sources do not publish where the accessible toilets are at KLIA yet.');
    expect(english.actions.some((action) => action.kind === 'link' && action.href === '/about-this-prototype#gaps-kul')).toBe(true);
    // Round 13 (fifth review): the floor plan publishes the smoking lounges, so the answer gives them
    // (it said "not published" while the plan listed them).
    const smoking = ask('Where can I smoke?', kul);
    expect(smoking.text).toMatch(/^Published for KLIA Terminal 1: Smoking lounge/);
    expect(smoking.cards.some((card) => card.type === 'place' && card.kind === 'smoking')).toBe(true);
  });

  it('every facility category has a "not published" phrase in both languages', () => {
    for (const category of Object.keys(en.labels.categories) as (keyof typeof conciergePageEn.facilityMissing)[]) {
      expect(conciergePageEn.facilityMissing[category], category).toBeTruthy();
      expect(conciergePageMs.facilityMissing[category], category).toBeTruthy();
    }
  });

  it('a lift question is a step-free question, answered honestly with the map', () => {
    const answer = ask('Is there a lift from arrivals to the train?', kul);
    expect(answer.intent).toBe('transport');
    expect(answer.text).toMatch(/^Step-free access for KLIA Ekspres and KLIA Transit is not published in our sources\./);
    expect(answer.actions.some((action) => action.kind === 'link' && action.href.startsWith('/kul/map'))).toBe(true);
  });

  it('never labels a notice "In effect" (the 2027 fare change read as if it had started)', () => {
    for (const [question, lang] of [
      ['How much is the KLIA Ekspres?', 'en'],
      ['Are there any notices?', 'en'],
      ['Berapa tambang KLIA Ekspres?', 'ms'],
      ['Ada notis?', 'ms'],
    ] as const) {
      const answer = ask(question, kul, lang);
      const titles = answer.statements.map((statement) => statement.title ?? '').join(' | ');
      expect(titles, question).not.toMatch(/In effect|Berkuat kuasa/);
      expect(titles, question).toMatch(/RM65 from 1 January 2027|RM65 mulai 1 Januari 2027/);
    }
  });
});

/* -------------------------------------------------------------------------------------------
 * Round 6 (third review, section 9.1 item 4): intents it cannot perform, "now" questions, leads
 * that answer, departing citizens, outside its scope, gate letters, business channels, parking.
 * --------------------------------------------------------------------------------------- */

describe('round 6: concierge intent and length (9.1 item 4)', () => {
  const kul = { airport: 'kul' } as const;
  const SUPPORT_LINE = '+60 3 8777 0000';
  const everyText = (answer: ConciergeAnswer) => [answer.text, ...answer.statements.map((item) => item.text), ...answer.limits].join(' ');

  it('"book me a taxi" says it cannot book and gives the official taxi coupon counter, with no booking promised (EN and MS)', () => {
    for (const [question, lang, context, lead] of [
      ['Can you book me a taxi?', 'en', kul, /^I can’t book a taxi for you\. Airport taxis are paid for by coupon at a counter before you ride\.$/],
      ['Book me a taxi to KL Sentral', 'en', {}, /^I can’t book a taxi for you\./],
      ['Boleh tempah teksi untuk saya?', 'ms', kul, /^Saya tidak boleh menempah teksi untuk anda\. Teksi lapangan terbang dibayar dengan kupon/],
    ] as const) {
      const answer = ask(question, context, lang);
      expect(answer.intent, question).toBe('cannot-do');
      expect(answer.text, question).toMatch(lead);
      expect(answer.cards[0], question).toMatchObject({ type: 'transport', id: 'kul-coupon-taxi' });
      expect(answer.cards.every((card) => card.type === 'transport' && card.id === 'kul-coupon-taxi'), question).toBe(true);
      expect(everyText(answer), question).not.toMatch(/\b(?:I have booked|booked for you|your booking is|telah ditempah)\b/i);
      expect(answer.escalation, question).toBeUndefined();
    }
    // A how-to question is not a request to act.
    expect(ask('How do I book a taxi?', kul).intent).not.toBe('cannot-do');
    expect(ask('Boleh saya tempah teksi di KLIA?', {}, 'ms').intent).not.toBe('cannot-do');
  });

  it('asked to book parking or a flight, it says it cannot, then points to the official place', () => {
    const parking = ask('Can you book parking for me at KLIA?');
    expect(parking.text).toMatch(/^I can’t book parking for you\. The parking page links to the official booking site/);
    expect(parking.cards.some((card) => card.type === 'car-park')).toBe(true);
    const flight = ask('Please book me a flight to Penang');
    expect(flight.intent).toBe('cannot-do');
    expect(flight.text).toBe('I can’t book or change flights for you. Your airline or travel agent can.');
    expect(flight.escalation).toBeUndefined();
  });

  it('"now" queue questions say there is no live queue data and give the demonstration estimates with their label (EN and MS)', () => {
    for (const [question, lang, context, checkpoint] of [
      ['What is the queue at immigration right now?', 'en', kul, /Immigration \(leaving\)/],
      ['How long is the security queue now at KLIA T1?', 'en', {}, /Security at Terminal 1, about \d+ min/],
      ['Berapa lama barisan imigresen sekarang di KLIA?', 'ms', {}, /Imigresen \(berlepas\)/],
      ['How long is the queue at immigration when I arrive at KLIA?', 'en', {}, /Immigration \(arriving\)/],
    ] as const) {
      const answer = ask(question, context, lang);
      expect(answer.intent, question).toBe('queue');
      expect(answer.text, question).toBe(lang === 'en' ? 'There is no live queue data yet. The waiting times we show are demonstration estimates, not measurements.' : 'Belum ada data barisan secara langsung. Masa menunggu yang kami paparkan ialah anggaran demonstrasi, bukan ukuran sebenar.');
      expect(answer.statements[0]?.provenance, question).toBe('demo');
      expect(answer.statements[0]?.text, question).toMatch(checkpoint);
      expect(answer.statements[0]?.text, question).toMatch(lang === 'en' ? /not measurements\.$/ : /bukan ukuran sebenar\.$/);
      expect(answer.demo, question).toBe(true);
      // The airport's support line cannot tell a queue either.
      expect(answer.escalation, question).toBeUndefined();
    }
  });

  it('"is it running now" answers from the status lines and says there is no live feed', () => {
    const answer = ask('Is the Aerotrain running now?', kul);
    expect(answer.intent).toBe('service-status');
    expect(answer.limits).toContain('We have no live operations feed yet: this comes from dated notices.');
  });

  it('leads with the answer, never "Here is what our sources say", when a detail follows (EN and MS)', () => {
    for (const [question, lang] of [
      ['How do I buy Fast Track?', 'en'],
      ['Where do I check in?', 'en'],
      ['I need a wheelchair at the airport', 'en'],
      ['My flight is delayed. What should I do?', 'en'],
      ['Can visitors use the autogate on arrival?', 'en'],
      ['Di mana saya daftar masuk?', 'ms'],
      ['Bagaimana membeli Fast Track?', 'ms'],
      ['Penerbangan saya lewat. Apa yang patut saya buat?', 'ms'],
    ] as const) {
      const answer = ask(question, kul, lang);
      expect(answer.statements.length, question).toBeGreaterThan(0);
      expect(answer.text, question).not.toMatch(/Here is what our sources say|Ini yang dinyatakan oleh sumber kami|Inilah yang dinyatakan sumber kami/);
    }
    expect(ask('How do I buy Fast Track?', kul).text).toBe('Fast Track at KLIA: an optional service you book on a separate website, myairportfasttrack.com.');
    expect(ask('Where do I check in?', kul).text).toBe('The departure hall and check-in counters are on Level 5 of the Main Terminal Building.');
  });

  it('departure, citizen and older-traveller autogate questions lead with the departing-citizen card; arrival questions keep the arrival card (EN and MS)', () => {
    const departing = [
      ['Can my elderly mother use the autogate when leaving Malaysia?', 'en'],
      ['Can Malaysian citizens use the departure autogate?', 'en'],
      ['Bolehkah ibu saya yang warga emas guna autogate semasa berlepas?', 'ms'],
      ['Siapa boleh guna autogate berlepas di KLIA?', 'ms'],
      ['Warga Malaysia guna autogate semasa keluar negara?', 'ms'],
    ] as const;
    for (const [question, lang] of departing) {
      const answer = ask(question, kul, lang);
      expect(answer.intent, question).toBe('immigration');
      expect(answer.text, question).toMatch(lang === 'en' ? /^Our sources do not publish who may use the departure autogates/ : /^Sumber kami tidak menerbitkan siapa yang boleh menggunakan autogate berlepas/);
      expect(answer.statements[0]?.title, question).toMatch(/Leaving Malaysia|Meninggalkan Malaysia/);
      // Never the visitor autogates and the arrival card, which answer another question.
      expect(everyText(answer), question).not.toMatch(/MDAC|63 (?:countries|negara)/);
    }
    for (const [question, lang] of [
      ['Can visitors use the autogate on arrival?', 'en'],
      ['Bolehkah pelawat guna autogate semasa tiba?', 'ms'],
    ] as const) {
      const answer = ask(question, kul, lang);
      expect(answer.statements[0]?.title, question).toMatch(/Malaysia Digital Arrival Card|Kad Ketibaan Digital Malaysia/);
    }
  });

  it('keeps questions outside what it covers away from the airport support line (EN and MS)', () => {
    for (const [question, lang] of [
      ['What will the weather be like tomorrow at KLIA?', 'en'],
      ['What will the weather be like tomorrow?', 'en'],
      ['Bagaimana cuaca esok di KLIA?', 'ms'],
      ['Tell me a joke', 'en'],
    ] as const) {
      const answer = ask(question, {}, lang);
      expect(answer.intent, question).toBe('out-of-scope');
      expect(answer.escalation, question).toBeUndefined();
      expect(answer.text, question).not.toContain(SUPPORT_LINE);
      expect(answer.cards, question).toEqual([]);
    }
    // An airport topic with weather in it keeps its topic.
    expect(ask('Will the rain delay my flight?', kul).intent).toBe('flight-delay');
  });

  it('infers KLIA from a gate letter only KLIA has, and its terminal', () => {
    const eat = ask('Where can I eat near gate C?');
    expect(eat.clarify).toBeUndefined();
    expect(eat.context).toMatchObject({ airport: 'kul', terminal: 'T1' });
    const toilet = ask('Where is the accessible toilet near gate C?');
    expect(toilet.text).toBe('Our sources do not publish where the accessible toilets are at KLIA Terminal 1 yet.');
    // A letter no airport publishes still asks which airport.
    expect(ask('Where is the prayer room near gate Z?').clarify).toBeDefined();
  });

  it('says when a dedicated business channel is not published, with the group contacts and the business page (EN and MS)', () => {
    for (const [question, lang, topic] of [
      ['Advertising space at KLIA?', 'en', 'advertising'],
      ['How do I rent retail space at KLIA?', 'en', 'commercial and retail space'],
      ['How do I become a supplier to Malaysia Airports?', 'en', 'procurement and tender'],
      ['Bagaimana untuk mengiklan di KLIA?', 'ms', 'pengiklanan'],
    ] as const) {
      const answer = ask(question, {}, lang);
      expect(answer.intent, question).toBe('business');
      expect(answer.text, question).toContain(topic);
      expect(answer.text, question).toMatch(lang === 'en' ? /^A dedicated channel for .+ enquiries is not published in our sources\./ : /^Saluran khusus untuk pertanyaan .+ tidak diterbitkan dalam sumber kami\./);
      expect(answer.actions.some((action) => action.kind === 'link' && action.href === '/corporate/business'), question).toBe(true);
      expect(answer.escalation?.contacts.map((contact) => contact.value), question).toEqual((lang === 'ms' ? ms : en).groupContacts.map((contact) => contact.value));
    }
  });

  it('a stay of days gets the upper bound from the daily maximum, and quoted prices carry "not verified"', () => {
    const answer = ask('How much is parking for 3 days at the long term car park?', kul);
    // formatCurrency puts a no-break space after "RM".
    expect(answer.text).toMatch(/^For 3 days, at most RM\s96 at Long Term Car Park \(LTCP\), from the daily maximum in our sources\. Rates not verified\.$/);
    const longStay = answer.statements.find((statement) => /more than a day/.test(statement.title ?? ''));
    expect(longStay?.text).toMatch(/costs at most RM32 a day from 1 May 2026/);
    expect(longStay?.text).toMatch(/Rates not verified: our sources give a daily maximum of RM\s32/);
    const malay = ask('Berapa kos parkir 3 hari di KLIA?', kul, 'ms');
    expect(malay.text).toMatch(/^Untuk 3 hari, paling banyak RM\s96 di Tempat Letak Kereta Jangka Panjang/);
  });
});
