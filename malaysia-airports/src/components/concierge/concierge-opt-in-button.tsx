'use client';

import { Button } from '@/components/ui/button';

/** The event the page's conversation listens for to open its opt-in (`ConciergeChat`, page variant). */
export const CONCIERGE_OPT_IN_EVENT = 'ma:concierge-opt-in';

/**
 * "AI wording and saved flight" (round 15, lead amendment L-2, 2026-12-14): the opt-in to the concierge
 * service, inside the page's closed "How answers are put together", where the service is explained,
 * instead of beside the conversation (it was the 16th first-screen choice at 390 with an airport
 * chosen, BU-2). Pressing it opens the conversation's consent step, which takes focus. The label is
 * translated on the server (the page's client dictionary scope covers the conversation only).
 */
export function ConciergeOptInButton({ label }: { label: string }) {
  return (
    <Button variant="secondary" size="sm" iconStart="sparkles" onClick={() => window.dispatchEvent(new CustomEvent(CONCIERGE_OPT_IN_EVENT))}>
      {label}
    </Button>
  );
}
