import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';

export interface DisruptionHelpProps {
  lang: Lang;
  /** The operating airline's name, as on the board. */
  airline: string;
}

/**
 * Round 15 (spec 3.7 block 8): "Delayed or cancelled? Contact AirAsia. What to do ›", one line
 * linking the help topic Flights and disruption (the topic says what to do and who to ask).
 */
export function DisruptionLine({ lang, airline }: DisruptionHelpProps) {
  const t = getT(lang);
  return (
    <p data-disruption-line="" className="type-body flex flex-wrap items-baseline gap-x-2 gap-y-1 text-ink">
      <Icon name="circle-alert" size="sm" className="self-center text-ink-2" />
      <span>{t('flightPages.r15.contactAirline', { airline })}</span>
      <LocaleLink href="/help/flights" className="link-action whitespace-nowrap">
        {t('flightPages.r15.whatToDo')}
        <Icon name="chevron-right" size="xs" strokeWidth={2.25} />
      </LocaleLink>
    </p>
  );
}
