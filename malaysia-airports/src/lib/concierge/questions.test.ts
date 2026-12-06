/**
 * Round 13 (fifth review): a 40-question regression set, 20 in English and 20 in Malay, with the
 * facts each answer must lead with. It holds every question the three fifth-review panellists
 * found wrong (places the floor plans publish, lifts, gate C12, language, pets, leadership,
 * the queue label), and the place-agreement check: the concierge, site search and the floor
 * plans give the same location for every published place.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { getAirportContent, type Lang } from '@/content';
import { createSearchIndex, searchAll } from '@/lib/search/engine';
import { placeMatchName, type PlaceRecord } from '@/lib/search/place-query';
import { answerQuestion } from './engine';
import { buildConciergeKnowledge } from './knowledge.server';
import type { ConciergeAnswer, ConciergeContext, ConciergeKnowledge, PlaceCard } from './types';

/** A Kuala Lumpur morning, 09:00 (the engine never reads the clock). */
const MORNING = Date.parse('2026-12-07T09:00:00+08:00');
/** 02:00 in Kuala Lumpur: Caring Pharmacy (07:00 to 23:00) is closed. */
const NIGHT = Date.parse('2026-12-07T02:00:00+08:00');

let en: ConciergeKnowledge;
let ms: ConciergeKnowledge;

beforeAll(() => {
  en = buildConciergeKnowledge('en');
  ms = buildConciergeKnowledge('ms');
});

function ask(question: string, lang: Lang, context: ConciergeContext = {}, clock = MORNING): ConciergeAnswer {
  return answerQuestion({ question, lang, context }, { knowledge: lang === 'ms' ? ms : en, now: MORNING, clock });
}

const placeCards = (answer: ConciergeAnswer): PlaceCard[] => answer.cards.filter((card): card is PlaceCard => card.type === 'place');
/** The lead line and the first statement: what a phone shows first. */
const lead = (answer: ConciergeAnswer): string => `${answer.text} ${answer.statements[0]?.text ?? ''}`;
const NOT_PUBLISHED = /not publish|do not publish|belum diterbitkan|tidak diterbitkan dalam sumber/i;

interface Case {
  question: string;
  lang: Lang;
  context?: ConciergeContext;
  intent?: string;
  /** The answer's language (the question's, not the page's). */
  answerLang?: Lang;
  /** Every pattern must be in the lead line or the first statement. */
  leads?: RegExp[];
  /** The first place card's lot or name. */
  firstCard?: RegExp;
  check?: (answer: ConciergeAnswer) => void;
}

const KUL: ConciergeContext = { airport: 'kul' };
const T1: ConciergeContext = { airport: 'kul', terminal: 'T1' };

const ENGLISH: Case[] = [
  { question: 'Where is Caring Pharmacy?', lang: 'en', intent: 'place', leads: [/Caring Pharmacy/, /S2-3-A42/, /after security/, /07:00 to 23:00/, /open now/], check: (a) => expect(placeCards(a)[0]?.mapHref).toContain('poi=caring-pharmacy-s2-3-a42') },
  { question: 'Is there a pharmacy in klia2?', lang: 'en', leads: [/Caring Pharmacy/, /KLIA Terminal 2/, /S2-3-A42/] },
  { question: 'Where can I change money at klia2?', lang: 'en', leads: [/Terminal 2/], firstCard: /Travelex|Global Exchange|CIMB|Maybank|RHB|BIMB|Bank/i },
  { question: 'Where can I buy a SIM card at klia2?', lang: 'en', leads: [/Terminal 2/], check: (a) => expect(placeCards(a)[0]?.kind).toBe('sim') },
  { question: 'Where is Kapten Batik?', lang: 'en', intent: 'place', leads: [/Kapten Batik/, /SAT-P-A10/, /06:00 to 00:00/] },
  { question: 'Where is McCafe in KLIA Terminal 1?', lang: 'en', intent: 'place', leads: [/McCafé/, /MTB-5-L29/, /before security/] },
  { question: 'What time does Burger King in Terminal 1 open?', lang: 'en', intent: 'place', leads: [/Burger King/, /KLIA Terminal 1/] },
  { question: 'Is there a Starbucks after security at KLIA Terminal 1?', lang: 'en', intent: 'place', leads: [/Starbucks/, /after security/], check: (a) => expect(placeCards(a).every((card) => card.zone === 'airside')).toBe(true) },
  { question: 'Is there a Starbucks near gate C?', lang: 'en', intent: 'place', leads: [/Starbucks/, /Satellite Building/], firstCard: /SAT-M-A20/, check: (a) => expect(placeCards(a)[0]?.nearGate).toMatch(/Gate C area \(estimated\)/) },
  {
    question: 'Where can I eat near gate P16 at klia2?',
    lang: 'en',
    intent: 'dining',
    leads: [/Near gate P16 at KLIA Terminal 2/],
    check: (a) => {
      expect(a.statements.some((item) => item.provenance === 'estimated' && /gate P16/.test(item.text))).toBe(true);
      expect(placeCards(a)[0]?.nearGate).toBe('Gate P area (estimated)');
      expect(a.text).not.toMatch(NOT_PUBLISHED);
    },
  },
  { question: 'Where can I eat at klia2?', lang: 'en', intent: 'dining', leads: [/Food and drink published for KLIA Terminal 2/], check: (a) => expect(placeCards(a).length).toBe(2) },
  { question: 'Where can I eat at the satellite building?', lang: 'en', context: T1, intent: 'dining', check: (a) => expect(placeCards(a).every((card) => /Satellite/.test(card.location))).toBe(true) },
  {
    question: 'Where is the nearest lift to gate C?',
    lang: 'en',
    intent: 'lift',
    leads: [/Lift positions are not published/, /step-free/],
    check: (a) => expect(a.actions.some((action) => action.kind === 'link' && /sf=1/.test(action.href) && /gate=C/.test(action.href))).toBe(true),
  },
  { question: 'Where is gate C12?', lang: 'en', intent: 'gate', leads: [/^Gate C12 is in the Satellite Building, KLIA Terminal 1\./], check: (a) => expect(a.statements.some((item) => /Aerotrain/i.test(item.text)) || a.cards.some((card) => card.type === 'transport')).toBe(true) },
  { question: 'Can I bring my cat on the plane?', lang: 'en', intent: 'airline-policy', leads: [/airline sets the rules for pets/], check: (a) => expect(a.escalation?.airline && a.escalation.contacts.length === 0).toBe(true) },
  { question: 'What is the baggage allowance on my flight?', lang: 'en', intent: 'airline-policy', leads: [/baggage allowances/] },
  { question: 'Who is the managing director?', lang: 'en', intent: 'leadership', leads: [/Dato’ Mohd Izani Ghani is the Managing Director of Malaysia Airports, appointed on 1 August 2024\./] },
  { question: 'What is the queue at immigration right now?', lang: 'en', context: KUL, intent: 'queue', check: (a) => expect(a.demoKind).toBe('queue') },
  { question: 'Which pharmacy is open now at klia2?', lang: 'en', leads: [/Caring Pharmacy/, /open now by the published hours/] },
  { question: 'Where can I eat after security in KLIA Terminal 1?', lang: 'en', intent: 'dining', check: (a) => expect(placeCards(a).length > 0 && placeCards(a).every((card) => card.zone === 'airside')).toBe(true) },
];

const MALAY: Case[] = [
  { question: 'Di mana Caring Pharmacy?', lang: 'ms', intent: 'place', leads: [/Caring Pharmacy terletak di KLIA Terminal 2/, /S2-3-A42/, /selepas pemeriksaan keselamatan/, /07:00 hingga 23:00/] },
  { question: 'Di mana farmasi di KLIA Terminal 2?', lang: 'ms', leads: [/Caring Pharmacy/, /S2-3-A42/] },
  { question: 'Pengurup wang di klia2', lang: 'ms', leads: [/Terminal 2/], firstCard: /Travelex|Global Exchange|CIMB|Maybank|RHB|BIMB|Bank/i },
  { question: 'Di mana saya boleh beli kad SIM di klia2?', lang: 'ms', leads: [/Terminal 2/], check: (a) => expect(placeCards(a)[0]?.kind).toBe('sim') },
  { question: 'Di mana Kapten Batik?', lang: 'ms', intent: 'place', leads: [/Kapten Batik terletak di KLIA Terminal 1/, /SAT-P-A10/, /06:00 hingga 00:00/] },
  { question: 'Di mana McCafe di KLIA Terminal 1?', lang: 'ms', intent: 'place', leads: [/MTB-5-L29/, /sebelum pemeriksaan keselamatan/] },
  { question: 'Pukul berapa Burger King di Terminal 1 dibuka?', lang: 'ms', intent: 'place', leads: [/Burger King terletak di KLIA Terminal 1/] },
  { question: 'Adakah Starbucks selepas pemeriksaan keselamatan di KLIA Terminal 1?', lang: 'ms', intent: 'place', check: (a) => expect(placeCards(a).every((card) => card.zone === 'airside')).toBe(true) },
  { question: 'Adakah Starbucks berhampiran pintu C?', lang: 'ms', intent: 'place', firstCard: /SAT-M-A20/ },
  { question: 'Di mana saya boleh makan berhampiran pintu P16 di klia2?', lang: 'ms', intent: 'dining', leads: [/Berhampiran pintu P16 di KLIA Terminal 2/], check: (a) => expect(placeCards(a)[0]?.nearGate).toBe('Kawasan pintu P (anggaran)') },
  { question: 'Di mana boleh makan di klia2?', lang: 'ms', intent: 'dining', leads: [/KLIA Terminal 2/] },
  { question: 'Di mana tempat makan di bangunan satelit?', lang: 'ms', context: T1, intent: 'dining', check: (a) => expect(placeCards(a).every((card) => /Satelit/.test(card.location))).toBe(true) },
  { question: 'Adakah lif di pintu C?', lang: 'ms', intent: 'lift', leads: [/Kedudukan lif tidak diterbitkan/, /tanpa tangga/] },
  { question: 'Di mana pintu C12?', lang: 'ms', intent: 'gate', leads: [/^Pintu C12 terletak di Bangunan Satelit/] },
  { question: 'Boleh saya bawa kucing saya dalam pesawat?', lang: 'ms', intent: 'airline-policy', leads: [/Syarikat penerbangan anda yang menetapkan peraturan/] },
  { question: 'Siapa Pengarah Urusan Malaysia Airports?', lang: 'ms', intent: 'leadership', leads: [/Dato’ Mohd Izani Ghani ialah Pengarah Urusan Malaysia Airports/] },
  // Asked on the English page: answered in Malay (fifth review, all three panellists).
  { question: 'Di mana surau di KLIA?', lang: 'en', context: KUL, answerLang: 'ms', check: (a) => expect(a.text).not.toMatch(/\b(the|is|are|published for)\b/i) },
  { question: 'Berapa lama barisan di imigresen sekarang?', lang: 'ms', context: KUL, intent: 'queue', check: (a) => expect(a.demoKind).toBe('queue') },
  { question: 'Farmasi mana yang dibuka sekarang di klia2?', lang: 'ms', leads: [/Caring Pharmacy/, /dibuka sekarang mengikut waktu yang diterbitkan/] },
  { question: 'Siapa pengerusi Malaysia Airports?', lang: 'ms', intent: 'leadership', leads: [/Tan Sri \(Dr\) Azmil Khalid ialah Pengerusi Malaysia Airports/] },
];

function run(item: Case): void {
  const answer = ask(item.question, item.lang, item.context);
  const shown = `${item.question} → ${lead(answer)}`;
  if (item.intent) expect(answer.intent, shown).toBe(item.intent);
  expect(answer.lang, shown).toBe(item.answerLang ?? item.lang);
  for (const pattern of item.leads ?? []) expect(lead(answer), shown).toMatch(pattern);
  // No surface may say "not published" for a place a plan publishes, and none says "verified content".
  expect(answer.text, shown).not.toMatch(/verified content|kandungan yang disahkan/);
  if (item.firstCard) {
    const first = placeCards(answer)[0];
    expect(first, shown).toBeTruthy();
    expect(`${first?.name} ${first?.location}`, shown).toMatch(item.firstCard);
  }
  // At most one lead line and two cards on a phone: place answers carry two cards at most.
  expect(placeCards(answer).length, shown).toBeLessThanOrEqual(2);
  // One terminal per answer.
  expect(new Set(placeCards(answer).map((card) => card.place)).size, shown).toBeLessThanOrEqual(1);
  item.check?.(answer);
}

describe('round 13: forty questions (fifth review)', () => {
  it('has 20 English and 20 Malay questions', () => {
    expect(ENGLISH).toHaveLength(20);
    expect(MALAY).toHaveLength(20);
  });
  for (const item of ENGLISH) it(`EN: ${item.question}`, () => run(item));
  for (const item of MALAY) it(`MS: ${item.question}`, () => run(item));

  it('keeps one terminal per answer after a Terminal 2 turn ("Di mana tandas OKU di KLIA?")', () => {
    const answer = ask('Di mana tandas OKU di KLIA?', 'ms', { airport: 'kul', terminal: 'T2' });
    const places = answer.cards.flatMap((card) => ('place' in card && card.type !== 'flight' ? [card.place] : []));
    expect(places.every((place) => !/Terminal 1/.test(place)), places.join(', ')).toBe(true);
  });

  it('reads opening hours on the page clock: closed at 02:00, open at 09:00', () => {
    const night = ask('Where is Caring Pharmacy?', 'en', {}, NIGHT);
    expect(night.text).toMatch(/closed now by the published hours/);
    expect(placeCards(night)[0]?.openNow).toBe(false);
    expect(placeCards(ask('Where is Caring Pharmacy?', 'en'))[0]?.openNow).toBe(true);
  });

  it('never says "not published" for a category a floor plan publishes in that terminal', () => {
    const phrases: Partial<Record<string, string>> = {
      pharmacy: 'pharmacy', 'money-changer': 'money changer', sim: 'sim card', atm: 'atm', clinic: 'clinic', 'prayer-room': 'prayer room',
      'nursing-room': 'nursing room', shower: 'shower', charging: 'charging', smoking: 'smoking room', information: 'information counter', 'calm-room': 'calm room',
    };
    let asked = 0;
    for (const terminal of ['T1', 'T2'] as const) {
      const kinds = new Set(en.places.filter((place) => place.airport === 'kul' && place.terminal === terminal).map((place) => place.kind));
      for (const kind of kinds) {
        const words = phrases[kind];
        if (!words) continue;
        asked += 1;
        const answer = ask(`Where is the ${words} in KLIA Terminal ${terminal.slice(1)}?`, 'en');
        expect(answer.text, `${kind} ${terminal}: ${answer.text}`).not.toMatch(NOT_PUBLISHED);
      }
    }
    expect(asked).toBeGreaterThan(10);
  });
});

describe('round 13: the concierge, site search and the floor plans agree on every published place', () => {
  it('gives each place the location its plan publishes, in both languages', () => {
    const places = en.places.filter((place) => place.kind !== 'gate');
    expect(places.length).toBeGreaterThan(300);
    const index = createSearchIndex(en.searchDocs);
    for (const place of places) {
      // The plan.
      const map = getAirportContent(place.airport)?.maps.find((item) => item.id === place.map);
      const source = map?.pois.find((poi) => poi.id === place.id) ?? map?.unplaced?.find((item) => item.id === place.id);
      expect(source?.location?.en ?? source?.name.en, place.id).toBe(place.location.en);

      // The concierge, asked by name (and lot, where a brand has several outlets).
      const lot = place.lots?.[0];
      const question = `Where is ${place.name.en}${lot && !place.name.en.includes(lot) ? ` ${lot}` : ''}?`;
      const answer = ask(question, 'en', { airport: place.airport, terminal: place.terminal });
      const cards = placeCards(answer);
      const same = en.places.filter((item) => item.terminal === place.terminal && placeMatchName(item) === placeMatchName(place) && (!lot || item.lots?.includes(lot)));
      expect(cards.some((card) => same.some((item) => card.id === `${item.map}:${item.id}`)), `${question} → ${answer.text}`).toBe(true);
      for (const card of cards) {
        const record = en.places.find((item) => `${item.map}:${item.id}` === card.id) as PlaceRecord;
        expect(card.location, card.id).toBe(record.location.en);
      }
      if (same.length === 1) expect(answer.text, question).toContain(place.location.en);

      // Site search, by the same name: the place's own result, with its lot or location.
      const hits = searchAll(index, place.name.en, { airport: place.airport, limit: 50 }).groups.flatMap((group) => group.hits);
      const hit = hits.find((item) => item.type === 'place' && (item.href.includes(`poi=${encodeURIComponent(place.id)}`) || item.id === `place:${place.map}:listed:${place.id}` || (lot !== undefined && item.summary.includes(lot) && item.id.startsWith(`place:${place.map}:`))));
      const ref = map?.pois.find((poi) => poi.id === place.id)?.ref;
      if (!hit && ref) {
        // A place that stands for a content record (the Lost and Found Centre) is found through that record.
        expect(hits.some((item) => item.id === `${ref.type === 'car-park' ? 'parking' : ref.type}:${ref.id}`), `search ${place.name.en} → ${ref.type}:${ref.id}`).toBe(true);
      } else if (!hit && place.drawn) {
        // A brand with more lots than a summary lists: its result is the brand's, on the same plan.
        expect(hits.some((item) => item.type === 'place' && item.id.startsWith(`place:${place.map}:plan:`)), `search ${place.name.en}`).toBe(true);
      } else {
        expect(hit, `search ${place.name.en}`).toBeTruthy();
        const group = en.places.filter((item) => item.map === place.map && item.drawn === place.drawn && placeMatchName(item) === placeMatchName(place));
        if (hit && !lot && group.length === 1) expect(hit.summary, place.id).toContain(place.location.en.slice(0, 40));
      }
    }
  });

  it('answers a Malay question with the same location in Malay', () => {
    const caring = ms.places.find((place) => place.id === 'caring-pharmacy-s2-3-a42') as PlaceRecord;
    const answer = ask('Di mana Caring Pharmacy?', 'ms');
    expect(answer.text).toContain(caring.location.ms ?? '');
    const index = createSearchIndex(ms.searchDocs);
    const hit = searchAll(index, 'Caring Pharmacy', { airport: 'kul' }).groups.flatMap((group) => group.hits).find((item) => item.type === 'place');
    expect(hit?.summary).toContain(caring.location.ms ?? '');
  });
});

/** Review six (business, design and inclusion lenses): questions the concierge got wrong on build 2. */
const outletCards = (answer: ConciergeAnswer) => answer.cards.filter((card) => card.type === 'outlet');
const inTerminal2 = (answer: ConciergeAnswer) => {
  expect(placeCards(answer).length, answer.text).toBeGreaterThan(0);
  expect(placeCards(answer).every((card) => card.place === 'KLIA Terminal 2'), placeCards(answer).map((card) => card.place).join(', ')).toBe(true);
};
const REVIEW_SIX: Case[] = [
  // (a) Halal at klia2: the directory's places to eat, and halal status published for some outlets only.
  { question: 'Is there halal food at klia2?', lang: 'en', intent: 'dining', leads: [/Halal status is published for only some outlets, none of them in KLIA Terminal 2/, /Food and drink published for KLIA Terminal 2/], check: inTerminal2 },
  { question: 'Is there halal food after security at klia2?', lang: 'en', intent: 'dining', leads: [/only some outlets/], check: (a) => expect(placeCards(a).every((card) => card.zone === 'airside')).toBe(true) },
  { question: 'Ada makanan halal di klia2?', lang: 'ms', intent: 'dining', leads: [/Status halal diterbitkan untuk sebahagian kedai sahaja, tiada satu pun di KLIA Terminal 2/, /Makanan dan minuman yang diterbitkan untuk KLIA Terminal 2/], check: inTerminal2 },
  // (b) Halal near gate P16: the gate's terminal (Terminal 2), ranked by the gate's area.
  { question: 'Is there halal food near gate P16?', lang: 'en', context: KUL, intent: 'dining', leads: [/none of them in KLIA Terminal 2/, /Near gate P16 at KLIA Terminal 2/], check: (a) => { inTerminal2(a); expect(placeCards(a)[0]?.nearGate).toBe('Gate P area (estimated)'); expect(outletCards(a)).toEqual([]); } },
  { question: 'Ada makanan halal berhampiran pintu P16?', lang: 'ms', context: KUL, intent: 'dining', leads: [/Berhampiran pintu P16 di KLIA Terminal 2/], check: inTerminal2 },
  // (c) PAUL Le Cafe's halal card reads its listing record's lot, not "Not published".
  {
    question: 'Is there halal food in KLIA Terminal 1?',
    lang: 'en',
    intent: 'dining',
    leads: [/Halal certification is published for PAUL Le Cafe in KLIA Terminal 1/],
    check: (a) => {
      const card = outletCards(a)[0];
      expect(card?.type === 'outlet' && card.halal).toBe('certified');
      expect(card?.type === 'outlet' && card.location).toMatch(/SAT-M-A17/);
    },
  },
  { question: 'Ada makanan halal di KLIA Terminal 1?', lang: 'ms', intent: 'dining', leads: [/Pensijilan halal diterbitkan untuk PAUL Le Cafe di KLIA Terminal 1/], check: (a) => expect(outletCards(a)[0]?.type === 'outlet' && outletCards(a)[0]).toMatchObject({ location: expect.stringMatching(/SAT-M-A17/) }) },
  // (d) Who runs Malaysia Airports: its leadership, not the feedback website.
  { question: 'Who runs Malaysia Airports?', lang: 'en', intent: 'leadership', leads: [/^Dato’ Mohd Izani Ghani is the Managing Director of Malaysia Airports/], check: (a) => expect(a.text).not.toMatch(/feedback/i) },
  { question: 'Siapa yang menguruskan Malaysia Airports?', lang: 'ms', intent: 'leadership', leads: [/^Dato’ Mohd Izani Ghani ialah Pengarah Urusan Malaysia Airports/] },
  // (e) "Kedai ubat" and "ubat" are a pharmacy in Malay.
  { question: 'Ada kedai ubat di klia2?', lang: 'ms', intent: 'facility', leads: [/Caring Pharmacy terletak di KLIA Terminal 2/, /S2-3-A42/] },
  { question: 'Ubat sakit kepala boleh beli di mana di klia2?', lang: 'ms', intent: 'facility', leads: [/Caring Pharmacy/, /S2-3-A42/] },
  // (f) Power banks are the airline's rule, in English as in Malay.
  { question: 'Can I take my power bank on the plane?', lang: 'en', intent: 'airline-policy', leads: [/Malaysia Airlines/], check: (a) => { expect(a.escalation?.airline).toBe(true); expect(a.escalation?.contacts).toEqual([]); expect(a.statements.some((item) => /Other airlines set their own rules/.test(item.text))).toBe(true); } },
  { question: 'Boleh saya bawa power bank dalam pesawat?', lang: 'ms', intent: 'airline-policy', leads: [/Malaysia Airlines/], check: (a) => expect(a.escalation?.airline).toBe(true) },
];

describe('review six: halal, the gate’s terminal, leadership, "kedai ubat", power banks', () => {
  for (const item of REVIEW_SIX) it(`${item.lang.toUpperCase()}: ${item.question}`, () => run(item));

  it('still answers carrying medicine as a baggage question, and charging a power bank as a facility', () => {
    expect(ask('Boleh bawa ubat dalam beg kabin?', 'ms').intent).not.toBe('facility');
    const charging = ask('Where can I charge my power bank at KLIA?', 'en');
    expect(charging.intent).toBe('facility');
    expect(placeCards(charging)[0]?.kind).toBe('charging');
  });
});

describe('verification, round 13: names that are words, and names of another airport', () => {
  it('"on time" asks about a flight, not the watch shop "Time"', () => {
    for (const question of ['Is my flight on time?', 'Is AK6336 on time?', 'What time is boarding?']) {
      const answer = ask(question, 'en', { airport: 'kul' });
      expect(answer.intent, question).not.toBe('place');
      expect(placeCards(answer).some((card) => card.name === 'Time'), question).toBe(false);
    }
    // The shop is still found by its name.
    expect(placeCards(ask('Where is Time in KLIA Terminal 1?', 'en'))[0]?.name).toBe('Time');
  });

  it('a name only another airport publishes does not answer for the airport asked about', () => {
    for (const [question, lang] of [
      ['Is there a shower facility at klia2?', 'en'],
      ['Where is Shower facility in KLIA Terminal 2?', 'en'],
    ] as const) {
      const answer = ask(question, lang, { airport: 'kul', terminal: 'T2' });
      expect(answer.text, question).not.toMatch(/Penang|Pulau Pinang/);
      expect(answer.text, question).toMatch(/KLIA Terminal 2/);
    }
  });
});

/**
 * Follow-ups after the polish check (verification R13P-5, items 1 and 4): another company's
 * leaders, charging a power bank before a flight, and a place asked for in a terminal without one.
 */
describe('polish check follow-ups: other companies’ leaders, charging, the other terminal', () => {
  const OTHER_COMPANY = /^I cover Malaysia Airports’ own leadership only, so I cannot say who leads /;
  const OTHER_COMPANY_MS = /^Saya hanya merangkumi kepimpinan Malaysia Airports sendiri, jadi saya tidak dapat menyatakan siapa yang memimpin /;
  /** No Malaysia Airports leader's name anywhere in the answer. */
  const namesNoOne = (answer: ConciergeAnswer) => {
    const shown = JSON.stringify([answer.text, answer.statements, answer.cards, answer.actions]);
    for (const leader of en.leaders) expect(shown, `${answer.question}: ${leader.name}`).not.toContain(leader.name);
  };

  for (const [question, lang, company] of [
    ['Who is the CEO of AirAsia?', 'en', 'AirAsia'],
    ['Who is the CEO of Batik Air?', 'en', 'Batik Air'],
    ['Who is the managing director of AirAsia?', 'en', 'AirAsia'],
    ['Who is the chairman of Malaysia Airlines?', 'en', 'Malaysia Airlines'],
    ['Siapa CEO AirAsia?', 'ms', 'AirAsia'],
    ['Siapa pengerusi Malaysia Airlines?', 'ms', 'Malaysia Airlines'],
    ['Siapa Pengarah Urusan Batik Air?', 'ms', 'Batik Air'],
    // Any named airline or other company, in any of the usual word orders.
    ['Who is the CEO of Grab?', 'en', 'Grab'],
    ['Who is the chairman of Maybank?', 'en', 'Maybank'],
    ['Who runs AirAsia?', 'en', 'AirAsia'],
    ['Who is AirAsia’s CEO?', 'en', 'AirAsia'],
    ['Who is the Emirates CEO?', 'en', 'Emirates'],
    ['Siapa ketua pegawai eksekutif syarikat penerbangan Firefly?', 'ms', 'Firefly'],
    ['siapa ceo grab', 'ms', 'Grab'],
  ] as const) {
    it(`${lang.toUpperCase()}: "${question}" names no one from Malaysia Airports`, () => {
      const answer = ask(question, lang);
      expect(answer.intent).toBe('leadership');
      expect(answer.lang).toBe(lang);
      expect(answer.text).toMatch(lang === 'en' ? OTHER_COMPANY : OTHER_COMPANY_MS);
      expect(answer.text).toContain(company);
      expect(answer.statements.every((item) => item.provenance === 'suggestion')).toBe(true);
      // Not sent to Malaysia Airports' support line either: the company itself names its leaders.
      expect(answer.escalation).toBeUndefined();
      namesNoOne(answer);
    });
  }

  it('keeps Malaysia Airports’ leadership for its own name, MAHB, the board, KLIA, or no company named', () => {
    const MD = /^Dato’ Mohd Izani Ghani (is the Managing Director|ialah Pengarah Urusan) of Malaysia Airports|^Dato’ Mohd Izani Ghani ialah Pengarah Urusan Malaysia Airports/;
    for (const [question, lang, lead] of [
      ['Who is the CEO?', 'en', MD],
      ['Who is the CEO of Malaysia Airports?', 'en', MD],
      ['Who is the CEO of MAHB?', 'en', MD],
      ['Who is the Malaysia Airports CEO?', 'en', MD],
      ['Who leads MAHB?', 'en', MD],
      ['Who runs Malaysia Airports?', 'en', MD],
      ['Who is the CEO of KLIA?', 'en', MD],
      ['Siapa CEO Malaysia Airports?', 'ms', MD],
      ['Siapa CEO sekarang?', 'ms', MD],
      ['Who is the managing director?', 'en', MD],
      ['Who is the chairman of the board?', 'en', /^Tan Sri \(Dr\) Azmil Khalid is the Chairman of Malaysia Airports/],
      ['Who is the chairman of Malaysia Airports Holdings Berhad?', 'en', /^Tan Sri \(Dr\) Azmil Khalid is the Chairman of Malaysia Airports/],
      ['Siapa pengerusi Malaysia Airports?', 'ms', /^Tan Sri \(Dr\) Azmil Khalid ialah Pengerusi Malaysia Airports/],
      ['Who is the chief financial officer?', 'en', /^Zeid Abdul Razak is the Chief Financial Officer of Malaysia Airports/],
    ] as const) {
      const answer = ask(question, lang);
      expect(answer.intent, question).toBe('leadership');
      expect(answer.text, question).toMatch(lead);
    }
    // Not a leadership question at all.
    expect(ask('Who runs the airport taxi service at KLIA?', 'en').intent).toBe('transport');
  });

  for (const [question, lang, context] of [
    ['Where can I charge my power bank before my flight at KLIA?', 'en', {}],
    ['Where can I plug in my power bank before my flight?', 'en', KUL],
    ['Is there a socket to charge my power bank before boarding?', 'en', KUL],
    ['Where can I plug in my laptop?', 'en', KUL],
    ['Di mana boleh cas power bank sebelum penerbangan di klia2?', 'ms', {}],
  ] as const) {
    it(`${lang.toUpperCase()}: "${question}" gives the charging stations, not the airline's rule`, () => {
      const answer = ask(question, lang, context);
      expect(answer.intent).toBe('facility');
      expect(placeCards(answer)[0]?.kind).toBe('charging');
      expect(answer.escalation?.airline).not.toBe(true);
    });
  }

  it('keeps taking, packing or using a power bank on board as the airline’s rule, and medicine in a cabin bag as baggage', () => {
    for (const [question, lang] of [
      ['Can I take my power bank on the plane?', 'en'],
      ['Is a power bank allowed on board?', 'en'],
      ['Can I bring a power bank in my checked luggage?', 'en'],
      ['Can I charge my power bank on the plane?', 'en'],
      ['Boleh saya bawa power bank dalam pesawat?', 'ms'],
      ['Bolehkah saya cas power bank dalam pesawat?', 'ms'],
    ] as const) {
      const answer = ask(question, lang);
      expect(answer.intent, question).toBe('airline-policy');
      expect(answer.escalation?.airline, question).toBe(true);
      expect(lead(answer), question).toMatch(/Malaysia Airlines/);
    }
    const medicine = ask('Boleh bawa ubat dalam beg kabin?', 'ms');
    expect(medicine.intent).not.toBe('facility');
    expect(medicine.statements.some((item) => /Ubat dibenarkan dalam bagasi kabin/.test(item.text))).toBe(true);
    // "Charge" as a fee stays with its topic.
    expect(ask('Will the car park charge my card twice?', 'en').intent).toBe('parking');
  });

  for (const [question, lang, opening] of [
    ['Where is the pharmacy in KLIA Terminal 1?', 'en', /^No pharmacy is published for KLIA Terminal 1\. Caring Pharmacy is in KLIA Terminal 2: .*S2-3-A42/],
    ['Di mana kedai ubat di KLIA Terminal 1?', 'ms', /^Tiada farmasi yang diterbitkan untuk KLIA Terminal 1\. Caring Pharmacy terletak di KLIA Terminal 2: .*S2-3-A42/],
    ['Di mana farmasi di KLIA Terminal 1?', 'ms', /^Tiada farmasi yang diterbitkan untuk KLIA Terminal 1\. Caring Pharmacy terletak di KLIA Terminal 2/],
    ['Where can I charge my phone in KLIA Terminal 1?', 'en', /^No charging point is published for KLIA Terminal 1\. Published for KLIA Terminal 2: Charging stations/],
    ['Where is the information counter in KLIA Terminal 2?', 'en', /^No information counter is published for KLIA Terminal 2\. Published for KLIA Terminal 1: /],
    ['Di mana kaunter pertanyaan di KLIA Terminal 2?', 'ms', /^Tiada kaunter pertanyaan yang diterbitkan untuk KLIA Terminal 2\. Diterbitkan untuk KLIA Terminal 1: /],
    ['Where is Caring Pharmacy in KLIA Terminal 1?', 'en', /^Caring Pharmacy is not in KLIA Terminal 1 in Malaysia Airports’ listing\. Caring Pharmacy is in KLIA Terminal 2/],
  ] as const) {
    it(`${lang.toUpperCase()}: "${question}" says the asked terminal has none published, then names the other`, () => {
      const answer = ask(question, lang);
      expect(answer.text).toMatch(opening);
      expect(answer.statements[0]?.provenance).toBe('suggestion');
    });
  }

  it('does so for every kind of place published in one KLIA terminal only, in English and Malay', () => {
    const words: Partial<Record<string, [string, string]>> = {
      pharmacy: ['pharmacy', 'farmasi'], charging: ['charging point', 'tempat mengecas'], information: ['information counter', 'kaunter pertanyaan'], hotel: ['hotel', 'hotel'],
      'money-changer': ['money changer', 'pengurup wang'], sim: ['sim card', 'kad SIM'], atm: ['atm', 'ATM'], clinic: ['clinic', 'klinik'], 'prayer-room': ['prayer room', 'surau'],
      'nursing-room': ['nursing room', 'bilik penjagaan bayi'], shower: ['shower', 'bilik mandi'], smoking: ['smoking room', 'bilik merokok'], 'calm-room': ['calm room', 'bilik tenang'],
    };
    const has = (kind: string, terminal: string) =>
      en.places.some((place) => place.airport === 'kul' && place.kind === kind && place.terminal === terminal) ||
      en.facilities.some((item) => item.airport === 'kul' && item.category === kind && item.terminal === terminal);
    let asked = 0;
    for (const [kind, [english, malay]] of Object.entries(words) as [string, [string, string]][]) {
      for (const [terminal, other] of [['T1', 'T2'], ['T2', 'T1']] as const) {
        if (has(kind, terminal) || !has(kind, other)) continue;
        const [n, m] = [terminal.slice(1), other.slice(1)];
        const english_ = ask(`Where is the ${english} in KLIA Terminal ${n}?`, 'en');
        expect(english_.text, `${kind} ${terminal}`).toMatch(new RegExp(`^No [^.]+ is published for KLIA Terminal ${n}\\. [^]*KLIA Terminal ${m}`));
        const malay_ = ask(`Di mana ${malay} di KLIA Terminal ${n}?`, 'ms');
        expect(malay_.text, `${kind} ${terminal} (ms)`).toMatch(new RegExp(`^Tiada [^.]+ yang diterbitkan untuk KLIA Terminal ${n}\\. [^]*KLIA Terminal ${m}`));
        asked += 1;
      }
    }
    // Today: the pharmacy and the charging stations (Terminal 2 only), the information counter (Terminal 1 only).
    expect(asked).toBeGreaterThanOrEqual(3);
  });
});

describe('follow-up check: an airline’s counter or lounge, a charger in the bag, charging before boarding', () => {
  const OTHER_COMPANY = /^(I cover Malaysia Airports’ own leadership only|Saya hanya merangkumi kepimpinan Malaysia Airports sendiri)/;

  it('names no company for a question about an airline’s counter, lounge or lost luggage, and keeps its topic', () => {
    for (const [question, lang, intent] of [
      ['Who manages the AirAsia check-in counters?', 'en', 'check-in'],
      ['Who runs the Malaysia Airlines lounge at KLIA?', 'en', 'lounge'],
      ['Who is in charge of AirAsia lost luggage at klia2?', 'en', 'lost-property'],
    ] as const) {
      const answer = ask(question, lang, KUL);
      expect(answer.intent, question).toBe(intent);
      expect(answer.text, question).not.toMatch(OTHER_COMPANY);
    }
    expect(ask('Siapa yang menguruskan kaunter AirAsia di klia2?', 'ms').text).not.toMatch(OTHER_COMPANY);
  });

  it('still answers "who runs <airline>" as another company’s leadership', () => {
    for (const [question, lang] of [
      ['Who runs AirAsia?', 'en'],
      ['Who runs AirAsia now?', 'en'],
      ['Who heads Firefly?', 'en'],
      ['Who is the boss of AirAsia?', 'en'],
      ['Who is in charge of Malaysia Airlines?', 'en'],
      ['Siapa yang memimpin AirAsia?', 'ms'],
      ['Siapa ketua Batik Air?', 'ms'],
    ] as const) {
      const answer = ask(question, lang);
      expect(answer.intent, question).toBe('leadership');
      expect(answer.text, question).toMatch(OTHER_COMPANY);
    }
  });

  it('keeps taking or packing a power bank with its charger as the airline’s rule', () => {
    for (const [question, lang] of [
      ['Can I bring my power bank and charger in my checked luggage?', 'en'],
      ['Can I pack a power bank charger in my cabin bag?', 'en'],
      ['Boleh bawa power bank dan pengecas dalam bagasi?', 'ms'],
      ['Can I charge my power bank on the plane before take-off?', 'en'],
    ] as const) {
      const answer = ask(question, lang);
      expect(answer.intent, question).toBe('airline-policy');
      expect(answer.escalation?.airline, question).toBe(true);
    }
  });

  for (const [question, lang] of [
    ['Where can I charge my power bank before boarding the plane?', 'en'],
    ['Where can I charge my power bank before I get on the plane?', 'en'],
    ['Di mana boleh cas power bank sebelum naik pesawat?', 'ms'],
    ['Di mana boleh cas power bank sebelum menaiki pesawat di klia2?', 'ms'],
    ['My power bank is flat, where can I charge it before my flight?', 'en'],
    ['Power bank saya habis bateri, di mana boleh cas?', 'ms'],
  ] as const) {
    it(`${lang.toUpperCase()}: "${question}" gives the charging stations`, () => {
      const answer = ask(question, lang, KUL);
      expect(answer.intent).toBe('facility');
      expect(placeCards(answer)[0]?.kind).toBe('charging');
      expect(answer.escalation?.airline).not.toBe(true);
    });
  }
});
