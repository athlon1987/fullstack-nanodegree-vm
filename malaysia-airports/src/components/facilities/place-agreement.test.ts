/**
 * Round 13 ("Places"): every surface that counts or lists places agrees with the floor plans. For
 * every kind the KLIA plans publish, each place is on the page that covers its kind (the shops
 * directory, the facilities page's listing or record, the lounges page's listing), once; the
 * overview's counts are the same numbers; and no page calls a published kind "not published".
 */
import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { getPlaces } from '@/content/places';
import { getT } from '@/lib/i18n';
import { directoryCount, directoryViews } from '@/components/commerce/commerce-view.server';
import { facilityViews } from '@/components/map/map-view.server';
import { facilityPlaces, loungePlaces, placeGroups, placeSectionCounts, publishedFacilityCategories } from './facility-places.server';
import { missingExpectedCategories } from './facility-view';

const kul = getAirportContent('kul')!;
const places = getPlaces('kul');

describe('surfaces agree with the floor plans', () => {
  for (const lang of ['en', 'ms'] as const) {
    it(`lists every shop and restaurant the plans publish in the directory once (${lang})`, () => {
      const views = directoryViews(kul, lang, getT(lang));
      const ids = views.map((view) => view.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const place of places.filter((item) => item.group === 'shop' || item.group === 'dine')) {
        const id = place.outlet ? place.outlet.id : place.id;
        expect(ids.filter((item) => item === id), place.id).toHaveLength(1);
      }
      // 208 from the listing (2 of them merged with curated outlets) and 6 curated outlets the listing does not name.
      expect(views).toHaveLength(214);
      expect(directoryCount(kul)).toBe(views.length);
      // Hours: shown as published, never invented.
      for (const view of views.filter((item) => !item.href)) expect(view.hours !== undefined, view.id).toBe(places.find((place) => place.id === view.id)?.hours !== undefined);
    });
  }

  it('shows every published facility kind on the facilities page, as a record or in the listing, once', () => {
    const listed = new Set(facilityPlaces(kul).map((place) => place.id));
    const records = new Set(kul.facilities.map((facility) => facility.id));
    for (const place of places.filter((item) => item.group === 'facility')) {
      if (place.facility) {
        expect(records.has(place.facility), place.id).toBe(true);
        expect(listed.has(place.id), place.id).toBe(false);
      } else {
        expect(listed.has(place.id), place.id).toBe(true);
      }
    }
    const rows = placeGroups(facilityPlaces(kul), kul, 'en').flatMap((group) => group.rows);
    expect(rows).toHaveLength(listed.size);
    // The kinds the review found called "not published": pharmacy, money changers, SIM and phone shops.
    const kinds = new Set(placeGroups(facilityPlaces(kul), kul, 'en').map((group) => group.kind));
    for (const kind of ['pharmacy', 'money-changer', 'sim', 'clinic', 'prayer-room', 'nursing-room', 'atm'] as const) expect(kinds.has(kind), kind).toBe(true);
  });

  it('never calls a kind the plans publish "not published" on the facilities page', () => {
    const published = publishedFacilityCategories(kul);
    const missing = missingExpectedCategories(facilityViews(kul, 'en'), published);
    for (const kind of missing) expect(places.some((place) => place.kind === kind), kind).toBe(false);
    // Baby care rooms are published in both terminals' facilities pages (they were "not published" before).
    expect(missing).not.toContain('nursing-room');
  });

  it('lists every lounge and the transit hotel the plans publish on the lounges page', () => {
    const listed = new Set(loungePlaces(kul).map((place) => place.id));
    for (const place of places.filter((item) => item.group === 'lounge')) expect(listed.has(place.id), place.id).toBe(true);
  });

  it('gives the overview the same counts as the pages', () => {
    const counts = placeSectionCounts(kul);
    expect(counts.facilities).toBe(kul.facilities.length + facilityPlaces(kul).length);
    const loungeRecords = kul.facilities.filter((facility) => facility.category === 'lounge' || facility.category === 'hotel');
    expect(counts.lounges).toBeGreaterThanOrEqual(loungeRecords.length);
    expect(counts.lounges).toBeLessThanOrEqual(loungeRecords.length + loungePlaces(kul).length);
  });

  it('covers every published kind on a page: shops, facilities, lounges, or the transport and parking pages', () => {
    const covered = new Set<string>();
    for (const place of places) covered.add(place.group);
    expect([...covered].sort()).toEqual(['dine', 'facility', 'lounge', 'shop', 'transport']);
    // Transport places (taxi, bus, car rental, parking) are drawn on the plan and listed there; the
    // transport and parking pages read their own records (`content.transport`, `content.carParks`).
    for (const place of places.filter((item) => item.group === 'transport')) expect(place.mapHref, place.id).toMatch(/^\/kul\/map\?t=T[12]/);
  });
});
