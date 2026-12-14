'use client';

import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useT } from '@/lib/i18n/client';
import { IconButton } from '@/components/ui/icon-button';

export interface FilterSheetProps {
  open: boolean;
  /** Called when the sheet closes itself (Escape, the close button, a tap on the backdrop). */
  onClose: () => void;
  title: string;
  /** Actions pinned to the bottom edge ("Show 114 places", "Clear all"). */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * The directory's filters on phones and tablets (round 14, spec 6.4): a bottom sheet (a side panel
 * from `sm`) built on the native `<dialog>` element. `showModal()` gives the modal behaviour the
 * shared Radix dialog gives elsewhere (the page behind is inert, focus stays inside, Escape closes,
 * focus returns to the button that opened it) without its 9.8 KB on the directory's first load
 * (B5, measured). It looks like the shared sheet: the grabber, the 28 px corners, the header row.
 */
export function FilterSheet({ open, onClose, title, footer, children }: FilterSheetProps) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // Round 15 verify (L-7, S-T7): `showModal()` makes the rest of the page inert, which restyles every
      // element of the page (191 ms of the press's 250 ms at 4x CPU with all 114 tiles shown; INP 488 ms).
      // It runs once the press itself has painted (a frame, then a task), so the press answers at once;
      // the groups' `content-visibility` (r15-b.css) keeps the restyle to what is on screen.
      let timer: ReturnType<typeof setTimeout> | undefined;
      const frame = requestAnimationFrame(() => {
        timer = setTimeout(() => {
          if (!dialog.open && dialog.isConnected) dialog.showModal();
        }, 0);
      });
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
      };
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // Preserved routes (`<Activity>`): closed when the directory is hidden.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A tap on the backdrop (the dialog element itself, outside its panel) closes it.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-0 mt-auto max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl border border-b-0 border-line bg-surface-raised p-0 pb-[env(safe-area-inset-bottom)] text-ink shadow-xl backdrop:bg-midnight/60 open:flex open:animate-sheet-in-bottom sm:my-3 sm:mr-3 sm:ml-auto sm:h-[calc(100dvh-1.5rem)] sm:max-h-none sm:w-[28rem] sm:max-w-[calc(100vw-1.5rem)] sm:rounded-3xl sm:border-b sm:pb-0 sm:open:animate-sheet-in-right"
    >
      <span aria-hidden="true" className="mx-auto mt-2 block h-1 w-10 shrink-0 rounded-full bg-line-strong sm:hidden" />
      <header className="flex items-start justify-between gap-4 border-b border-line py-3 pr-3 pl-5 sm:pl-6">
        <h2 id={titleId} className="type-title-lg py-1.5 text-ink">
          {title}
        </h2>
        <IconButton icon="x" label={t('common.actions.close')} className="ml-auto bg-fill hover:bg-fill-hover" onClick={() => ref.current?.close()} />
      </header>
      {/* The controls exist only while the sheet is open: the rail holds the same ones on desktops. */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{open ? children : null}</div>
      {footer ? <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-4 sm:px-6">{footer}</footer> : null}
    </dialog>
  );
}
