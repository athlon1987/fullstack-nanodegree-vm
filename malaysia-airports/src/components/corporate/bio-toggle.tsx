'use client';

import { useId, useRef, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/cn';

export interface BioToggleProps {
  /** "Biography" on a leadership tile, "Read biography" elsewhere. */
  showLabel: string;
  /** "Close biography": the sheet's close button. */
  closeLabel: string;
  /** The person's name: read after the label by screen readers, so 29 buttons are told apart; the sheet's heading. */
  name: string;
  /** The person's title, under the name in the sheet. */
  title: string;
  /** The biography, rendered on the server: it is in the HTML, inside the closed sheet. */
  children: ReactNode;
  className?: string;
}

/**
 * Round 11 (leadership page): a biography behind a button. Polish 0 (critique 11-0, issue 8): it
 * opens in a sheet (a modal `<dialog>`) at the right of the screen on a desktop and across a phone,
 * at a reading width, instead of about 30 narrow lines inside a 260 px card. Focus moves to the
 * sheet's Close button and back to the button that opened it; Escape, Close or a click outside
 * closes it. Nothing on the page moves (layout shift stays 0); no motion.
 */
export function BioToggle({ showLabel, closeLabel, name, title, children, className }: BioToggleProps) {
  const sheet = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  return (
    <div className={className}>
      <button
        ref={opener}
        type="button"
        aria-haspopup="dialog"
        onClick={() => sheet.current?.showModal()}
        className="link-action inline-flex min-h-11 items-center gap-1.5 text-left"
      >
        {/* Polish X3: the label on one line ("Read / biography" wrapped in all 29 tiles at 1440). */}
        <span className="whitespace-nowrap">
          {showLabel}
          <span className="sr-only">: {name}</span>
        </span>
        <Icon name="arrow-right" size="sm" strokeWidth={2} className="shrink-0" />
      </button>
      <dialog
        ref={sheet}
        aria-labelledby={headingId}
        data-bio-sheet=""
        onClose={() => opener.current?.focus()}
        onClick={(event) => {
          // A click on the backdrop (the dialog element itself, outside its panel) closes it.
          if (event.target === event.currentTarget) sheet.current?.close();
        }}
        className={cn(
          'm-0 ml-auto h-dvh max-h-none w-[min(34rem,100vw)] max-w-none border-0 bg-surface p-0 text-ink shadow-xl',
          'backdrop:bg-[color-mix(in_srgb,var(--color-scrim)_60%,transparent)] max-sm:w-full',
        )}
      >
        <div className="flex min-h-full flex-col gap-5 px-5 pt-5 pb-10 sm:px-8 sm:pt-7">
          <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div className="min-w-0">
              <h2 id={headingId} className="type-title-lg text-ink">
                {name}
              </h2>
              <p className="type-body mt-1 text-ink-2">{title}</p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => sheet.current?.close()}
              aria-label={closeLabel}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-fill text-ink hover:bg-fill-hover focus-visible:focus-ring"
            >
              <Icon name="x" size="sm" strokeWidth={2} />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}
