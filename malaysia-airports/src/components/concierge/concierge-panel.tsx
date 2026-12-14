'use client';

/**
 * The concierge panel: a sheet opened from the search palette's first row (round 15: the header
 * launcher is gone) and from the pages that hand a question over (`overlays.openConcierge(question?)`).
 * Round 15 (spec 2.8): 4 suggested questions, one privacy line and "Open full page". Mounted once by `GlobalOverlays`, so
 * this file stays small: the conversation, the answer views and the ask flow load the first
 * time the panel opens, and since round 5 so does the concierge's copy (the root dictionary
 * carries only this frame's three keys: `PARTIAL_NAMESPACES` in `@/lib/i18n`).
 */
import { Suspense, lazy, useMemo, type ComponentProps } from 'react';
import { I18nExtend, useLang, useT, type PartialDictionary } from '@/lib/i18n/client';
import { LocaleLink } from '@/components/common/locale-link';
import { closeOverlay, useOverlayDialog } from '@/components/shell/overlay-store';
import { Icon } from '@/components/ui/icon';
import { Sheet, SheetContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

const ConciergeChat = lazy(() =>
  Promise.all([import('./concierge-chat'), import('@/lib/i18n/features/concierge')]).then(([chat, copy]) => ({
    default: function ConciergeChatWithCopy(props: ComponentProps<typeof chat.ConciergeChat>) {
      const lang = useLang();
      const dictionary = useMemo(() => ({ conciergePage: (lang === 'ms' ? copy.conciergePageMs : copy.conciergePageEn) as unknown as PartialDictionary }), [lang]);
      return (
        <I18nExtend dictionary={dictionary}>
          <chat.ConciergeChat {...props} />
        </I18nExtend>
      );
    },
  })),
);

function Loading() {
  const t = useT();
  return (
    <div role="status" aria-label={t('common.labels.loading')} className="flex flex-col gap-3">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export function ConciergePanel() {
  const t = useT();
  const dialog = useOverlayDialog('concierge');
  return (
    <Sheet open={dialog.open} onOpenChange={dialog.onOpenChange}>
      <SheetContent
        title={t('conciergePage.title')}
        description={t('conciergePage.panelDescription')}
        onCloseAutoFocus={dialog.onCloseAutoFocus}
        className="max-sm:h-[88dvh] sm:w-[32rem]"
      >
        <div className="flex h-full min-h-0 flex-col">
          <Suspense fallback={<Loading />}>
            <ConciergeChat
              variant="panel"
              initialQuestion={dialog.payload.question}
              toolbarEnd={
                // Round 15 (spec 2.8): "Open full page" in words (it was an unlabelled arrow).
                <LocaleLink href="/concierge" onClick={() => closeOverlay()} className="link-action type-body-sm ml-1 whitespace-nowrap">
                  {t('conciergePage.openFullPage')}
                  <Icon name="chevron-right" size="sm" strokeWidth={2} />
                </LocaleLink>
              }
            />
          </Suspense>
        </div>
      </SheetContent>
    </Sheet>
  );
}
