import type { Translator } from '@/lib/i18n/translate';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { GuideActionLink } from './guide-action-link';
import { SCOPE_ICONS, SCOPE_LABEL_KEYS } from './guide-meta';
import type { GuideScope } from './guide-scopes';
import type { GuideSectionView } from './guide-views.server';

/** "Applies to: International flights", said once (round 15, spec 3.19: not once per step). */
export function AppliesTo({ scopes, t, inline = false }: { scopes: readonly GuideScope[]; t: Translator; inline?: boolean }) {
  if (scopes.length === 0) return null;
  const Element = inline ? 'span' : 'p';
  return (
    <Element className={inline ? 'type-body-sm guide-applies guide-applies-inline' : 'type-body-sm guide-applies'} data-applies-to="">
      <Icon name={SCOPE_ICONS[scopes[0]]} strokeWidth={2} className="guide-applies-icon" />
      <span>
        {t('guidePages.scopes.label')}: <strong>{scopes.map((scope) => t(SCOPE_LABEL_KEYS[scope])).join(', ')}</strong>
      </span>
    </Element>
  );
}

/** The scopes every step of a section shares (empty when they differ or there are none). */
export function sectionScopes(section: GuideSectionView): GuideScope[] {
  const [first, ...rest] = section.steps.map((step) => step.scopes.join('|'));
  if (!first || rest.some((key) => key !== first)) return [];
  return section.steps[0].scopes;
}

export interface GuideStepListProps {
  section: GuideSectionView;
  /** The number of the section's first step: steps are numbered through the guide (1 to 6 on Departing). */
  start: number;
  t: Translator;
  /** Lines to add under a step's text, by step id (the Arriving guide's "Meeting someone at: …"). */
  extras?: Readonly<Record<string, { label: string; links: readonly { href: string; label: string }[] }>>;
}

/**
 * A guide section's steps (round 15, spec 3.19): one card of rows, each step its number and title, its
 * text and links, then its one provenance tag. Each step keeps its id (`#meeting-point`), which other
 * pages and the concierge link to. Sources are in the page's one Sources and dates (numbered by
 * step), not under each step; "Applies to" is said once under the section heading when every step
 * shares it. Server-rendered: it works without JavaScript.
 */
export function GuideStepList({ section, start, t, extras = {} }: GuideStepListProps) {
  const shared = sectionScopes(section);
  type Step = GuideSectionView['steps'][number];
  const renderStep = (step: Step, index: number) => {
        const extra = extras[step.id];
        return (
          <li key={step.id} id={step.id} value={start + index} className="guide-step" data-step={start + index}>
            <div className="guide-step-head">
              <span aria-hidden="true" className="guide-step-number tabular">
                {start + index}
              </span>
              <h3 className="guide-step-title">{step.title}</h3>
            </div>
            <p className="guide-step-text">{step.body}</p>
            {step.actions.length > 0 ? (
              <p className="guide-step-actions">
                {step.actions.map((action) => (
                  <GuideActionLink key={action.href} action={action} />
                ))}
              </p>
            ) : null}
            {extra ? (
              <p className="guide-line guide-step-extra">
                <span className="guide-line-label">{extra.label}</span>{' '}
                {extra.links.map((link) => (
                  <LocaleLink key={link.href} href={link.href} className="link-action guide-line-link">
                    {link.label}
                  </LocaleLink>
                ))}
              </p>
            ) : null}
            {/* The step's one tag closes the row, like a footnote, with who the step applies to when the section's
                steps differ ("Applies to: International flights"): the title and the text come first. */}
            <div className="guide-step-tag">
              <ProvenanceTagView provenance={step.provenance} label={t(`provenance.${step.provenance}.short`)} />
              {shared.length === 0 ? <AppliesTo scopes={step.scopes} t={t} inline /> : null}
            </div>
          </li>
        );
  };
  // I4 (BU-1, Arriving and Immigration and customs): in a section whose steps differ in who they apply
  // to, a run of steps only for domestic journeys to Sabah and Sarawak is one row that opens in place,
  // numbers kept (P5: details open on a tap). Links to those steps open it (`OpenTarget`).
  const runs: { borneo: boolean; items: { step: Step; index: number }[] }[] = [];
  section.steps.forEach((step, index) => {
    const borneo = shared.length === 0 && step.scopes.includes('sabah-sarawak');
    const last = runs[runs.length - 1];
    if (last && last.borneo === borneo) last.items.push({ step, index });
    else runs.push({ borneo, items: [{ step, index }] });
  });
  return (
    <ol className="guide-steps" start={start} aria-label={t('guidePages.guide.stepsLabel', { section: section.title })}>
      {runs.flatMap((run) =>
        run.borneo ? (
          <li key={run.items[0].step.id + '-group'} value={start + run.items[0].index} className="guide-step-group">
            <details className="guide-step-more">
              <summary>
                <AppliesTo scopes={run.items[0].step.scopes} t={t} inline />
                <span className="guide-step-more-title">{t('guidePages.guide.borneoGroup', { count: run.items.length })}</span>
              </summary>
              <ol className="guide-steps-inner" start={start + run.items[0].index}>
                {run.items.map(({ step, index }) => renderStep(step, index))}
              </ol>
            </details>
          </li>
        ) : (
          run.items.map(({ step, index }) => renderStep(step, index))
        ),
      )}
    </ol>
  );
}
