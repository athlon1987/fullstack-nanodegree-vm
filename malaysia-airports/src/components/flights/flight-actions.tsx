'use client';

import { Suspense, useEffect, useState } from 'react';
import { retryableLazy } from '@/lib/retrying-import';
import { PartBoundary, PartLoading } from '@/components/common/part-boundary';
import type { Flight } from '@/lib/flights';
import { useSavedJourney } from '@/lib/hooks/use-saved-journey';
import { useLang, useT } from '@/lib/i18n/client';
import { LocaleLink } from '@/components/common/locale-link';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { FOLLOW_PANEL_ID, useIsFollowing } from './follow-state';
import { toSavedFlight } from './saved-flight';

export interface FlightActionsProps {
  flight: Flight;
  /** The page title, for the share sheet: "MH 2610 to London". */
  title: string;
}

// The follow panel is opened by few visitors: it loads when the page is idle, or when it is opened
// before that (round 2, E-03), instead of with the flight page.
const loadFollowPanel = () => import('./flight-alerts-panel');
/** The calendar file builder, fetched at idle or on first use (round 5, E-03). */
const loadIcs = () => import('./ics');

/** Anchor of the "My needs" control on the flight page (`NeedsControl`'s section). */
export const NEEDS_CONTROL_ID = 'needs-control';
/** The Share and Add to calendar buttons that "More" shows. */
const MORE_ID = 'flight-more-actions';
// Round 6 (review-3 9.1 item 1): a failed fetch waits for the connection and the panel's errors stay in the panel.
const FollowPanel = retryableLazy(() => loadFollowPanel().then((module) => module.FollowPanel));

/** The current page without its hash, for sharing and for the calendar entry. */
const pageUrl = (): string => window.location.href.split('#')[0];

/**
 * Save to My journey, Follow (opens the follow panel right here, ux-frequent-03), share (the
 * system share sheet where there is one, otherwise copy the link) and add to calendar (an .ics
 * file made in the browser and marked as demonstration data).
 */
export function FlightActions({ flight, title }: FlightActionsProps) {
  const t = useT();
  const lang = useLang();
  const { isFlightSaved, saveFlight, removeFlight } = useSavedJourney();
  const saved = isFlightSaved(flight.id);
  const following = useIsFollowing(flight.id);
  const [followOpen, setFollowOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const idle = typeof window.requestIdleCallback === 'function';
    const handle = idle
      ? window.requestIdleCallback(() => void Promise.all([loadFollowPanel(), loadIcs()]).catch(() => undefined), {
          timeout: 5000,
        })
      : window.setTimeout(() => void Promise.all([loadFollowPanel(), loadIcs()]).catch(() => undefined), 3000);
    return () => (idle ? window.cancelIdleCallback(handle) : window.clearTimeout(handle));
  }, []);

  const share = async () => {
    const url = pageUrl();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title,
          text: t('flightPages.detail.shareText', { title }),
          url,
        });
        setMessage('');
        return;
      } catch (error) {
        // The visitor closed the share sheet: nothing to report.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage(t('flightPages.detail.linkCopied'));
    } catch {
      setMessage(t('flightPages.detail.copyFailed'));
    }
  };

  const addToCalendar = async () => {
    let ics: typeof import('./ics');
    try {
      ics = await loadIcs();
    } catch {
      // The builder's script could not be fetched (round 6): say so; the button works again later.
      setMessage(t('errors.loadFailed'));
      return;
    }
    const { buildIcs, flightCalendarEvent, icsFileName } = ics;
    const file = buildIcs(
      flightCalendarEvent(flight, {
        t,
        lang,
        url: pageUrl(),
        stamp: Date.now(),
      }),
    );
    const href = URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = href;
    link.download = icsFileName(flight);
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 2000);
    setMessage(t('flightPages.detail.calendarDone'));
  };

  return (
    <div className="flex flex-col gap-2">
      {/* I4 (BU-1 flight detail): on a 390 px phone Save, Follow and More share one row (the quiet
          buttons' side padding 10 px there); "More" took a second 44 px row. */}
      <div role="group" aria-label={t('flightPages.detail.actionsLabel')} className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Button
          variant={saved ? 'secondary' : 'primary'}
          iconStart={saved ? 'bookmark-check' : 'bookmark'}
          aria-pressed={saved}
          className={saved ? 'border-ink bg-ink text-page hover:border-ink hover:bg-ink' : undefined}
          onClick={() => (saved ? removeFlight(flight.id) : saveFlight(toSavedFlight(flight, t)))}
        >
          {/* Round 6 (review-3 9.1 item 7): the pressed state also reads "Saved". */}
          {saved ? t('flightPages.detail.savedButton') : t('flightPages.detail.save')}
        </Button>
        {/* Polish 1b (critique-redesign1b item 20): Save is the one filled button; the other four
            are quiet icon-and-label buttons. */}
        <Button
          variant="quiet"
          iconStart={following ? 'bell-ring' : 'bell'}
          aria-expanded={followOpen}
          aria-controls={FOLLOW_PANEL_ID}
          onClick={() => setFollowOpen((value) => !value)}
          className="max-sm:px-2.5"
        >
          {following ? t('flightPages.follow.following') : t('flightPages.follow.button')}
        </Button>
        {/* Round 15 (spec 3.7 block 5): Save, Follow and More (Share, Add to calendar). The "My
            needs" button goes: it only jumped to "Personalise these steps" below. */}
        <Button variant="quiet" iconStart="ellipsis" aria-expanded={moreOpen} aria-controls={MORE_ID} onClick={() => setMoreOpen((value) => !value)} data-more-actions="" className="max-sm:px-2.5">
          {t('flightPages.r15.more')}
        </Button>
        <span id={MORE_ID} hidden={!moreOpen} className="contents">
          <Button variant="quiet" iconStart="share-2" onClick={share}>
            {t('flightPages.detail.share')}
          </Button>
          <Button variant="quiet" iconStart="calendar-days" onClick={() => void addToCalendar()}>
            {t('flightPages.detail.calendar')}
          </Button>
        </span>
      </div>
      <p role="status" className="type-body-sm flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 text-ink-2">
        {saved ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-ink">
              <Icon name="bookmark-check" size="sm" />
              {t('flightPages.detail.savedNote')}
            </span>
            <LocaleLink href="/journey" className="link">
              {t('flightPages.board.openJourney')}
            </LocaleLink>
          </>
        ) : null}
        {message ? <span>{message}</span> : null}
      </p>
      {followOpen ? (
        <PartBoundary onRetry={FollowPanel.renew}>
          <Suspense fallback={<PartLoading />}>
            <FollowPanel flight={flight} />
          </Suspense>
        </PartBoundary>
      ) : null}
    </div>
  );
}
