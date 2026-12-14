import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Translator } from '@/lib/i18n/translate';
import { SECTION_NODE, siteNode } from '@/lib/nav/site-tree';
import type { SectionId } from '@/lib/nav/section-order';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { Container } from '@/components/ui/container';
import { Icon, type IconKey } from '@/components/ui/icon';

/*
 * Round 15 (spec 3.6, PG-5; mockups transport-*): the frame of every airport section page. The
 * local nav (the airport layout) names the place, so the page starts with its h1, which is the
 * section's label exactly (P11, PG-T5: "Transport", never "Transport to and from KLIA"), with no
 * eyebrow, no lead paragraph and no photo band (PG-5a). The answer follows on the first screen
 * (`data-answer`, PG-5b), then rows that open for details, then the one "Sources and dates"
 * disclosure (PG-5g). Server- and client-safe: no hooks, no dictionaries.
 */

/** A section's one label (its h1, tile and Sections name) in the translator's language. */
export function sectionLabel(section: SectionId, t: Translator): string {
  return t(siteNode(SECTION_NODE[section]).labelKey);
}

export interface SectionHeadProps {
  /** The h1: the section's label (`sectionLabel`), or the page's own title on third-level pages. */
  title: ReactNode;
  /** One "‹ {parent}" link above the h1 on third-level pages (outlet, flight detail; spec 3.1). */
  back?: { href: string; label: string };
  /** The board: the h1 is read by screen readers but not shown on phones (spec 3.8). */
  visuallyHiddenOnPhone?: boolean;
  /** One control beside the h1 (Parking's "Where I parked", the map's terminal switch). */
  aside?: ReactNode;
  /** A line under the h1 that carries an answer (Lounges' one access sentence, the outlet's meta line). */
  line?: ReactNode;
  /** The container's width: `page` (77.5rem, the default) or `wide` (90rem: the board and the map). */
  size?: 'page' | 'wide';
  className?: string;
}

/** The top of a section page: an optional back link, the h1 and at most one control beside it. */
export function SectionHead({ title, back, visuallyHiddenOnPhone = false, aside, line, size = 'page', className }: SectionHeadProps) {
  return (
    <Container size={size} className={cn('sec-head', visuallyHiddenOnPhone && 'sec-head-quiet', className)}>
      {back ? (
        <LocaleLink href={back.href} className="sec-back link-action type-body-sm">
          <Icon name="chevron-left" size="xs" strokeWidth={2.25} />
          {back.label}
        </LocaleLink>
      ) : null}
      <div className="sec-head-row">
        <h1 className={cn('type-display-lg text-balance text-ink', visuallyHiddenOnPhone && 'max-md:sr-only')}>{title}</h1>
        {aside ? <div className="sec-head-aside">{aside}</div> : null}
      </div>
      {line ? <div className="sec-head-line type-body text-ink-2">{line}</div> : null}
    </Container>
  );
}

/** The body of a section page: its blocks in a column, the Sources and dates disclosure last. */
export function SectionMain({ children, size = 'page', className }: { children: ReactNode; size?: 'page' | 'wide'; className?: string }) {
  return (
    <Container size={size} className={cn('sec-main', className)}>
      {children}
    </Container>
  );
}

/** A visible h2 block of a section page (at most 6 per page, BU-6i): the 24 px heading and its content. */
export function SectionBlock({
  id,
  title,
  titleId,
  aside,
  block,
  children,
  className,
}: {
  id?: string;
  title: ReactNode;
  titleId: string;
  /** Controls on the heading's row from 48rem (Transport's destination and sort). */
  aside?: ReactNode;
  /** `data-block` name for the budget script and PG-T4. */
  block?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={titleId} data-block={block} className={cn('sec-block', className)}>
      <div className="sec-block-head">
        <h2 id={titleId} className="type-display-sm text-balance text-ink">
          {title}
        </h2>
        {aside ? <div className="sec-block-aside">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** A one-line row that is a link ("Driving? Parking at KLIA ›", "Lounges and hotel ›"). */
export function SectionRowLink({ href, icon, children, className, external = false }: { href: string; icon?: IconKey; children: ReactNode; className?: string; external?: boolean }) {
  const content = (
    <>
      {icon ? <Icon name={icon} size="md" className="sec-rowlink-icon" /> : null}
      <span className="sec-rowlink-label">{children}</span>
      <Icon name={external ? 'external-link' : 'chevron-right'} strokeWidth={2} className="sec-rowlink-chev size-[1.125rem]" />
    </>
  );
  return external ? (
    <ExternalLink href={href} variant="plain" hideIcon className={cn('sec-rowlink', className)}>
      {content}
    </ExternalLink>
  ) : (
    <LocaleLink href={href} className={cn('sec-rowlink', className)}>
      {content}
    </LocaleLink>
  );
}

/** "KLIA Ekspres (non-stop train to KL Sentral)" → ["KLIA Ekspres", "Non-stop train to KL Sentral"]; a name without a parenthesis has no second part. */
/**
 * A second line without the place the heading already names: "Non-stop train to KL Sentral" under
 * "To KL Sentral" reads "Non-stop train" (mockup transport-phone: "KLIA Ekspres, non-stop").
 */
export function withoutPlace(detail: string | undefined, place: string | undefined): string | undefined {
  if (!detail || !place) return detail;
  const escaped = place.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const trimmed = detail.replace(new RegExp(`\\s+(?:to|ke)\\s+${escaped}\\s*$`, 'i'), '').trim();
  return trimmed.length > 0 ? trimmed : detail;
}

export function splitName(name: string): [string, string | undefined] {
  const match = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(name);
  if (!match || !match[1]) return [name, undefined];
  const rest = match[2].trim();
  return [match[1].trim(), rest.charAt(0).toLocaleUpperCase() + rest.slice(1)];
}
