import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Round 15 (spec 3.20 to 3.23, 3.1): the quiet title of the utility pages (Search, Ask the
 * concierge, My journey, Offline access): the h1 at the section pages' size (`type-display-lg`, the
 * mockups' `.sec-h1`: 24 px above and 16 px below on phones, 48 and 24 px from 48rem) and at most one
 * line under it. No eyebrow, no band, no breadcrumb (the desktop breadcrumb is the footer's, and
 * second-level pages have no back link). Render it inside the page's `Container`.
 */
export function UtilityTitle({ title, lead, id, className, children }: { title: string; lead?: string; id?: string; className?: string; children?: ReactNode }) {
  return (
    <header className={cn('mt-6 mb-4 md:mt-12 md:mb-6', className)}>
      <h1 id={id} className="type-display-lg text-balance text-ink">
        {title}
      </h1>
      {lead ? <p className="type-body mt-2 max-w-reading text-ink-2 [text-wrap:pretty]">{lead}</p> : null}
      {children}
    </header>
  );
}
