import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AIRPORTS, getAirport, type Lang } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo/metadata';
import { airportName, MAIN_AIRPORTS } from '@/lib/nav/site-tree';
import { isSingleAirportPicker } from '@/lib/nav/site-tree.server';
import { SectionHead, SectionMain, sectionLabel } from '@/components/airport/section-frame';
import { sectionPath } from '@/components/shell/sections';
import { Icon } from '@/components/ui/icon';
import { PickerLink } from './picker-link';
import { pickerValues, type PickerSection, type PickerValue } from './picker-values.server';

/*
 * Round 15 (spec 3.12, PG-11; J1): the national pickers (`/flights`, `/map`, `/facilities`,
 * `/transport`, `/parking`, `/shop-dine`, `/lounges` and the new `/transit`), where a menu item, a
 * home tile or a footer link leads when no airport is chosen. One screen that answers "which
 * airport?": the h1 is the section's label, one line "Choose an airport.", the airports that offer
 * the section as equal tiles with a name and one value line (`pickerValues`: a count of what the
 * site lists, untagged), then one plain sentence for the rest. `/flights` puts the flight field
 * first ("Find a flight") and lists its 21 airports as 6 tiles and 15 rows.
 *
 * Gone: the video and photo heroes and their Pause controls, the helper sentence, the visible video
 * descriptions, the coming-soon map band, "Why some airports are coming soon" (About this
 * prototype). The map's one home is `/airports` (spec 3.13). Server-rendered and static; the only
 * client code is the flight field and the tiles' "remember this airport" on click.
 */

/** Metadata: the section's label, a one-line description; `noindex` for a picker offered at one airport (`/shop-dine` today). */
export function pickerMetadata(rawLang: string, section: PickerSection): Metadata {
  const lang = toLang(rawLang);
  const t = getT(lang);
  const label = sectionLabel(section, t);
  return pageMetadata({
    lang,
    path: `/${section}`,
    title: label,
    description: t('comingSoonPages.r15.picker.metaDescription', { section: label }),
    noindex: isSingleAirportPicker(section),
  });
}

function PickerTile({ entry, section, lang }: { entry: PickerValue; section: PickerSection; lang: Lang }) {
  return (
    <li className="picker-cell">
      <PickerLink href={sectionPath(entry.airport, section)} airport={entry.airport} className="picker-tile" data-picker-airport={entry.airport}>
        <span className="picker-name">{airportName(entry.airport, lang)}</span>
        <span className="picker-value" data-picker-value="">
          {entry.text}
        </span>
        <Icon name="chevron-right" strokeWidth={2} className="picker-chevron size-[1.125rem]" />
      </PickerLink>
    </li>
  );
}

/**
 * `field`: the flight field on `/flights` (the page passes it, so the other pickers never load the
 * flight search's client code or its words).
 */
export function SectionPicker({ lang, section, field }: { lang: Lang; section: PickerSection; field?: ReactNode }) {
  const t = getT(lang);
  const values = pickerValues(section, t);
  const flights = section === 'flights';
  // `/flights`: the six main airports as tiles, in the order every menu lists them (KLIA, Penang, Kota Kinabalu, …).
  const tiles = flights ? MAIN_AIRPORTS.flatMap((slug) => values.filter((entry) => entry.airport === slug)) : values;
  const rows = flights ? values.filter((entry) => !MAIN_AIRPORTS.includes(entry.airport)) : [];
  const rest = AIRPORTS.length - values.length;

  return (
    <>
      <SectionHead title={sectionLabel(section, t)} line={field ? undefined : t('comingSoonPages.r15.picker.choose')} className="picker-head" />
      <SectionMain className="picker-main">
        {/* Round 15 verify (L-1): no first-screen spacer; the other boards follow at the block gap. */}
        <div>
        {field ? (
          <>
            {/* The flight field first ("Find a flight", the menu's form of this page): its results carry one Demo line.
                One named block (BU-2a). */}
            <div data-block="find-a-flight">{field}</div>
            <p className="type-body text-ink-2 picker-choose">{t('comingSoonPages.r15.picker.choose')}</p>
          </>
        ) : null}
        <ul className="picker-grid" data-answer="" data-block="picker" data-picker={section}>
          {tiles.map((entry) => (
            <PickerTile key={entry.airport} entry={entry} section={section} lang={lang} />
          ))}
        </ul>
        </div>
        {rows.length > 0 ? (
          // Round 15 verify (lead amendment L-1): without the first-screen spacer the 15 rows came up into
          // the first screen (BU-2 at 1440: 33 choices, budget 18). L-1: "change the page (merge or cut),
          // never the spacing": the rows are one closed disclosure, whose summary is one choice; open, the
          // rows are as before. Native <details>: no script, and find-in-page opens it.
          <details className="picker-more" data-block="picker-rows">
            <summary className="picker-more-summary">
              <h2 id="picker-more-title" className="type-title-md text-ink">
                {t('comingSoonPages.r15.picker.moreBoards')}
              </h2>
              <span className="picker-more-count type-body tabular text-ink-2">{rows.length}</span>
              <Icon name="chevron-down" strokeWidth={2} className="picker-more-chev size-[1.125rem]" />
            </summary>
            <ul className="picker-rows">
              {rows.map((entry) => (
                <li key={entry.airport}>
                  <PickerLink href={sectionPath(entry.airport, section)} airport={entry.airport} className="picker-row" data-picker-airport={entry.airport}>
                    <span className="picker-row-name">{airportName(entry.airport, lang)}</span>
                    <span className="picker-row-code">
                      {getAirport(entry.airport)?.code}
                    </span>
                    <Icon name="chevron-right" strokeWidth={2} className="picker-chevron size-4" />
                  </PickerLink>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        {rest > 0 ? (
          <p className="picker-note type-body text-ink-2" data-picker-rest="">
            {flights ? t.count('comingSoonPages.r15.picker.noBoard', rest) : t.count('comingSoonPages.r15.picker.notYet', rest)}
          </p>
        ) : null}
      </SectionMain>
    </>
  );
}
