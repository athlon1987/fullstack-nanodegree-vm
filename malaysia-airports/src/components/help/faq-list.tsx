import type { Translator } from '@/lib/i18n/translate';
import { ExternalLink } from '@/components/common/external-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { Icon } from '@/components/ui/icon';
import type { FaqView } from './help-views.server';
import { whoHandles } from './help-views.server';
import { OpenOnHash } from './open-on-hash';

/**
 * Round 15 (spec 3.15): a help topic's questions as native disclosures, closed, in one card. Each
 * answer opens with who handles it ("Who handles it: Your airline") where we know, then the answer
 * and its one provenance tag. The question's id is the disclosure's id, so every link built by
 * `faqHref` still lands on it (CM-T7), and `OpenOnHash` opens the one the address names. Without
 * JavaScript every question still opens on a tap, and find-in-page finds closed answers.
 * The sources of every answer are in the page's one Sources and dates disclosure (HO-4).
 */
export interface FaqListProps {
  faqs: readonly FaqView[];
  t: Translator;
  labelledBy?: string;
  /** Official pages, by the question whose answer they belong to (HC-HC10: each link moved into its topic). */
  links?: Readonly<Record<string, readonly { id: string; label: string; url: string }[]>>;
}

export function FaqList({ faqs, t, labelledBy, links = {} }: FaqListProps) {
  return (
    <>
      <ul className="help-faqs" aria-labelledby={labelledBy}>
        {faqs.map((faq) => {
          const who = whoHandles(faq.id, t);
          return (
            <li key={faq.id}>
              <details id={faq.id} className="help-faq" data-faq-item="">
                <summary>
                  <h3 className="help-faq-question">{faq.question}</h3>
                  <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="help-faq-icon" />
                  <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="help-faq-icon" />
                </summary>
                <div className="help-faq-answer">
                  {who ? (
                    <p className="help-faq-who">
                      {t('helpPages.topic.handledBy')} <strong>{who}</strong>
                    </p>
                  ) : null}
                  <p className="type-body text-ink">{faq.answer}</p>
                  {(links[faq.id] ?? []).map((link) => (
                    <p key={link.id} className="mt-2">
                      <ExternalLink variant="action" href={link.url} className="type-body-sm text-ink">
                        {link.label}
                      </ExternalLink>
                    </p>
                  ))}
                  <ProvenanceTagView provenance={faq.provenance} label={t(`provenance.${faq.provenance}.short`)} className="mt-3" />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <OpenOnHash ids={faqs.map((faq) => faq.id)} />
    </>
  );
}
