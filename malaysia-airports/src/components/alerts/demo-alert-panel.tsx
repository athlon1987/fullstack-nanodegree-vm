import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import type { NoticeView } from '@/components/airport/notice-utils';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { Icon } from '@/components/ui/icon';

/**
 * Round 14 (spec 3.3, 3.8): the demonstration critical alert on the notices page, where the strip's
 * "Details" leads (`#demo-critical-alert`). Its own panel above the filters, never merged into the
 * notice list: merged, it would have been counted by the status card, offered by the severity
 * filter and shown as a closed row whose Demo tag hid inside the disclosure. Here the octagon, the
 * word "Alert", the Demo tag and the body are always visible, with no disclosure, and a note says it
 * is not a real notice. Arriving from the strip, it shows the `:target` ring (no animation) and
 * clears the sticky header.
 */
export function DemoAlertPanel({ lang, notice }: { lang: Lang; notice: NoticeView }) {
  const t = getT(lang);
  const titleId = `${notice.id}-title`;
  return (
    <section
      id={notice.id}
      aria-labelledby={titleId}
      data-demo-alert-panel=""
      className="scroll-mt-[calc(var(--spacing-sticky)+1rem)] rounded-3xl border border-line bg-surface p-5 shadow-sm target:border-critical-border target:ring-2 target:ring-critical-border sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-critical-bg text-critical-fg">
          <Icon name="octagon-alert" size="md" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="type-body-sm flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-2">
            <span className="font-semibold text-critical-fg">{t('noticesPage.alert')}</span>
            <span aria-hidden="true">·</span>
            <span>{notice.scope ?? t('noticesPage.network')}</span>
            {notice.provenance === 'demo' ? <ProvenanceTagView provenance="demo" label={t('provenance.demo.short')} /> : null}
          </p>
          <h2 id={titleId} className="type-title-md mt-1.5 text-ink">
            {notice.title}
          </h2>
          {notice.body ? <p className="type-body mt-2 max-w-reading text-ink-2">{notice.body}</p> : null}
          <p className="type-body-sm mt-3 max-w-reading text-ink-2">{t('alertStrip.exampleNote')}</p>
        </div>
      </div>
    </section>
  );
}
