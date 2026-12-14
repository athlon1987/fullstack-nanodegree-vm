/**
 * Round 15 (spec 3.12, J5, HO-3 rule 1, HO-T4): the one value line under each airport on a
 * national picker ("214 shops and restaurants", "4 car parks", "Connection planner").
 *
 * A value is a count of what this site lists for the airport, computed from the content module of
 * the page the tile opens (no copy and no number of its own), so it describes the site, not the
 * world, and carries no provenance tag (J5). Each value names the records it counts (`records`), so
 * a unit test can prove every one resolves to a content record of that airport. Transit's planner
 * at KLIA is a feature, not a count: its records are the inter-terminal options it plans with.
 *
 * Server only: it reads the content layer.
 */
import 'server-only';
import { getAirportContent } from '@/content';
import type { AirportContent } from '@/content/types';
import type { Translator } from '@/lib/i18n/translate';
import type { SectionId } from '@/lib/nav/section-order';
import { directoryEntries } from '@/components/commerce/commerce-view.server';
import { loungeGroups } from '@/components/commerce/lounge-groups.server';
import { facilityKinds } from '@/components/facilities/facility-kinds.server';
import { transferNotes } from '@/components/shell/sections';
import { airportsOffering } from '@/components/shell/sections.server';

/** What a value counts, by content record kind (for HO-T4). */
export type PickerRecordKind = 'map-level' | 'facility' | 'place' | 'outlet' | 'transport' | 'car-park' | 'lounge' | 'note' | 'airport';

export interface PickerValue {
  /** The airport (slug). */
  airport: string;
  /** The value line, in the page language. */
  text: string;
  /** `count`: `records.length` things this site lists; `feature`: a tool the page has (KLIA's planner, an airport's board). */
  kind: 'count' | 'feature';
  /** The records the value counts or rests on: `{ kind, id }`, each a record of this airport's content. */
  records: { kind: PickerRecordKind; id: string }[];
}

/** The sections a national picker lists (spec 3.12). */
export type PickerSection = Exclude<SectionId, never>;

function value(content: AirportContent, section: PickerSection, t: Translator): PickerValue | null {
  const airport = content.airport.slug;
  const count = (kind: PickerRecordKind, ids: readonly string[], key: Parameters<Translator['count']>[0]): PickerValue => ({
    airport,
    kind: 'count',
    text: t.count(key, ids.length),
    records: ids.map((id) => ({ kind, id })),
  });
  switch (section) {
    case 'flights':
      // Round 15 verify (V5-17): a value line like every other picker's, not the code alone: what the
      // tile opens (the airport's board), with the code as secondary text.
      return { airport, kind: 'feature', text: t('comingSoonPages.r15.picker.values.board', { code: content.airport.code }), records: [{ kind: 'airport', id: airport }] };
    case 'map':
      return count(
        'map-level',
        content.maps.flatMap((map) => map.levels.map((level) => `${map.terminal}:${level.id}`)),
        'comingSoonPages.r15.picker.values.levels',
      );
    case 'facilities': {
      const kinds = facilityKinds(content, t.lang, { open24: '', daily: () => '', fastTrack: '' }).kinds;
      return count(
        'facility',
        kinds.flatMap((kind) => kind.entries.map((entry) => entry.id)),
        'comingSoonPages.r15.picker.values.places',
      );
    }
    case 'shop-dine': {
      const { places, outlets } = directoryEntries(content);
      return {
        airport,
        kind: 'count',
        text: t.count('comingSoonPages.r15.picker.values.shops', places.length + outlets.length),
        records: [...outlets.map((outlet) => ({ kind: 'outlet' as const, id: outlet.id })), ...places.map((place) => ({ kind: 'place' as const, id: place.id }))],
      };
    }
    case 'lounges': {
      const entries = loungeGroups(content, t.lang, (kind) => kind).flatMap((group) => group.entries);
      return count(
        'lounge',
        entries.map((entry) => entry.id),
        'comingSoonPages.r15.picker.values.lounges',
      );
    }
    case 'transit': {
      const interTerminal = content.transport.filter((option) => option.mode === 'inter-terminal');
      const planner = content.airport.terminals.length > 1 && interTerminal.length > 0;
      if (planner) {
        return { airport, kind: 'feature', text: t('comingSoonPages.r15.picker.values.planner'), records: interTerminal.map((option) => ({ kind: 'transport', id: option.id })) };
      }
      return count(
        'note',
        transferNotes(content.guidesNotes).map((note) => note.id),
        'comingSoonPages.r15.picker.values.notes',
      );
    }
    case 'transport':
      return count(
        'transport',
        content.transport.filter((option) => option.mode !== 'inter-terminal').map((option) => option.id),
        'comingSoonPages.r15.picker.values.ways',
      );
    case 'parking':
      return count(
        'car-park',
        content.carParks.map((carPark) => carPark.id),
        'comingSoonPages.r15.picker.values.carParks',
      );
  }
}

/**
 * The value line of each airport a picker lists: the airports that offer the section, in registry
 * order (KLIA first), each with its line in the translator's language.
 *
 * @example pickerValues('parking', getT('en')).map((entry) => entry.text) // ['4 car parks', '2 car parks', …]
 */
export function pickerValues(section: PickerSection, t: Translator): PickerValue[] {
  return airportsOffering(section).flatMap((slug) => {
    const content = getAirportContent(slug);
    const entry = content ? value(content, section, t) : null;
    return entry ? [entry] : [];
  });
}
