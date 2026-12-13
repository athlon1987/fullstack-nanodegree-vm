import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Reveal } from '@/lib/motion';

export interface SectionHeadingProps {
  /**
   * Section number. Direction v2 retired numbered section prefixes ("01", "02": one of the labels
   * that made pages read like a form), so it is accepted for compatibility and not shown.
   */
  number?: number;
  /** A short label above the heading (sentence case, `ink-2`, no rule before it). One per section at most. */
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** A link or button on the right ("View all"). */
  action?: ReactNode;
  /** Heading level; 2 by default. */
  level?: 2 | 3;
  /**
   * `display` (default): big, confident section type. `title`: the interface size, for dense tool
   * pages. `compact`: `type-display-sm` (24 px), for a page whose every section heading takes that one
   * step (polish X3: the help centre's h2s were six sizes, 14 to 40 px).
   */
  variant?: 'display' | 'title' | 'compact';
  id?: string;
  className?: string;
}

/**
 * Heading for a page section: an optional eyebrow 8 px above the heading, the heading in big
 * display type, an optional lead and one action. Round 14 (spec 2.6): no gold hairline before the
 * eyebrow; the label stands alone, separated by space. Round 14 (spec 7.4, D-4): below the fold it
 * settles into place as it scrolls into view, the words first and the action 60 ms after (`Reveal
 * stagger`: fade and a 24 px rise on a plain surface, the rise only over a photograph or a midnight
 * band; nothing where motion is reduced). It is a reveal of its own, so never put it inside another
 * `Reveal`: reveal the grid beside it instead.
 *
 * @example <SectionHeading eyebrow={t('nav.notices')} title={...} action={<LocaleLink ...>} />
 */
export function SectionHeading({ eyebrow, title, lead, action, level = 2, variant = 'display', id, className }: SectionHeadingProps) {
  const Heading = `h${level}` as 'h2' | 'h3';
  return (
    <Reveal stagger className={cn('mb-7 grid items-end gap-x-10 gap-y-4 sm:mb-10 sm:grid-cols-[minmax(0,1fr)_auto]', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="type-eyebrow mb-2 text-ink-2">{eyebrow}</p>
        ) : null}
        <Heading id={id} className={cn('text-ink', variant === 'display' ? 'type-display-md' : variant === 'compact' ? 'type-display-sm' : 'type-title-lg')}>
          {title}
        </Heading>
        {/* Polish X3 (T-T5): one scale step per width, never a body size nudged up: the body's own size
            on phones (inherited), `type-body-lg` (19 px, its own tracking) from `sm`. It was
            `type-body sm:text-lg`, a 19 px "body" paragraph with the 17 px tracking. */}
        {lead ? <p className="mt-4 max-w-reading text-ink-2 sm:type-body-lg">{lead}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center sm:justify-end">{action}</div> : null}
    </Reveal>
  );
}
