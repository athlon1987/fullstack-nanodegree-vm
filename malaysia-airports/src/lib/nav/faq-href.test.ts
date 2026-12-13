import { describe, expect, it } from 'vitest';
import { FAQS, HELP_TOPICS } from '@/content';
import { MOVED_HELP_TOPICS, REDIRECT_SOURCES, redirectTarget } from '@/lib/seo/round15-redirects';
import { faqHref, faqTopicPath } from './faq-href';

/** Spec 2.10 ("Anchors that must survive"), PG-T13, CM-T7: FAQ links go to the final page, no 308 hop. */
describe('faqHref', () => {
  it('links a question on a kept topic to its help page', () => {
    expect(faqHref({ topic: 'baggage', id: 'faq-x' })).toBe('/help/baggage#faq-x');
    expect(faqTopicPath('lost-property')).toBe('/help/lost-property');
  });

  it('links a question of a moved topic to its new page, keeping the id', () => {
    expect(faqHref({ topic: 'privacy', id: 'faq-p' })).toBe('/privacy#faq-p');
    expect(faqHref({ topic: 'about-this-site', id: 'faq-a' })).toBe('/about-this-prototype#faq-a');
    expect(faqHref({ topic: 'accessibility', id: 'faq-w' })).toBe('/accessibility#faq-w');
  });

  it('never returns a redirect source for any question in the content', () => {
    expect(Object.keys(MOVED_HELP_TOPICS).sort()).toEqual(['about-this-site', 'accessibility', 'privacy']);
    expect(FAQS.length).toBeGreaterThan(0);
    for (const faq of FAQS) {
      const href = faqHref(faq);
      const path = href.split('#')[0];
      expect(REDIRECT_SOURCES, faq.id).not.toContain(path);
      expect(href.endsWith(`#${faq.id}`)).toBe(true);
      // Each moved topic's questions land where the redirect lands.
      const moved = redirectTarget(`/help/${faq.topic}`);
      if (moved) expect(path).toBe(moved.split('#')[0]);
    }
    // Every moved topic is (still) a topic of the content, so the mapping cannot drift silently.
    for (const topic of Object.keys(MOVED_HELP_TOPICS)) expect(HELP_TOPICS.some((item) => item.slug === topic) || FAQS.some((faq) => faq.topic === topic), topic).toBe(true);
  });
});
