'use client';

import { Fragment, useEffect, useEffectEvent, useId, useMemo, useRef, useState } from 'react';
import { useT } from '@/lib/i18n/client';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import type { FacilityKind, KindEntry } from './facility-kinds.server';

type Side = 'landside' | 'airside' | 'both';
/** The switch's options, in order: 1 before security, 2 after, 3 both (`data-switch-option`). */
const SIDES: readonly Side[] = ['landside', 'airside', 'both'];

/** Which switch options show an entry (`data-switch-show`): a side not published shows under every setting. */
function showsUnder(entry: KindEntry): string | undefined {
  if (entry.side === 'landside') return '1 3';
  if (entry.side === 'airside') return '2 3';
  return undefined;
}

function visibleOn(entry: KindEntry, side: Side): boolean {
  return side === 'both' || !entry.side || entry.side === 'both' || entry.side === side;
}

const normal = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export interface FacilityKindsProps {
  kinds: FacilityKind[];
  askAt: { id: string; label: string; before?: string }[];
  /** "Lounges and hotel ›" (the Lounges page), when the airport has lounge or hotel records. */
  loungesHref?: string;
  /** Where the information counters are (the information kind's row), for the "ask" lines. */
  airport: string;
}

/**
 * Round 15 (spec 3.8 Facilities; PG-T9): the answer of the facilities page. A search field ("Prayer
 * room, ATM, baby care") and a **Before security / After security / Both** switch (default Both:
 * radio inputs in a `.switch-group`, so with JavaScript off the shared `:has()` rule still hides the
 * other side's place rows), then **one list of kinds**: a row per kind with its count, opening to
 * its places, each with its terminal and side of security, hours where known and "Show on map".
 * With JavaScript the counts follow the switch and a search lists every match across the kinds.
 * Fast Track's two records keep their ids (`kul-t1-fast-track`, `kul-t2-fast-track`, spec 2.10): a
 * link to one opens its row (`OpenTarget`).
 */
export function FacilityKinds({ kinds, askAt, loungesHref, airport }: FacilityKindsProps) {
  const t = useT();
  const id = useId();
  const [side, setSide] = useState<Side>('both');
  const [query, setQuery] = useState('');
  const sectionRef = useRef<HTMLElement>(null);
  const term = normal(query.trim());
  // Round 15 verify (V1-02): a search lists only the places of the chosen side, and the count is the
  // list's own length (before, the count followed the switch and the list did not).
  const matches = useMemo(
    () =>
      term
        ? kinds.flatMap((kind) =>
            kind.entries.filter((entry) => visibleOn(entry, side) && normal(`${entry.name} ${kind.label} ${entry.where ?? ''}`).includes(term)).map((entry) => ({ kind, entry })),
          )
        : [],
    [kinds, term, side],
  );

  // Round 15 verify (V1-02): a side tapped or text typed before hydration stays in the DOM (the radios
  // are uncontrolled; React leaves a typed value alone while hydrating) but no handler saw it. Adopt
  // both once, as `SearchField` and the home's flight field do.
  const adoptEarlyInput = useEffectEvent(() => {
    const section = sectionRef.current;
    if (!section) return;
    const checked = section.querySelector<HTMLInputElement>('input[data-switch-option]:checked');
    const chosen = checked ? SIDES[Number(checked.dataset.switchOption) - 1] : undefined;
    if (chosen && chosen !== side) setSide(chosen);
    const typed = section.querySelector<HTMLInputElement>('input[type="search"]')?.value ?? '';
    if (typed !== query) setQuery(typed);
  });
  useEffect(() => adoptEarlyInput(), []);
  const informationHref = kinds.some((kind) => kind.id === 'information') ? `/${airport}/facilities#kind-information` : undefined;

  const askLine = (kind: { id: string; label: string }) => (
    // One line per expected kind with nothing published, saying who to ask (BU-6h, AP-FA6).
    <li key={kind.id} data-row="">
      <p className="sec-line sec-line-static">
        <span className="sec-row-icon fac-icon">
          <Icon name={kind.id} size="md" />
        </span>
        <span className="sec-line-label">
          {kind.label}:{' '}
          {informationHref ? (
            <a href="#kind-information" className="link font-normal text-ink-2">
              {t('mapPages.r15.askAt')}
            </a>
          ) : (
            <span className="font-normal text-ink-2">{t('mapPages.r15.askAt')}</span>
          )}
        </span>
      </p>
    </li>
  );

  return (
    <section ref={sectionRef} data-answer="" data-block="facility-kinds" aria-label={t('mapPages.r15.kindsLabel')} className="switch-group">
      <div className="fac-tools">
        <label className="sec-search js-only">
          <Icon name="search" size="sm" className="text-ink-2" />
          <span className="sr-only">{t('mapPages.r15.searchLabel')}</span>
          <input type="search" value={query} placeholder={t('mapPages.r15.searchPlaceholder')} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <fieldset className="park-switch fac-switch">
          <legend className="sr-only">{t('mapPages.r15.sideLabel')}</legend>
          {SIDES.map((value, index) => (
            <label key={value} className="park-switch-option">
              <input type="radio" name={`${id}-side`} data-switch-option={index + 1} defaultChecked={value === 'both'} onChange={() => setSide(value)} />
              <span>{t(`mapPages.r15.side.${value}`)}</span>
            </label>
          ))}
        </fieldset>
      </div>

      {term ? (
        <div className="mt-3" aria-live="polite">
          <p className="type-body-sm mb-2 text-ink-2" data-match-count={matches.length}>
            {t.count('mapPages.r15.matches', matches.length)}
          </p>
          {matches.length > 0 ? (
            <ul className="sec-list fac-entries-flat">
              {matches.map(({ kind, entry }) => (
                <Entry key={entry.id} entry={entry} kindLabel={kind.label} anchor={false} />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <ul className="sec-list mt-3" hidden={Boolean(term)}>
        {kinds.map((kind) => {
          const count = kind.entries.filter((entry) => visibleOn(entry, side)).length;
          return (
            <Fragment key={kind.id}>
              {askAt.filter((line) => line.before === kind.id).map((line) => askLine(line))}
              <li>
                <details id={`kind-${kind.id}`} className="sec-row-details" data-kind={kind.id} data-row="">
                  <summary className="sec-line">
                    <span className="sec-row-icon fac-icon">
                      <Icon name={kind.icon} size="md" />
                    </span>
                    <span className="sec-line-label">{kind.label}</span>
                    <span className="sec-line-count tabular">{count}</span>
                    <Icon name="chevron-down" strokeWidth={2} className="sec-row-chev size-[1.125rem]" />
                  </summary>
                  <ul className="fac-entries">
                    {kind.entries.map((entry) => (
                      <Entry key={entry.id} entry={entry} />
                    ))}
                  </ul>
                </details>
              </li>
            </Fragment>
          );
        })}
        {askAt.filter((kind) => !kind.before).map((kind) => askLine(kind))}
        {loungesHref ? (
          <li>
            <LocaleLink href={loungesHref} className="sec-line">
              <span className="sec-row-icon fac-icon">
                <Icon name="lounge" size="md" />
              </span>
              <span className="sec-line-label">{t('mapPages.r15.lounges')}</span>
              <Icon name="chevron-right" strokeWidth={2} className="sec-row-chev size-[1.125rem]" />
            </LocaleLink>
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/** One place: name and tag, "T1 · After security · Level 5, near gate C1", hours, what it is, and its links. */
function Entry({ entry, kindLabel, anchor = true }: { entry: KindEntry; kindLabel?: string; anchor?: boolean }) {
  const t = useT();
  const sideText = entry.side ? t(`mapPages.r15.side.${entry.side === 'both' ? 'bothSides' : entry.side}`) : t('mapPages.r15.sideUnknown');
  return (
    <li id={anchor ? entry.id : undefined} data-switch-show={anchor ? showsUnder(entry) : undefined} data-entry="" className="fac-entry">
      <div className="fac-entry-head">
        <p className="type-body font-semibold text-ink">{entry.name}</p>
        <ProvenanceTag provenance={entry.provenance} length="short" />
      </div>
      <p className="type-body-sm text-ink-2">{[kindLabel, entry.terminal, sideText, entry.where].filter(Boolean).join(' · ')}</p>
      {entry.hours ? <p className="type-body-sm text-ink">{entry.hours}</p> : null}
      {entry.description ? <p className="type-body-sm max-w-reading text-ink-2">{entry.description}</p> : null}
      {entry.access ? <p className="type-body-sm max-w-reading text-ink-2">{entry.access}</p> : null}
      {entry.mapHref || entry.bookingUrl ? (
        <p className="type-body-sm flex flex-wrap gap-x-5">
          {entry.mapHref ? (
            <LocaleLink href={entry.mapHref} className="link-action">
              {t(entry.drawn === false ? 'mapPages.places.planList' : 'mapPages.r15.showOnMap')}
              <span className="sr-only"> ({entry.name})</span>
            </LocaleLink>
          ) : null}
          {entry.bookingUrl ? (
            <ExternalLink href={entry.bookingUrl} variant="action" data-handoff={entry.handoff}>
              {entry.handoff ? t('mapPages.r15.bookingSite') : t('common.actions.openOfficialSite')}
            </ExternalLink>
          ) : null}
        </p>
      ) : null}
    </li>
  );
}
