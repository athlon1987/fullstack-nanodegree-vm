import type { Translator } from '@/lib/i18n/translate';
import { cn } from '@/lib/cn';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import type { MediaView } from './corporate-data.server';

/**
 * Round 15 (spec 3.25 block 5, 3.26 Media centre): news as compact rows of natural height, each the
 * whole row one link: the date and whether it is a Malaysia Airports release or press coverage, then
 * the title. The summary, labels and sources are on the article (HC-ME3: 474 px cards became rows).
 */
export function NewsRows({ items, t, label, showKind = true, className }: { items: readonly MediaView[]; t: Translator; label?: string; showKind?: boolean; className?: string }) {
  return (
    <ol aria-label={label} className={cn('corp-rows corp-news', className)}>
      {items.map((item) => (
        <li key={item.slug}>
          <LocaleLink href={`/corporate/news/${item.slug}`} className="corp-news-row" data-news={item.slug}>
            <span className="min-w-0">
              <span className="corp-news-meta">
                <time dateTime={item.date}>{item.dateLabel}</time>
                {showKind ? <> · {t(`corporatePages.media.kind.${item.kind}`)}</> : null}
              </span>
              <span className="corp-news-title">{item.title}</span>
            </span>
            <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
          </LocaleLink>
        </li>
      ))}
    </ol>
  );
}
