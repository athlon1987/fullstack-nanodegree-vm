'use client';

import type { HTMLAttributes } from 'react';
import type { Provenance } from '@/content/types';
import { cn } from '@/lib/cn';
import { useT } from '@/lib/i18n/client';
import { ProvenanceTagView } from './provenance-tag-view';

export interface ProvenanceTagProps extends HTMLAttributes<HTMLSpanElement> {
  provenance: Provenance;
  /**
   * One tag set in both languages (A-14): Official, Estimated, Suggestion, Demo. `full` and
   * `short` now read the same for the first three; `full` spells out "Demonstration data".
   */
  length?: 'full' | 'short';
}

/**
 * Says what kind of guidance something is. Required wherever the product gives guidance
 * (build-spec section 1): official is solid, estimated is outlined, a suggestion is dashed and
 * demonstration data is amber with its flask (Direction v2: quiet, never loud; the words stay).
 *
 * @example <ProvenanceTag provenance={step.provenance} />
 */
export function ProvenanceTag({ provenance, length = 'full', ...rest }: ProvenanceTagProps) {
  const t = useT();
  return <ProvenanceTagView provenance={provenance} label={t(`provenance.${provenance}.${length === 'short' ? 'short' : 'label'}`)} {...rest} />;
}

/** "[Official] unless marked otherwise": the shared provenance of a list, said once (round 2, A-14). */
export function ProvenanceDefault({ provenance, className }: { provenance: Provenance; className?: string }) {
  const t = useT();
  return (
    // 14 px ink (round 15, BU-6a): said once above a list, it is not small print.
    <p data-provenance-default={provenance} className={cn('type-body-sm flex flex-wrap items-center gap-x-1.5 gap-y-1 text-ink', className)}>
      <ProvenanceTag provenance={provenance} length="short" />
      <span>{t('provenance.unlessMarked')}</span>
    </p>
  );
}
