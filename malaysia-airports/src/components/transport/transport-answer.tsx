import type { Lang } from '@/content/types';
import { formatCurrency, formatDuration } from '@/lib/format';
import type { Translator } from '@/lib/i18n/translate';
import { formatDate, zonedDateTime } from '@/lib/time';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { Icon } from '@/components/ui/icon';
import { splitName, withoutPlace } from '@/components/airport/section-frame';
import type { AnswerFare, TransportAnswerModel } from './transport-data.server';

/** A date key in airport time as "31 Dec 2026". */
function shortDay(key: string, lang: Lang, timeZone: string): string {
  return formatDate(zonedDateTime(key, 720, timeZone), lang, 'medium', timeZone);
}

/** The words over a fare: "Until 31 Dec 2026", "From 1 Jan 2027", or "Fare" for an undated fare. */
function fareLabel(fare: AnswerFare, t: Translator, lang: Lang, timeZone: string): string {
  if (fare.until) return t('transportPages.r15.until', { date: shortDay(fare.until, lang, timeZone) });
  if (fare.from) return t('transportPages.r15.from', { date: shortDay(fare.from, lang, timeZone) });
  return t('transportPages.r15.fare');
}

/**
 * Round 15 (spec 3.8 Transport block 2; mockup transport-*): the answer, first on the page. "To KL
 * Sentral", the option ("KLIA Ekspres, non-stop train to KL Sentral"), its journey time and each
 * published fare with the date that changes its meaning, and the record's provenance tag (HO-3:
 * the record says Estimated, so the card does; the mockup's Official was a placeholder). On phones
 * the first two figures sit side by side and a later fare is one line under them (accepted mockup
 * deviation 3); from 48rem the figures sit in one row beside the names. Server-rendered and static:
 * every fare carries its own date, so nothing depends on today's date.
 */
export function TransportAnswer({ answer, t, lang, timeZone }: { answer: TransportAnswerModel; t: Translator; lang: Lang; timeZone: string }) {
  const [name, fullDetail] = splitName(answer.name);
  const detail = withoutPlace(fullDetail, answer.place);
  const money = (amount: number) => (amount === 0 ? t('transportPages.fare.free') : formatCurrency(amount, lang, { alwaysShowSen: !Number.isInteger(amount) }));
  const [first, ...later] = answer.fares;
  return (
    <section data-answer="" data-block="transport-answer" aria-labelledby="transport-answer-title" className="sec-answer">
      <div className="sec-answer-head">
        <h2 id="transport-answer-title" className="type-title-lg text-ink">
          {t('transportPages.r15.answerTitle', { place: answer.place })}
        </h2>
        <ProvenanceTagView provenance={answer.provenance} label={t(`provenance.${answer.provenance}.short`)} />
      </div>
      <p className="sec-answer-by type-body text-ink-2">
        <Icon name={answer.mode} size="md" className="text-primary-ink" />
        <span>{detail ? `${name}, ${detail.charAt(0).toLocaleLowerCase(lang === 'ms' ? 'ms-MY' : 'en-GB')}${detail.slice(1)}` : name}</span>
      </p>
      <dl className="sec-answer-figs">
        {answer.minutes !== undefined ? (
          <div>
            <dt>{t('transportPages.r15.journey')}</dt>
            <dd className="tabular">{formatDuration(answer.minutes, lang)}</dd>
          </div>
        ) : null}
        {first ? (
          <div data-fare="">
            <dt>{fareLabel(first, t, lang, timeZone)}</dt>
            <dd className="tabular">{money(first.amount)}</dd>
          </div>
        ) : null}
        {later.map((fare) => (
          <div key={`${fare.from ?? ''}${fare.until ?? ''}${fare.amount}`} data-fare="" data-later="">
            <dt>{fareLabel(fare, t, lang, timeZone)}</dt>
            <dd className="tabular">{money(fare.amount)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
