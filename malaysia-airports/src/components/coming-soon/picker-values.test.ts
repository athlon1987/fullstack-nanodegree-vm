import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { getPlaces } from '@/content/places';
import { getT } from '@/lib/i18n';
import { SECTION_DISPLAY_ORDER } from '@/lib/nav/section-order';
import { airportsOffering } from '@/components/shell/sections.server';
import { loungeGroups } from '@/components/commerce/lounge-groups.server';
import { facilityKinds } from '@/components/facilities/facility-kinds.server';
import { pickerValues, type PickerValue } from './picker-values.server';

/** Spec 3.12, J5, HO-3 rule 1, HO-T4: every picker value resolves to content records of its airport; counts carry no tag. */
function resolves(entry: PickerValue): boolean {
  const content = getAirportContent(entry.airport);
  if (!content) return false;
  const places = getPlaces(entry.airport);
  const facilityIds = new Set(facilityKinds(content, 'en', { open24: '', daily: () => '', fastTrack: '' }).kinds.flatMap((kind) => kind.entries.map((item) => item.id)));
  const loungeIds = new Set(loungeGroups(content, 'en', (kind) => kind).flatMap((group) => group.entries.map((item) => item.id)));
  return entry.records.every((record) => {
    switch (record.kind) {
      case 'airport':
        return record.id === content.airport.slug;
      case 'map-level':
        return content.maps.some((map) => map.levels.some((level) => `${map.terminal}:${level.id}` === record.id));
      case 'facility':
        return facilityIds.has(record.id);
      case 'outlet':
        return content.outlets.some((outlet) => outlet.id === record.id);
      case 'place':
        return places.some((place) => place.id === record.id);
      case 'transport':
        return content.transport.some((option) => option.id === record.id);
      case 'car-park':
        return content.carParks.some((carPark) => carPark.id === record.id);
      case 'lounge':
        return loungeIds.has(record.id);
      case 'note':
        return content.guidesNotes.some((note) => note.id === record.id);
    }
  });
}

describe('pickerValues (spec 3.12, HO-T4)', () => {
  it('lists exactly the airports that offer the section, in registry order, for every section and both languages', () => {
    for (const section of SECTION_DISPLAY_ORDER) {
      for (const lang of ['en', 'ms'] as const) {
        expect(
          pickerValues(section, getT(lang)).map((entry) => entry.airport),
          `${section} ${lang}`,
        ).toEqual(airportsOffering(section));
      }
    }
  });

  it('the Transit picker lists KLIA, Kota Kinabalu and Kuching (D-17)', () => {
    expect(pickerValues('transit', getT('en')).map((entry) => [entry.airport, entry.kind])).toEqual([
      ['kul', 'feature'],
      ['bki', 'count'],
      ['kch', 'count'],
    ]);
  });

  it('every entry resolves to records of its airport; a count is the number of records it names', () => {
    for (const section of SECTION_DISPLAY_ORDER) {
      for (const entry of pickerValues(section, getT('en'))) {
        expect(resolves(entry), `${section} ${entry.airport}`).toBe(true);
        expect(entry.records.length, `${section} ${entry.airport}`).toBeGreaterThan(0);
        if (entry.kind === 'count') expect(entry.text, `${section} ${entry.airport}`).toMatch(new RegExp(`^${entry.records.length}\\b`));
      }
    }
  });

  it('the words are counts of what the site lists (untagged), in English and Malay', () => {
    const en = Object.fromEntries(pickerValues('shop-dine', getT('en')).map((entry) => [entry.airport, entry.text]));
    expect(en.kul).toBe('214 shops and restaurants');
    expect(pickerValues('shop-dine', getT('ms'))[0].text).toBe('214 kedai dan restoran');
    expect(pickerValues('parking', getT('en')).find((entry) => entry.airport === 'kul')?.text).toMatch(/^\d+ car parks?$/);
    expect(pickerValues('transit', getT('en'))[0].text).toBe('Connection planner');
    expect(pickerValues('transit', getT('en'))[1].text).toBe('3 notes on documents');
    expect(pickerValues('transit', getT('ms'))[2].text).toBe('1 nota tentang dokumen');
    // Round 15 verify (V5-17): a value line on every Flights tile too, the code as secondary text.
    expect(pickerValues('flights', getT('en')).find((entry) => entry.airport === 'kul')?.text).toBe('Departures and arrivals · KUL');
    expect(pickerValues('flights', getT('ms')).find((entry) => entry.airport === 'pen')?.text).toBe('Berlepas dan ketibaan · PEN');
  });

  it('the Flights picker lists the 21 airports with a board, the six main airports among them', () => {
    const flights = pickerValues('flights', getT('en')).map((entry) => entry.airport);
    expect(flights).toHaveLength(21);
    for (const main of ['kul', 'pen', 'bki', 'kch', 'lgk', 'szb']) expect(flights).toContain(main);
  });
});
