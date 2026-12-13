/**
 * Round 15 (spec 2.10, PG-T13, CM-T7): the one way to build a link to a frequently asked question.
 *
 * Three help topics moved in round 15 (`/help/about-this-site`, `/help/privacy` and
 * `/help/accessibility` now 308 to `/about-this-prototype`, `/privacy` and `/accessibility`), and
 * each question keeps its id on its new page. `faqHref` returns the final URL directly, so no FAQ
 * link costs a redirect hop. It replaces the hand-written `/help/${faq.topic}#${faq.id}` template
 * in search, the concierge, the journey and transport hand-offs and the help pages.
 *
 * The href has no locale prefix: pass it to `LocaleLink` or `localeHref`. Client-safe (pure).
 *
 * @example faqHref({ topic: 'baggage', id: 'faq-bag-delayed' })  // '/help/baggage#faq-bag-delayed'
 * @example faqHref({ topic: 'privacy', id: 'faq-privacy-data' }) // '/privacy#faq-privacy-data'
 */
import { MOVED_HELP_TOPICS } from '@/lib/seo/round15-redirects';

/** What a link to a question needs: its topic slug and its id. */
export interface FaqLinkInput {
  topic: string;
  id: string;
}

/** The page a help topic's questions live on (no fragment): `/help/{topic}`, or its new page. */
export function faqTopicPath(topic: string): string {
  return MOVED_HELP_TOPICS[topic] ?? `/help/${topic}`;
}

/** The final URL of a question: its topic's page and the question's id as the fragment. */
export function faqHref(faq: FaqLinkInput): string {
  return `${faqTopicPath(faq.topic)}#${faq.id}`;
}
