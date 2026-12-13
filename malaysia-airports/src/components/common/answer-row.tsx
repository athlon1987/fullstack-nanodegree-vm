import type { ReactNode } from 'react';
import type { Provenance } from '@/content/types';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';
import { LocaleLink } from './locale-link';
import { ProvenanceTagView } from './provenance-tag-view';

/**
 * Round 15 (spec 3.3 "Good to know", 3.10, HO-3, 7.3): rows that answer with one fact each, away
 * from the page that owns it: the fact itself is the link to that page, its provenance tag sits
 * under it (at most one per row), and a chevron says it leads on. The hub's "Good to know at KLIA"
 * (3 rows) and the meeting page's 7 rows use it. Server- and client-safe (no hooks, no dictionaries:
 * the tag's words come in translated).
 *
 * The fact must come from the content module of the page it links to (HO-3 rule 1): stream B's
 * `hubFacts` and `meetingRows` compute it; this component only lays it out.
 *
 * @example
 *   <AnswerList layout="columns" labelledBy="good-to-know">
 *     {facts.map((fact) => (
 *       <AnswerRow key={fact.id} href={fact.href} fact={fact.text} tag={{ provenance: fact.provenance, label: t(`provenance.${fact.provenance}.short`) }} />
 *     ))}
 *   </AnswerList>
 */
export interface AnswerListProps {
  children: ReactNode;
  /** `list` (default): one card of rows. `columns`: from 48rem each row is its own card, three across (the hub). */
  layout?: 'list' | 'columns';
  label?: string;
  labelledBy?: string;
  /** `data-block` name for the budget script (`good-to-know`, `meeting-rows`). */
  block?: string;
  className?: string;
}

export function AnswerList({ children, layout = 'list', label, labelledBy, block, className }: AnswerListProps) {
  return (
    <ul className={cn('answer-list', className)} data-layout={layout} data-block={block} aria-label={label} aria-labelledby={labelledBy}>
      {children}
    </ul>
  );
}

export interface AnswerRowProps {
  /** The one-line answer ("KL Sentral in 28 min by KLIA Ekspres: RM 55, RM 65 from 1 Jan 2027"). */
  fact: ReactNode;
  /** The page that owns the fact (a path without the locale, fragment allowed). Without it the row is plain text. */
  href?: string;
  /** The row's question, above the fact (the meeting page: "Getting there"). */
  lead?: ReactNode;
  /** The fact's provenance tag, translated: `{ provenance: 'official', label: t('provenance.official.short') }`. */
  tag?: { provenance: Provenance; label: string };
  /** The row's own id (a record id, so other pages can link to the row). */
  id?: string;
  className?: string;
}

/** One answer row. Render it inside `AnswerList`. */
export function AnswerRow({ fact, href, lead, tag, id, className }: AnswerRowProps) {
  const rows = (lead ? 1 : 0) + 1 + (tag ? 1 : 0);
  const content = (
    <>
      {lead ? <span className="answer-row-lead">{lead}</span> : null}
      <span className="answer-row-fact">{fact}</span>
      {tag ? <ProvenanceTagView provenance={tag.provenance} label={tag.label} className="answer-row-tag" /> : null}
      {href ? <Icon name="chevron-right" strokeWidth={2} className="answer-row-chevron size-[1.125rem]" style={{ gridRow: `1 / span ${rows}` }} /> : null}
    </>
  );
  return (
    <li id={id}>
      {href ? (
        <LocaleLink href={href} className={cn('answer-row', className)}>
          {content}
        </LocaleLink>
      ) : (
        <div className={cn('answer-row', className)}>{content}</div>
      )}
    </li>
  );
}
