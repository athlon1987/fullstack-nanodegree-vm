'use client';

import { useState } from 'react';
import { NOTICE_SEVERITIES } from '@/content/values';
import type { NoticeSeverity } from '@/content/types';
import { useT } from '@/lib/i18n/client';
import { FilterChip } from '@/components/ui/filter-chip';
import { NativeSelect } from '@/components/ui/native-select';
import { NoticeList } from './notice-list';
import type { NoticeView } from './notice-utils';

/** A place on the notices page and its notices (built on the server by `noticesByPlace`). */
export interface NoticesBrowserGroup {
  place: string;
  name: string;
  notices: readonly NoticeView[];
}

/**
 * Filters come back by themselves when the list grows past this many notices (spec 3.17, HC-NO4).
 * With 10 or fewer the grouped list is quicker to scan than a form.
 */
export const NOTICE_FILTER_THRESHOLD = 10;

/**
 * The notices page's list (round 15, spec 3.17): the notices in effect and coming up, grouped by
 * place under h2s with ids (`#notices-network`, `#notices-kul`, …), each notice a row that opens.
 * Above `NOTICE_FILTER_THRESHOLD` notices a place select and severity chips appear above the groups;
 * every notice is in the server HTML either way.
 */
export function NoticesBrowser({ groups }: { groups: readonly NoticesBrowserGroup[] }) {
  const t = useT();
  const [place, setPlace] = useState('');
  const [severities, setSeverities] = useState<readonly NoticeSeverity[]>([]);
  const all = groups.flatMap((group) => group.notices);
  const filtered = all.length > NOTICE_FILTER_THRESHOLD;
  const present = NOTICE_SEVERITIES.filter((severity) => all.some((notice) => notice.severity === severity));
  const shown = groups.filter((group) => !place || group.place === place);

  return (
    <div className="notice-groups">
      {filtered ? (
        <form aria-label={t('noticesPage.filtersLabel')} onSubmit={(event) => event.preventDefault()} className="notice-filters">
          <NativeSelect label={t('common.labels.airport')} value={place} onChange={(event) => setPlace(event.target.value)} iconStart="tower-control">
            <option value="">{t('search.everywhere')}</option>
            {groups.map((group) => (
              <option key={group.place} value={group.place}>
                {group.name}
              </option>
            ))}
          </NativeSelect>
          <fieldset className="min-w-0">
            <legend className="type-body-sm mb-1.5 font-semibold text-ink">{t('noticesPage.severity')}</legend>
            <div className="flex flex-wrap gap-2">
              {present.map((severity) => (
                <FilterChip
                  key={severity}
                  pressed={severities.includes(severity)}
                  onPressedChange={(pressed) => setSeverities((current) => (pressed ? [...current, severity] : current.filter((item) => item !== severity)))}
                >
                  {t(`notices.severity.${severity}`)}
                </FilterChip>
              ))}
            </div>
          </fieldset>
        </form>
      ) : null}
      {shown.map((group) => (
        <section key={group.place} aria-labelledby={`notices-${group.place}`} className="notice-group">
          <h2 id={`notices-${group.place}`} className="type-title-md notice-group-title text-ink">
            {group.name}
          </h2>
          <NoticeList
            notices={group.notices}
            severities={severities}
            show="all"
            headingLevel={3}
            emptyText={t('noticesPage.none')}
            compact
            periodInSummary
            rowSources={false}
            announceCount={filtered}
          />
        </section>
      ))}
    </div>
  );
}
