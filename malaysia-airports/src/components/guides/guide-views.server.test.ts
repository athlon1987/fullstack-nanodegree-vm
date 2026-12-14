import { describe, expect, it } from 'vitest';
import { GUIDES } from '@/content';
import { getT } from '@/lib/i18n';
import { airportNoteGroups, airportNotesForGuide, guideAirports, guideIndexGroups, guideLabel, toGuideView } from './guide-views.server';
import { GUIDE_NOTE_EXCLUDE } from './guide-meta';
import { sectionScopes } from './guide-step-list';

/**
 * Round 15 (spec 3.18, 3.19, 4.6): the Travel guides index and the guide template's data.
 */
describe('the Travel guides index (spec 3.18)', () => {
  it('12 tiles under 4 headings, in the menu order, named by the site tree', () => {
    for (const lang of ['en', 'ms'] as const) {
      const t = getT(lang);
      const groups = guideIndexGroups(t);
      expect(groups.map((group) => group.id)).toEqual(['before', 'borders', 'extra', 'changing']);
      expect(groups.map((group) => group.tiles.length)).toEqual([5, 2, 4, 1]);
      const tiles = groups.flatMap((group) => group.tiles);
      expect(tiles).toHaveLength(12);
      // Every guide once, plus Transit at KLIA.
      expect(new Set(tiles.map((tile) => tile.href)).size).toBe(12);
      for (const guide of GUIDES) expect(tiles.some((tile) => tile.href === `/guides/${guide.slug}`)).toBe(true);
    }
    const en = guideIndexGroups(getT('en'));
    expect(en.map((group) => group.title)).toEqual(['Before you fly', 'Borders and arriving', 'Extra needs', 'Changing planes']);
    expect(en[0].tiles.map((tile) => tile.label)).toEqual(['First time flying', 'Departing', 'Check-in and bag drop', 'Security', 'Packing and bags']);
    expect(en[3].tiles[0]).toMatchObject({ href: '/kul/transit', label: 'Transit at KLIA' });
    expect(en[3].tiles[0].steps, 'a section, not a guide: no step count').toBeUndefined();
    expect(guideIndexGroups(getT('ms'))[3].tiles[0].label).toBe('Transit di KLIA');
  });

  it('D-18: the guide "Baggage" is "Packing and bags" everywhere, the content title included', () => {
    expect(guideLabel('baggage', getT('en'))).toBe('Packing and bags');
    expect(guideLabel('baggage', getT('ms'))).toBe('Mengemas dan bagasi');
    expect(toGuideView(GUIDES.find((guide) => guide.slug === 'baggage')!, 'en').title).toBe('Packing and bags');
  });
});

describe('a guide (spec 3.19)', () => {
  it('Departing: the 4 repeated KLIA notes merge into steps 4 and 5, the parking notes leave; 5 notes by airport remain', () => {
    const notes = airportNotesForGuide('departing', 'en').map((note) => note.id);
    for (const id of GUIDE_NOTE_EXCLUDE.departing) expect(notes).not.toContain(id);
    const groups = airportNoteGroups('departing', 'en');
    expect(groups.map((group) => [group.name, group.notes.length])).toEqual([
      ['KLIA', 2],
      ['Penang', 1],
      ['Kota Kinabalu', 1],
      ['Kuching', 1],
    ]);
    // The merged step keeps the notes' extra detail: the buses when the Aerotrain is closed, the Contact Pier.
    const gates = toGuideView(GUIDES.find((guide) => guide.slug === 'departing')!, 'en').sections[1].steps.find((step) => step.id === 'klia-t1-gates')!;
    expect(gates.body).toContain('bus lounge');
    expect(gates.body).toContain('Contact Pier');
    expect(gates.sources.map((source) => source.id)).toContain('kliainfo-domestic-departures');
  });

  it('every guide gives each section and step a unique id, the ones the concierge and #meeting-point link to', () => {
    for (const guide of GUIDES) {
      const view = toGuideView(guide, 'en');
      const ids = [...view.sections.map((section) => section.id), ...view.sections.flatMap((section) => section.steps.map((step) => step.id)), ...airportNotesForGuide(guide.slug, 'en').map((note) => note.id), 'guide-airports'];
      expect(new Set(ids).size, guide.slug).toBe(ids.length);
    }
    const arriving = toGuideView(GUIDES.find((guide) => guide.slug === 'arriving')!, 'en');
    expect(arriving.sections.flatMap((section) => section.steps.map((step) => step.id))).toContain('meeting-point');
  });

  it('Security says "Applies to: International flights" once for its liquids section, not on each step', () => {
    const security = toGuideView(GUIDES.find((guide) => guide.slug === 'security')!, 'en');
    expect(sectionScopes(security.sections[0])).toEqual(['international']);
    expect(sectionScopes(security.sections[1])).toEqual([]);
  });

  it('"For your airport": the main airports whose hub holds more than flights (KLIA, Penang, Kota Kinabalu)', () => {
    expect(guideAirports('en').map((airport) => [airport.name, airport.href])).toEqual([
      ['KLIA', '/kul'],
      ['Penang', '/pen'],
      ['Kota Kinabalu', '/bki'],
    ]);
  });
});
