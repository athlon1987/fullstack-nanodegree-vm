import { cn } from '@/lib/cn';
import { LocaleLink } from '@/components/common/locale-link';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import type { Translator } from '@/lib/i18n';
import type { MediaView } from './corporate-data.server';
import { FactMeta } from './fact-meta';
import { Reveal } from '@/lib/motion';

export interface MediaListProps {
  items: readonly MediaView[];
  t: Translator;
  /** `list`: the media centre ledger with summaries. `cards`: three across for teasers. */
  variant?: 'list' | 'cards';
  headingLevel?: 2 | 3;
}

function KindBadge({ item, t }: { item: MediaView; t: Translator }) {
  return (
    <Badge tone={item.kind === 'release' ? 'primary' : 'neutral'} size="sm">
      {t(`corporatePages.media.kind.${item.kind}`)}
    </Badge>
  );
}

/**
 * Reservations of the news cards, in lines (spec 4.2), measured in English and Malay at 320, 390 and
 * 1440 px (fix log, A6). Titles and summaries are authored copy, never clamped.
 */
const NEWS_SLOTS = { teaserTitle: 'slot-4 min-[24rem]:slot-3', topic: 'slot-1', title: 'slot-4 min-[24rem]:slot-3', summary: 'slot-15 min-[24rem]:slot-11 md:slot-12 xl:slot-11' };

/** Media centre items: date, whether it is a release or press coverage, topic, title and summary. */
export function MediaList({ items, t, variant = 'list', headingLevel = 3 }: MediaListProps) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3';
  if (variant === 'cards') {
    return (
      // Round 14 (spec 4.4 grid 16): every teaser the same size, the title in reserved lines.
      <Reveal as="ul" stagger data-proportion="news-teasers" className="grid-uniform gap-4 md:grid-cols-3 lg:gap-5">
        {items.map((item) => (
          <li
            key={item.slug}
            className="relative flex min-h-56 min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-[box-shadow,translate,border-color] duration-base ease-out has-[a:hover]:border-line-strong has-[a:hover]:shadow-lg has-[a:focus-visible]:focus-ring motion-ok:has-[a:hover]:-translate-y-0.5"
          >
            <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1">
              <time dateTime={item.date} className="type-caption tabular font-semibold text-ink-2">
                {item.dateLabel}
              </time>
              <KindBadge item={item} t={t} />
            </div>
            {/* title-md, so the corporate hub keeps to eight type sizes (A-14). */}
            <Heading className={cn('type-title-md text-ink [text-wrap:balance]', NEWS_SLOTS.teaserTitle)}>
              <LocaleLink href={`/corporate/news/${item.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl">
                {item.title}
              </LocaleLink>
            </Heading>
            <p className="type-caption mt-auto flex items-center gap-2 border-t border-line pt-3 font-medium text-ink-2">
              <Icon name="newspaper" size="xs" />
              {t(`corporatePages.media.topic.${item.topic}`)}
            </p>
          </li>
        ))}
      </Reveal>
    );
  }
  // Round 14 (spec 4.4 grid 16): the media centre is a grid of equal cards (one, two or three across):
  // date and kind, the title and the summary in reserved lines (never clamped), "Read more" at the foot.
  return (
    <ol data-proportion="news" className="grid-uniform gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <li key={item.slug} className="min-w-0">
          <article className="card-uniform min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
            <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1">
              <time dateTime={item.date} className="type-body-sm tabular font-semibold text-ink">
                {item.dateLabel}
              </time>
              <KindBadge item={item} t={t} />
            </div>
            <p className={cn('type-caption text-ink-3', NEWS_SLOTS.topic)}>{t(`corporatePages.media.topic.${item.topic}`)}</p>
            {/* Round 6 (A-14): title-md, so the media centre keeps to 8 type sizes. */}
            <Heading className={cn('type-title-md mt-3 text-ink', NEWS_SLOTS.title)}>
              <LocaleLink href={`/corporate/news/${item.slug}`} className="decoration-1 underline-offset-4 hover:underline">
                {item.title}
              </LocaleLink>
            </Heading>
            <p className={cn('type-body-sm mt-2 text-ink-2', NEWS_SLOTS.summary)}>{item.summary}</p>
            <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-4">
              <LocaleLink href={`/corporate/news/${item.slug}`} className="link-action type-body-sm">
                {t('corporatePages.common.readMore')}
                <span className="sr-only">: {item.title}</span>
                <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
              </LocaleLink>
              <FactMeta provenance={item.provenance} sources={item.sources} />
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
