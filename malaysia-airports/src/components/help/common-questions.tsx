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
}

/**
 * Round 15 (spec 3.14 block 3; mockup help-*): the help centre's six common questions, one card of
 * rows, each row a link to its answer. Server-rendered; the list is a round-14 `Reveal` (spec 3.1: blocks
 * wholly below the fold rise in as they scroll into view; nothing on the first screen is hidden).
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
            <LocaleLink href={item.href} className="help-row" data-faq={item.id}>
              <span className="min-w-0">
                {item.question}
                {item.answer ? <span className="help-row-answer"> {item.answer}</span> : null}
              </span>
              <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
            </LocaleLink>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
