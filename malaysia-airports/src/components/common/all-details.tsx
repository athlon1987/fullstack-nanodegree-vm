import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';

export interface AllDetailsProps {
  /** What is inside, in words ("All details: bays, payment, features and what our sources say"). */
  summary: ReactNode;
  children: ReactNode;
  id?: string;
  className?: string;
}

/**
 * Round 14 (spec 4.2.7, "long cards are summarised"): what a uniform card leaves out, in one native
 * disclosure **below** its grid, never inside a card (opening it there would make every card of the
 * grid taller). A `<details>`: announced as expanded or collapsed, opened by find in page and by a
 * link to an element inside it, complete without JavaScript. Works in Server and Client Components.
 */
export function AllDetails({ summary, children, id, className }: AllDetailsProps) {
  return (
    <details id={id} data-all-details="" className={cn('group/all min-w-0 scroll-mt-32 rounded-2xl border border-line bg-surface shadow-xs', className)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3 focus-visible:focus-ring sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="type-body-sm min-w-0 flex-1 font-semibold text-ink">{summary}</span>
        <Icon name="chevron-down" size="sm" className="shrink-0 text-ink-2 transition-transform duration-fast group-open/all:rotate-180" />
      </summary>
      <div className="border-t border-line px-4 py-5 sm:px-5">{children}</div>
    </details>
  );
}
