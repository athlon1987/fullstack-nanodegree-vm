import type { HTMLAttributes } from 'react';
import type { Provenance } from '@/content/types';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '@/components/ui/icon';

/** The form of each tag: solid, outlined, dashed, striped. The form carries the meaning with the icon and the label. */
const FORMS: Record<Provenance, { box: string; icon: IconName }> = {
  official: { box: 'border-official-border bg-official-bg text-official-fg', icon: 'badge-check' },
  estimated: { box: 'border-estimated-border bg-estimated-bg text-estimated-fg', icon: 'calculator' },
  suggestion: { box: 'border-dashed border-suggestion-border bg-suggestion-bg text-suggestion-fg', icon: 'lightbulb' },
  demo: { box: 'border-demo-border bg-demo-bg text-demo-fg', icon: 'flask-conical' },
};

export const PROVENANCE_ICONS: Record<Provenance, IconName> = {
  official: FORMS.official.icon,
  estimated: FORMS.estimated.icon,
  suggestion: FORMS.suggestion.icon,
  demo: FORMS.demo.icon,
};

export interface ProvenanceTagViewProps extends HTMLAttributes<HTMLSpanElement> {
  provenance: Provenance;
  /** The tag's words, already translated (`provenance.demo.short`: "Demo"). */
  label: string;
}

/**
 * The provenance tag's markup without hooks or context, so a Server Component can render it with
 * its own translator (round 14: the alert strip, which also renders on the global 404 where no
 * `I18nProvider` exists). Everywhere else use `ProvenanceTag`, which supplies the label.
 */
export function ProvenanceTagView({ provenance, label, className, ...rest }: ProvenanceTagViewProps) {
  const form = FORMS[provenance];
  return (
    <span
      data-provenance={provenance}
      data-demo-marker={provenance === 'demo' ? '' : undefined}
      // Round 15 (spec 7.3): every provenance or Demo tag carries `data-tag` (BU-6a, BU-6b count them).
      data-tag=""
      className={cn(
        // Wraps between words instead of widening the page at 320 px and 125% text (A-16); 20 px
        // tall otherwise. Round 4: no `overflow-hidden`, so a label is never clipped ("Estimatec").
        'type-caption relative inline-flex min-h-5 max-w-full items-center gap-1 rounded-pill border py-px pr-2 pl-1.5 leading-tight font-semibold',
        form.box,
        className,
      )}
      {...rest}
    >
      <Icon name={form.icon} size="xs" strokeWidth={2} className="shrink-0" />
      {label}
    </span>
  );
}
