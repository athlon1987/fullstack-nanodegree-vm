'use client';

import { useId, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';

export interface BioToggleProps {
  /** "Read biography" and "Hide biography". */
  showLabel: string;
  hideLabel: string;
  /** The person's name: read after the label by screen readers, so 29 buttons are told apart. */
  name: string;
  /** The biography, rendered on the server: it is in the HTML, hidden until opened. */
  children: ReactNode;
  className?: string;
}

/**
 * Round 11 (leadership page): a biography behind a button with `aria-expanded` and
 * `aria-controls`. Closed in the server HTML, so opening one never moves anything above it
 * (layout shift stays 0); Enter and Space open it as on any button, and focus stays on the button.
 */
export function BioToggle({ showLabel, hideLabel, name, children, className }: BioToggleProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="link-action inline-flex min-h-11 items-center gap-1.5 text-left font-semibold text-ink"
      >
        <span>
          {open ? hideLabel : showLabel}
          <span className="sr-only">: {name}</span>
        </span>
        <Icon name="chevron-down" size="sm" strokeWidth={2} className={cn('shrink-0 transition-transform duration-fast motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      <div id={id} hidden={!open} className="pt-2">
        {children}
      </div>
    </div>
  );
}
