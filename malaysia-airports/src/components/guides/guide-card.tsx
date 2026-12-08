'use client';

import { useT } from '@/lib/i18n/client';
import { cn } from '@/lib/cn';
import { Card, CardLink } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Photo } from '@/components/ui/photo';
import { revealPhoto } from '@/lib/motion/tokens';
import type { GuideCardView } from './guide-views.server';

export interface GuideCardProps {
  guide: GuideCardView;
  emphasis?: boolean;
  headingLevel?: 2 | 3;
  /** Use the photograph when the guide has one. Default true. */
  photo?: boolean;
  className?: string;
}

/** "Start here": a small solid gold pill, the hub's one gold accent. */
export function StartHerePill({ label, className }: { label: string; className?: string }) {
  return <span className={cn('type-caption inline-flex min-h-7 items-center gap-1.5 rounded-pill bg-gold px-3 font-semibold text-on-gold shadow-sm', className)}>{label}</span>;
}

/**
 * Reservations of a guide card, in lines (spec 4.2), measured in English and Malay at 320, 390 and
 * 1440 px (fix log, A6). Authored copy, never clamped.
 */
const SLOTS = { eyebrow: 'slot-1', title: 'slot-3', summary: 'slot-5 min-[24rem]:slot-4 lg:slot-5' };

/**
 * A guide on the hub or under "Related guides". Round 14 (spec 4.4 grid 15): every card is the same
 * size and shape: a 3:2 picture slot (the guide's photograph, or the midnight band with its line icon
 * and the scattered-flower pattern), then the number of steps, the title and the summary in reserved
 * lines. The title is the card's one link. The words no longer sit on the photograph, and the scopes
 * (which wrapped to four lines in Malay) are left to the hub's filter and the guide's own header.
 */
export function GuideCard({ guide, emphasis = false, headingLevel = 3, photo = true, className }: GuideCardProps) {
  const t = useT();
  const Heading = `h${headingLevel}` as 'h2' | 'h3';
  const image = photo ? guide.image : undefined;
  return (
    <Card as="li" interactive className={cn('flex h-full min-w-0 flex-col overflow-hidden', className)}>
      <div aria-hidden="true" className="surface-midnight relative isolate aspect-[3/2] shrink-0 overflow-hidden rounded-t-[inherit]">
        {image ? (
          <Photo
            image={image}
            alt=""
            sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
            quality={60}
            // Round 14 (spec 7.4): inside a `Reveal photo` it fades up from midnight as the card settles.
            {...revealPhoto}
            className="-z-10 object-cover transition-[scale] duration-slower ease-out motion-ok:group-hover/card:scale-[1.04]"
          />
        ) : (
          <>
            <span className="pattern-tabur-fade absolute inset-0 text-gold opacity-[0.12]" />
            <Icon name={guide.icon} strokeWidth={1.25} className="absolute bottom-5 left-5 size-14 text-gold-bright sm:left-6" />
          </>
        )}
        {emphasis ? <StartHerePill label={t('guidePages.hub.startHere')} className="absolute top-3 left-3" /> : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-5 pt-4 pb-5 sm:px-6 sm:pb-6">
        <p className={cn('type-caption font-semibold text-ink-2', SLOTS.eyebrow)}>{t.count('guidePages.hub.steps', guide.stepCount)}</p>
        <Heading className={cn('type-title-lg text-ink', SLOTS.title)}>
          <CardLink href={`/guides/${guide.slug}`}>{guide.title}</CardLink>
        </Heading>
        <p className={cn('type-body-sm text-ink-2', SLOTS.summary)}>{guide.summary}</p>
      </div>
    </Card>
  );
}
