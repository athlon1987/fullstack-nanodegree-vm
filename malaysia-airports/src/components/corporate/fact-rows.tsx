import type { Translator } from '@/lib/i18n/translate';
import { cn } from '@/lib/cn';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import type { FactView } from './corporate-data.server';

export interface FactRowsProps {
  facts: readonly FactView[];
  t: Translator;
  label?: string;
  /** Give each row its fact's id (for links such as `#ownership` rows); off where a fact appears twice. */
  ids?: boolean;
  className?: string;
}

/**
 * Round 15 (spec 3.26, HO-3, HO-4): sourced corporate facts as one card of rows: the label, the
 * value, a note, and the fact's one provenance tag. The per-fact "As of" lines and source toggles are
 * gone: the page's one Sources and dates disclosure lists every source with its dates (a date that
 * changes a fact's meaning is in the value or note itself, or in a "Figures as of" line under the
 * heading). Rows are natural height (RT-2).
 */
export function FactRows({ facts, t, label, ids = false, className }: FactRowsProps) {
  return (
    <ul aria-label={label} className={cn('corp-rows', className)}>
      {facts.map((fact) => (
        <li key={fact.id} id={ids ? fact.id : undefined} data-fact={fact.id} className="corp-row">
          <p className="corp-row-label">{fact.label}</p>
          <p className="corp-row-value">{fact.value}</p>
          {fact.note ? <p className="corp-row-note">{fact.note}</p> : null}
          <ProvenanceTagView provenance={fact.provenance} label={t(`provenance.${fact.provenance}.short`)} className="corp-row-tag" />
        </li>
      ))}
    </ul>
  );
}
