import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { Reveal } from '@/lib/motion';

export interface CommonQuestion {
  id: string;
  /** The question's final address (`faqHref`): no redirect hop. */
  href: string;
  question: string;
  /** A short answer shown after the question in a quieter tone ("Your airline handles it"). */
  answer?: string;
  /** The answer itself, shown when the row is opened. */
  body?: string;
  /** The link to the answer in its topic: "More in Flights and disruption". */
  more?: string;
}

/**
 * Round 15 (spec 3.14 block 3; mockup help-*): the help centre's six common questions, one card of
 * rows. Round 15 verify (V2-03, BU-6e; lead amendment L-1): each row opens in place to its answer and
 * the link into the topic ("More in Flights and disruption ›"), a native `<details>` that works without
 * JavaScript, so the first screen links each topic once (its tile) now that the questions follow the
 * tiles at the normal gap. Server-rendered; the list is a round-14 `Reveal` (spec 3.1: blocks wholly
 * below the fold rise in as they scroll into view; nothing on the first screen is hidden).
 */
export function CommonQuestions({ title, questions }: { title: string; questions: readonly CommonQuestion[] }) {
  return (
    <section aria-labelledby="help-common-title" className="help-block" data-block="common-questions">
      <h2 id="help-common-title" className="type-display-sm help-block-title text-ink">
        {title}
      </h2>
      <Reveal as="ul" stagger className="help-rows">
        {questions.map((item) => (
          <li key={item.id}>
            <details className="help-row-details group/q" data-faq={item.id}>
              <summary className="help-row [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  {item.question}
                  {item.answer ? <span className="help-row-answer"> {item.answer}</span> : null}
                </span>
                <Icon name="chevron-down" strokeWidth={2} className="help-row-chevron transition-transform duration-fast group-open/q:rotate-180" />
              </summary>
              <div className="help-row-body">
                {item.body ? <p className="type-body text-ink-2">{item.body}</p> : null}
                <LocaleLink href={item.href} className="link-action help-row-more mt-2">
                  {item.more ?? item.question}
                  <Icon name="chevron-right" size="sm" strokeWidth={2} />
                </LocaleLink>
              </div>
            </details>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
