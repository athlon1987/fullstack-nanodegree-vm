import { BOARD_COMMITTEES, LEADERSHIP_RETRIEVED, pick, type Lang, type Leader } from '@/content';
import type { Translator } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { BioToggle } from './bio-toggle';
import { formatPartialDate, resolveCorporateSources } from './corporate-data.server';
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
}

/** The portrait, or a monogram when none is published. Decorative sizes; the file is 360 px square. */
function Portrait({ leader, lang, t, lead }: { leader: Leader; lang: Lang; t: Translator; lead: boolean }) {
  const size = lead ? 'size-28 sm:size-40' : 'size-20 sm:size-24';
  const alt = t('corporatePages.leadership.portraitAlt', { name: leader.name, title: pick(leader.title, lang) });
  if (!leader.portrait) {
    const initials = leader.name
      .replace(/^(Tan Sri \(Dr\)|Dato’|Datuk|Sr|Ts\.)\s+/, '')
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('');
    return (
      <span role="img" aria-label={alt} className={cn(size, 'type-title-lg flex shrink-0 items-center justify-center rounded-xl bg-page-subtle text-ink')}>
        {initials}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a 6 KB AVIF already at its display size; next/image would re-encode it and add client code
    <img
      src={leader.portrait.src}
      width={leader.portrait.width}
      height={leader.portrait.height}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn(size, 'shrink-0 rounded-xl bg-page-subtle object-cover')}
    />
  );
}

/**
 * Round 11: one member of the Board or the management team. Name and title as published, the
 * appointment date the biography gives, and the summarised biography behind a button (the lead
 * variant shows its first paragraph). Each card is an anchor (`#board-…`, `#management-…`).
 */
export function LeaderCard({ leader, lang, t, variant = 'compact', headingLevel = 3, crossLink }: LeaderCardProps) {
  const lead = variant === 'lead';
  const Heading = `h${headingLevel}` as 'h3' | 'h4';
  const title = pick(leader.title, lang);
  const sources = resolveCorporateSources(leader.sources);
  const paragraphs = leader.bio.map((paragraph) => pick(paragraph, lang));
  const shown = lead ? paragraphs.slice(0, 1) : [];
  const hidden = lead ? paragraphs.slice(1) : paragraphs;
  const committees = leader.committees ?? [];

  return (
    <article
      id={leader.id}
      aria-labelledby={`${leader.id}-name`}
      className={cn('flex scroll-mt-32 flex-col rounded-2xl border border-line bg-surface shadow-sm', lead ? 'p-5 sm:p-7' : 'p-4 sm:p-5')}
    >
      <div className={cn('flex items-start', lead ? 'gap-5 sm:gap-7' : 'gap-4')}>
        <Portrait leader={leader} lang={lang} t={t} lead={lead} />
        <div className="min-w-0 pt-1">
          <Heading id={`${leader.id}-name`} className={cn('text-ink', lead ? 'type-title-lg sm:type-display-sm' : 'type-title-md')}>
            {leader.name}
          </Heading>
          <p className={cn('text-ink-2', lead ? 'type-body-lg mt-1.5' : 'type-body-sm mt-1')}>{title}</p>
          {leader.appointed ? (
            <p className="type-caption mt-1.5 font-semibold text-ink-3">{t('corporatePages.leadership.appointed', { date: formatPartialDate(leader.appointed, lang) })}</p>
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

      <BioToggle
        className={lead ? 'pt-3' : 'pt-2'}
        showLabel={t('corporatePages.leadership.readBio')}
        hideLabel={t('corporatePages.leadership.hideBio')}
        name={leader.name}
      >
        <div className="flex max-w-reading flex-col gap-3">
          {hidden.map((paragraph) => (
            <p key={paragraph} className="type-body-sm text-ink-2">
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
          <FactMeta provenance="official" dateLabel={t('corporatePages.leadership.creditsRetrieved', { date: formatPartialDate(LEADERSHIP_RETRIEVED, lang) })} sources={sources} />
        </div>
      </BioToggle>
    </article>
  );
}
