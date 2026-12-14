import type { Provenance, Source } from '@/content/types';
import { ProvenanceTag } from '@/components/common/provenance-tag';

export interface MilestoneView {
  id: string;
  /** The year, shown large. */
  year: string;
  /** The full date in words, when more precise than the year. */
  dateLabel?: string;
  title: string;
  body?: string;
  provenance: Provenance;
  sources: Source[];
}

/**
 * History as an editorial ledger: the year on the left, what happened on the right, a hairline
 * between entries. An ordered list, oldest first. Round 15 (HO-4): each entry keeps its one
 * provenance tag; its sources are in the page's Sources and dates disclosure. The full date is in
 * ink (not a secondary small-print line, BU-6a).
 */
export function MilestoneList({ items }: { items: readonly MilestoneView[] }) {
  return (
    <ol className="corp-milestones">
      {items.map((item, index) => {
        const showYear = index === 0 || items[index - 1].year !== item.year;
        return (
          <li key={item.id} data-milestone={item.id} className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-5 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-10">
            <p className="type-display-sm tabular text-ink" aria-hidden={showYear ? undefined : true}>
              {showYear ? item.year : null}
            </p>
            <div className="min-w-0">
              {item.dateLabel ? <p className="type-body-sm mb-1 font-semibold text-ink">{item.dateLabel}</p> : <span className="sr-only">{item.year}</span>}
              <h3 className="type-title-md text-ink">{item.title}</h3>
              {item.body ? <p className="type-body mt-1.5 max-w-reading text-ink-2">{item.body}</p> : null}
              <ProvenanceTag provenance={item.provenance} length="short" className="mt-2" />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
