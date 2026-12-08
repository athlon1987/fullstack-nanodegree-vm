'use client';

import type { ReactNode } from 'react';
import type { TerminalId } from '@/content/types';
import { useUrlSearchParams } from '@/lib/hooks/use-url';

export interface TerminalSection {
  id: TerminalId;
  content: ReactNode;
}

/**
 * Shows the sections of one terminal when the URL has `?t=T1|T2` (the airport header's terminal
 * chips), and all of them otherwise. The static HTML, and visitors without JavaScript, get every
 * terminal.
 *
 * Round 14 (B5): the URL is read through `useUrlSearchParams`, so the static HTML hydrates in place.
 * It was a `useSearchParams` Suspense boundary whose fallback (every terminal) React threw away and
 * rendered again after hydration: a disclosure opened in the meantime (a lounge group's "All
 * details") closed again under the reader.
 */
export function TerminalSections({ sections }: { sections: readonly TerminalSection[] }) {
  const wanted = useUrlSearchParams().get('t');
  const shown = sections.some((section) => section.id === wanted) ? sections.filter((section) => section.id === wanted) : sections;
  return (
    <>
      {shown.map((section) => (
        <div key={section.id}>{section.content}</div>
      ))}
    </>
  );
}
