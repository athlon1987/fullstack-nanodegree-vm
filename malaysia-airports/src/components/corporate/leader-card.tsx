import { BOARD_COMMITTEES, LEADERSHIP_RETRIEVED, pick, type Lang, type Leader } from '@/content';
import type { Translator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { noBreak } from '@/components/common/no-break';
import { BioToggle } from './bio-toggle';
import { formatPartialDate } from './corporate-data.server';
import { FactMeta } from './fact-meta';

export interface LeaderCardProps {
  leader: Leader;
  lang: Lang;
  t: Translator;
  /** `lead`: the Chairman and the Managing Director, with a larger portrait and the first paragraph shown. */
  variant?: 'lead' | 'compact';
  /** Heading level of the name, to keep the page outline in order. */
  headingLevel?: 3 | 4;
  /** A link to the same person's entry in the other group ("Also on the Board"). */
  crossLink?: { href: string; label: string };
  /**
   * Round 12, part 2 (critique 11-1, issue 6): `tile`, the leadership page's card: the portrait the
   * card's full width (4:5), the name and title under it, the appointment date and "Read biography"
   * at its foot. `row` (default): the portrait beside the words (the About page's two lead cards).
   */
  layout?: 'row' | 'tile';
  /** Load the portrait at once (the first screen's portraits); others load as they near the screen. */
  eager?: boolean;
  /** Round 14: which grid's reservations a `tile` takes (its names and titles are measured per grid). */
  grid?: keyof typeof TILE_SLOTS;
}

/**
 * The portrait, or a monogram when none is published; the file is 360 px square. Polish 0
 * (critique 11-0, issue 8): a 3:4 frame (180 x 240 on the lead cards and from `sm` on the others),
 * the studio's white blended into a light frame (`mix-blend-multiply` in an isolated frame), the
 * same light frame in both themes, a little greyer in the dark one, so no white square glares on a
 * midnight card.
 */
function Portrait({ leader, lang, t, lead, tile = false, eager = false }: { leader: Leader; lang: Lang; t: Translator; lead: boolean; tile?: boolean; eager?: boolean }) {
  // Polish X3: in a one-column grid of a narrow phone the tile is a row, the portrait 5rem wide beside
  // the words (`[data-leader-tile]` in globals.css).
  const size = tile ? 'w-full aspect-[4/5]' : lead ? 'w-28 h-[9.333rem] sm:w-[11.25rem] sm:h-60' : 'w-24 h-32 sm:w-[11.25rem] sm:h-60';
  const corners = tile ? '' : 'rounded-xl';
  const alt = t('corporatePages.leadership.portraitAlt', { name: leader.name, title: pick(leader.title, lang) });
  if (!leader.portrait) {
    const initials = leader.name
      .replace(/^(Tan Sri \(Dr\)|Dato’|Datuk|Sr|Ts\.)\s+/, '')
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('');
    return (
      <span role="img" aria-label={alt} className={cn(size, corners, 'type-title-lg flex shrink-0 items-center justify-center bg-page-subtle text-ink')}>
        {initials}
      </span>
    );
  }
  return (
    <span className={cn(size, corners, 'isolate block shrink-0 overflow-hidden bg-[#eceef3] dark:bg-[#c9cfdc]')}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a 6 KB AVIF already at its display size; next/image would re-encode it and add client code */}
      <img
        src={leader.portrait.src}
        width={leader.portrait.width}
        height={leader.portrait.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="size-full object-cover object-[50%_30%] mix-blend-multiply"
      />
    </span>
  );
}

/**
 * Reservations of a leadership tile, in lines (spec 4.2), measured in English and Malay at 320, 390
 * and 1440 px (fix log, A6). Names and titles are never clamped. Polish X3: the narrow one-column
 * grid (a row tile, its words in a 182 px column at 320 px) has its own, smaller reservations (the
 * second value, `data-row-lines`), measured there in both languages at 320, 340, 360 and 383 px:
 * names 2 lines, titles 1 (Board) and 3 (management, Malay), the appointment 1 (round14-fix-shell.md).
 */
const TILE_SLOTS = {
  board: { name: ['slot-3', 2], title: ['slot-2', 1], appointed: ['slot-2', 1] },
  management: { name: ['slot-4', 2], title: ['slot-4', 3], appointed: ['slot-2', 1] },
} as const;

/** A slot's row-tile reservation (`data-row-lines`, read by `[data-leader-tile]` in globals.css). */
const rowLines = ([, lines]: readonly [string, number]) => ({ 'data-row-lines': lines });

/**
 * Round 11: one member of the Board or the management team. Name and title as published, the
 * appointment date the biography gives, and the summarised biography behind a button (the lead
 * variant shows its first paragraph). Each card is an anchor (`#board-…`, `#management-…`).
 */
export function LeaderCard({ leader, lang, t, variant = 'compact', headingLevel = 3, crossLink, layout = 'row', eager = false, grid = 'board' }: LeaderCardProps) {
  const lead = variant === 'lead';
  const Heading = `h${headingLevel}` as 'h3' | 'h4';
  const title = pick(leader.title, lang);
  const paragraphs = leader.bio.map((paragraph) => pick(paragraph, lang));
  const shown = lead ? paragraphs.slice(0, 1) : [];
  const committees = leader.committees ?? [];

  const bio = (className: string) => (
      <BioToggle
        className={className}
        showLabel={t(layout === 'tile' ? 'corporatePages.leadership.bioShort' : 'corporatePages.leadership.readBio')}
        closeLabel={t('corporatePages.leadership.closeBio')}
        name={leader.name}
        title={title}
      >
        {/* Polish 0 (critique 11-0, issue 8): the whole biography, at reading size, in the sheet. */}
        <div className="flex max-w-reading flex-col gap-3">
          {/* Round 15 (BU-6a): the appointment date moved from the tile into the sheet. */}
          {leader.appointed ? (
            <p className="type-body font-semibold text-ink">{t('corporatePages.leadership.appointed', { date: noBreak(formatPartialDate(leader.appointed, lang)) })}</p>
          ) : null}
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="type-body text-ink-2">
              {paragraph}
            </p>
          ))}
          {committees.length ? (
            <div>
              <p className="type-caption font-semibold text-ink">{t('corporatePages.leadership.committeeRoles')}</p>
              <ul className="type-body-sm mt-1 flex flex-col gap-0.5 text-ink-2">
                {committees.map((item) => (
                  <li key={item.committee}>
                    {pick(BOARD_COMMITTEES[item.committee], lang)}
                    {' · '}
                    <span className={item.role === 'chair' ? 'font-semibold text-ink' : undefined}>
                      {t(item.role === 'chair' ? 'corporatePages.leadership.chairLabel' : 'corporatePages.leadership.memberLabel')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="type-caption text-ink-3">
            {t('corporatePages.leadership.summaryNote')} {leader.portrait ? t('corporatePages.leadership.photoCredit') : null}
          </p>
          {/* Round 15 (HO-4): the sources are in the page's one Sources and dates disclosure. */}
          <FactMeta provenance="official" dateLabel={t('corporatePages.leadership.creditsRetrieved', { date: formatPartialDate(LEADERSHIP_RETRIEVED, lang) })} sources={[]} />
        </div>
      </BioToggle>
  );

  if (layout === 'tile') {
    // Round 12, part 2 (critique 11-1, issue 6): the portrait the card's full width, the words under it.
    return (
      // Round 14 (spec 4.4 grid 14): every tile of a grid the same size: the portrait 4:5, the name and
      // the title in reserved lines, then the appointment and the cross-link in one line each (kept
      // empty where a leader has none), so the biography buttons of a row line up.
      // Polish X3: names and titles never break inside a word (`overflow-wrap: normal`): the grid
      // gives every card room for its longest word (one column below 22rem, where the card is a row:
      // the portrait beside the words; "Kamaruzzam|an" and "Communica|tions" in 138 px cards at 320).
      // The appointment date is one unit ("1 August 2024" never splits).
      <article
        id={leader.id}
        aria-labelledby={`${leader.id}-name`}
        data-leader-tile=""
        className="card-uniform scroll-mt-32 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm"
      >
        <Portrait leader={leader} lang={lang} t={t} lead={lead} tile eager={eager} />
        <div className="flex min-w-0 flex-1 flex-col px-3.5 pt-3 pb-1.5 sm:px-4 sm:pt-3.5">
          <Heading id={`${leader.id}-name`} {...rowLines(TILE_SLOTS[grid].name)} className={cn('type-title-sm text-ink [overflow-wrap:normal]', TILE_SLOTS[grid].name[0])}>
            {leader.name}
          </Heading>
          <p {...rowLines(TILE_SLOTS[grid].title)} className={cn('type-body-sm mt-1 text-ink [overflow-wrap:normal]', TILE_SLOTS[grid].title[0])}>
            {title}
          </p>
          <div className="mt-auto pt-2">
            {crossLink ? (
              <a href={crossLink.href} className="link type-body-sm mt-1 inline-block text-ink">
                {crossLink.label}
              </a>
            ) : null}
            {bio('pt-0.5')}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      id={leader.id}
      aria-labelledby={`${leader.id}-name`}
      className={cn('flex scroll-mt-32 flex-col rounded-2xl border border-line bg-surface shadow-sm', lead ? 'p-5 sm:p-7' : 'p-4 sm:p-5')}
    >
      <div className={cn('flex items-start', lead ? 'gap-5 sm:gap-7' : 'gap-4 sm:flex-col sm:gap-4')}>
        <Portrait leader={leader} lang={lang} t={t} lead={lead} />
        <div className="min-w-0 pt-1">
          <Heading id={`${leader.id}-name`} className={cn('text-ink', lead ? 'type-title-lg sm:type-display-sm' : 'type-title-md')}>
            {leader.name}
          </Heading>
          <p className={cn('text-ink-2', lead ? 'type-body-lg mt-1.5' : 'type-body-sm mt-1')}>{title}</p>
          {leader.appointed ? (
            <p className="type-caption mt-1.5 font-semibold text-ink-3">{t('corporatePages.leadership.appointed', { date: noBreak(formatPartialDate(leader.appointed, lang)) })}</p>
          ) : null}
          {crossLink ? (
            <a href={crossLink.href} className="link type-body-sm mt-1.5 inline-block text-ink">
              {crossLink.label}
            </a>
          ) : null}
        </div>
      </div>

      {shown.map((paragraph) => (
        <p key={paragraph} className="type-body mt-5 max-w-reading text-ink-2">
          {paragraph}
        </p>
      ))}

      {bio(lead ? 'pt-3' : 'pt-2')}
    </article>
  );
}
