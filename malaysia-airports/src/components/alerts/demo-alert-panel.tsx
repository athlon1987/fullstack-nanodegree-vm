import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import type { NoticeView } from '@/components/airport/notice-utils';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { Icon } from '@/components/ui/icon';

/**
 * Round 14 (spec 3.3, 3.8): the demonstration critical alert on the notices page, where the strip's
 * "Details" leads (`#demo-critical-alert`). Its own panel, never merged into the notice list: merged,
 * it would be counted, filtered and shown as a closed row whose Demo tag hid inside the disclosure.
 * Arriving from the strip, it shows the `:target` ring (no animation) and clears the sticky header.
 *
 * Round 15 (spec 3.17, HO-2): two lines. The title with its Demo tag (the panel's one Demo label),
 * then one sentence that says what a real alert would do and that this one disrupts nothing. The
 * octagon is decorative; the word "Alert", the scope and the long body are gone (stream C places the
 * panel after the list).
 */
export function DemoAlertPanel({ lang, notice }: { lang: Lang; notice: NoticeView }) {
  const t = getT(lang);
  const titleId = `${notice.id}-title`;
  return (
    <section
      id={notice.id}
      aria-labelledby={titleId}
      data-demo-alert-panel=""
      className="scroll-mt-[calc(var(--spacing-sticky)+1rem)] rounded-2xl border border-line bg-surface p-5 shadow-tile target:border-critical-border target:ring-2 target:ring-critical-border sm:px-6"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-critical-fg">
          <Icon name="octagon-alert" size="md" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 id={titleId} className="type-title-sm text-ink">
              {notice.title}
            </h2>
            {notice.provenance === 'demo' ? <ProvenanceTagView provenance="demo" label={t('provenance.demo.short')} /> : null}
          </div>
          <p className="type-body-sm mt-1 max-w-reading text-ink-2">{t('alertStrip.panelNote')}</p>
        </div>
      </div>
    </section>
  );
}
