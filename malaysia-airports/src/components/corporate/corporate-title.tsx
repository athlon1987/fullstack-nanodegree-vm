import type { ReactNode } from 'react';
import type { Lang } from '@/content/types';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { cn } from '@/lib/cn';

export interface CorporateTitleProps {
  lang: Lang;
  /** The page's h1: its destination's label (P11), the place's name on the overview. */
  title: string;
  /** One line under the title. */
  lead?: ReactNode;
  /** The trail for the breadcrumb JSON-LD (paths without the locale), home left out. The visible breadcrumb is the footer's (A3). */
  trail: readonly { name: string; path: string }[];
  /** "‹ Media centre" on a news article (third-level pages only, spec 3.1). */
  back?: ReactNode;
  /** Under the lead: a date line, chips. */
  children?: ReactNode;
  /** The `data-block` name (budget groups, block order); `null` when the title sits inside a block of the page's own (a news article's story). */
  block?: string | null;
  className?: string;
}

/**
 * Round 15 (spec 3.26): the top of a corporate page: h1 and one line. No eyebrow, no photo hero, no
 * breadcrumb in the content area (the footer carries it on desktop; the JSON-LD stays in the page)
 * and no disclaimer card (the concept banner and the footer's legal paragraph say it once).
 */
export function CorporateTitle({ lang, title, lead, trail, back, children, block = 'title', className }: CorporateTitleProps) {
  return (
    <div className={cn('corp-title', className)} data-block={block ?? undefined}>
      <JsonLd data={breadcrumbJsonLd(lang, [...trail])} />
      {back}
      <h1 className="type-display-lg corp-title-h1 text-ink">{title}</h1>
      {lead ? <p className="type-body-lg corp-title-lead text-ink-2">{lead}</p> : null}
      {children}
    </div>
  );
}
