import { UNDATED_LABEL, formatAsOf, pick, sourcePublisher, sourcePublisherIsForeign, sourceTitle, sourceTitleIsForeign } from '@/content/values';
import type { Source } from '@/content/types';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { formatList } from '@/lib/format';
import type { Translator } from '@/lib/i18n/translate';
import { formatDate } from '@/lib/time';
import { Icon } from '@/components/ui/icon';
import { ExternalLink } from './external-link';
import { LocaleLink } from './locale-link';

/**
 * Round 15 (spec HO-4, 3.1, 7.3): the page's one "Sources and dates" disclosure, closed, at the end
 * of `<main>`. It replaces the per-card "N sources" toggles, the "As of" lines, "Official unless
 * marked otherwise" and the gap blocks: no fact loses its source, it is one tap away.
 *
 * Opened, it starts with "What the labels mean ›" (About this prototype `#labels`, the only label
 * legend) and, on airport pages, "What we have not checked at {airport} ›" (`#gaps-{code}`, or
 * `#gaps` where the airport has no list of its own: `gapsHref()` in `src/lib/nav/gaps-href.server.ts`),
 * then the sources grouped under the page's own h2s, numbered through, each naming the item(s) it
 * supports, its title (a link), its publisher and the dates. A native `<details>`: it works without
 * JavaScript and find-in-page opens it. Server- and client-safe: pass `t` (`getT(lang)` on the
 * server, `useT()` on the client).
 *
 * @example
 *   <SourcesDisclosure
 *     t={t}
 *     airport={{ name: 'KLIA', gapsHref: gapsHref('kul') }}
 *     groups={[{ heading: t('…gettingToTheCity'), sources, supports: { 'klia-ekspres-fares': ['KLIA Ekspres fares'] } }]}
 *   />
 */
export interface SourcesGroup {
  /** The page's h2 the group belongs to; leave out for a page with one group. */
  heading?: string;
  /** Resolved sources (`resolveSources(ids)`), in the order the page cites them. */
  sources: readonly Source[];
  /** What each source supports, by source id ("KLIA Ekspres fares"); a source without an entry names none. */
  supports?: Readonly<Record<string, readonly string[]>>;
}

export interface SourcesDisclosureProps {
  t: Translator;
  groups: readonly SourcesGroup[];
  /**
   * Words the sources say that the page does not show elsewhere (Parking: each car park's own
   * description and rate line, spec 3.8 Parking block 2), under a heading, before the sources.
   * I1, stream B's request: the free-text slot, so they sit inside the one disclosure.
   */
  notes?: { heading: string; content: ReactNode; id?: string };
  /** Airport pages: the place name and where its gaps are listed. */
  airport?: { name: string; gapsHref: string };
  /** Other pages with gaps (About this prototype `#gaps`): "What we have not checked ›". */
  gapsHref?: string;
  /** Element id (for a fragment link to the disclosure). */
  id?: string;
  className?: string;
}

/** Every distinct source id in the groups, in order: the count in the summary. */
export function countSources(groups: readonly SourcesGroup[]): number {
  return new Set(groups.flatMap((group) => group.sources.map((source) => source.id))).size;
}

/** The groups as listed: each source once (in the first group that cites it), numbered through; empty groups left out. */
export function listedGroups(groups: readonly SourcesGroup[]): (SourcesGroup & { start: number; index: number })[] {
  const seen = new Set<string>();
  const out: (SourcesGroup & { start: number; index: number })[] = [];
  let next = 1;
  groups.forEach((group, index) => {
    const sources = group.sources.filter((source) => !seen.has(source.id));
    for (const source of sources) seen.add(source.id);
    if (sources.length === 0) return;
    out.push({ ...group, sources, start: next, index });
    next += sources.length;
  });
  return out;
}

export function SourcesDisclosure({ t, groups, airport, gapsHref, notes, id, className }: SourcesDisclosureProps) {
  const count = countSources(groups);
  if (count === 0) return null;
  return (
    <details id={id} data-sources="" className={cn('sources-disclosure', className)}>
      <summary>
        <span>
          {t('siteNav.shared.sources')} <span className="font-normal text-ink-2 tabular">({count})</span>
        </span>
        <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="sources-disclosure-icon" />
        <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="sources-disclosure-icon" />
      </summary>
      <div className="sources-disclosure-body">
        <ul className="flex flex-col gap-1 border-b border-line pb-3">
          <li>
            <LocaleLink href="/about-this-prototype#labels" className="link-action type-body-sm">
              {t('siteNav.shared.labelsMeaning')}
            </LocaleLink>
          </li>
          {airport || gapsHref ? (
            <li>
              <LocaleLink href={airport?.gapsHref ?? (gapsHref as string)} className="link-action type-body-sm">
                {airport ? t('siteNav.shared.notChecked', { airport: airport.name }) : t('siteNav.shared.notCheckedNetwork')}
              </LocaleLink>
            </li>
          ) : null}
        </ul>
        {notes ? (
          <div className="mt-4" data-sources-notes="">
            <p id={notes.id} className="type-body-sm font-semibold text-ink">
              {notes.heading}
            </p>
            {notes.content}
          </div>
        ) : null}
        {listedGroups(groups).map((group) => {
          const headingId = id ? `${id}-group-${group.index}` : undefined;
          return (
            <div key={`${group.heading ?? ''}-${group.index}`} className="mt-4">
              {group.heading ? (
                <p id={headingId} className="type-body-sm font-semibold text-ink">
                  {group.heading}
                </p>
              ) : null}
              <ol start={group.start} aria-labelledby={group.heading ? headingId : undefined} className="mt-1 list-decimal pl-6 marker:text-ink-3">
                {group.sources.map((source) => (
                  <SourceEntry key={source.id} t={t} source={source} supports={group.supports?.[source.id]} />
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </details>
  );
}

/** One source: what it supports, its title (a link), its publisher and its dates. */
function SourceEntry({ t, source, supports }: { t: Translator; source: Source; supports?: readonly string[] }) {
  const lang = t.lang;
  const title = sourceTitle(source, lang);
  const titleForeign = sourceTitleIsForeign(source, lang);
  const publisher = sourcePublisher(source, lang);
  const publisherForeign = sourcePublisherIsForeign(source, lang);
  const dates = [t('freshness.retrieved', { date: formatDate(source.retrieved, lang) }), source.asOf ? t('freshness.asOf', { date: formatAsOf(source.asOf, lang) }) : source.undated ? pick(UNDATED_LABEL, lang) : null]
    .filter(Boolean)
    .join('\u00a0· ');
  const titleText = <span lang={titleForeign ? 'en' : undefined}>{title}</span>;
  return (
    <li className="type-body-sm py-1 text-ink-2">
      {/* Round 15 verify (V5-05): each "·" is held to the word before it by a no-break space, so a
          wrapped line starts with the next item, never with the separator. */}
      {supports?.length ? <span className="text-ink">{formatList([...supports], lang)}{'\u00a0· '}</span> : null}
      {source.url.startsWith('/') ? (
        <LocaleLink href={source.url} className="link text-ink">
          {titleText}
        </LocaleLink>
      ) : (
        <ExternalLink href={source.url} className="text-ink">
          {titleText}
        </ExternalLink>
      )}
      {'\u00a0· '}
      <span lang={publisherForeign ? 'en' : undefined}>{publisher}</span>
      {`\u00a0· ${dates}`}
    </li>
  );
}
