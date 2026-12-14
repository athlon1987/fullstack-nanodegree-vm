import type { Lang } from '@/content/types';
import type { Translator } from '@/lib/i18n/translate';
import { FaqList } from './faq-list';
import { faqViews } from './help-views.server';

/**
 * Round 15 (spec 2.10, 3.15, CM-T5, CM-T7): the questions of a help topic that stopped being a
 * topic ("About this site" -> About this prototype, "Privacy and your data" -> Privacy, "Assistance
 * and accessibility" -> Assistance and accessibility), on the page its address now redirects to.
 * Each question keeps its id, so `faqHref` links, the search index and the concierge land on it.
 * Step C5 places them in the sections they answer; until then they sit together at the page's end.
 */
export function MovedQuestions({ topic, lang, t, className }: { topic: 'about-this-site' | 'privacy' | 'accessibility'; lang: Lang; t: Translator; className?: string }) {
  const faqs = faqViews(lang, topic);
  if (faqs.length === 0) return null;
  const id = `moved-${topic}-title`;
  return (
    <section aria-labelledby={id} className={className} data-moved-questions={topic} data-block="moved-questions">
      <h2 id={id} className="type-display-sm mb-4 text-ink sm:mb-6">
        {t('helpPages.centre.commonTitle')}
      </h2>
      <FaqList faqs={faqs} t={t} labelledBy={id} />
    </section>
  );
}
