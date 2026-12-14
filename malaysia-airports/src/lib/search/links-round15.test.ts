/**
 * Round 15 (spec 2.10, CM-T6, CM-T7): the links search and the concierge hand out land where they
 * say, with no redirect hop. Every FAQ link is `faqHref` (three help topics moved pages); no search
 * document cites a redirected path; the company overview is in the index; the concierge's guide
 * passages point at the guide section headings (`#{id}`, the bare content id since C4), and the gaps link that replaced
 * `/accessibility#not-published` points at About this prototype.
 */
import { describe, expect, it } from 'vitest';
import { FAQS, GUIDES, type Lang } from '@/content';
import { buildConciergeKnowledge, guideSectionHref } from '@/lib/concierge/knowledge.server';
import { faqHref } from '@/lib/nav/faq-href';
import { REDIRECT_SOURCES } from '@/lib/seo/round15-redirects';
import { buildSearchDocuments } from './documents';

const LANGS: readonly Lang[] = ['en', 'ms'];
const path = (href: string) => href.split(/[?#]/)[0];

describe.each(LANGS)('search and concierge links (%s)', (lang) => {
  const documents = buildSearchDocuments(lang);
  const knowledge = buildConciergeKnowledge(lang);

  it('builds every FAQ link with faqHref, in search and in the concierge', () => {
    const faqs = documents.filter((document) => document.type === 'faq');
    expect(faqs).toHaveLength(FAQS.length);
    for (const document of faqs) {
      const faq = FAQS.find((item) => `faq:${item.id}` === document.id)!;
      expect(document.href).toBe(faqHref(faq));
    }
    for (const passage of knowledge.passages.filter((item) => item.kind === 'faq')) {
      const faq = FAQS.find((item) => `faq:${item.id}` === passage.id)!;
      expect(passage.href).toBe(faqHref(faq));
    }
  });

  it('cites no redirected path', () => {
    const moved = new Set(REDIRECT_SOURCES);
    expect(documents.filter((document) => moved.has(path(document.href))).map((document) => document.href)).toEqual([]);
    expect(knowledge.passages.filter((passage) => passage.href && moved.has(path(passage.href))).map((passage) => passage.href)).toEqual([]);
  });

  it('lists the company overview', () => {
    const overview = documents.find((document) => document.href === '/corporate');
    expect(overview?.title).toBe(lang === 'en' ? 'Company overview' : 'Gambaran syarikat');
  });

  it('points guide passages at the section headings the guide page renders', () => {
    const guides = knowledge.passages.filter((passage) => passage.kind === 'guide');
    expect(guides.length).toBeGreaterThan(30);
    for (const passage of guides) {
      const [, slug, section] = passage.id.split(':');
      expect(passage.href).toBe(guideSectionHref(slug, section));
      expect(passage.href).toMatch(/^\/guides\/[a-z-]+#[a-z0-9-]+$/);
      expect(passage.href).not.toContain('#section-');
      expect(GUIDES.find((guide) => guide.slug === slug)?.sections.some((item) => item.id === section)).toBe(true);
    }
  });

  it('sends the accessible-toilet gap to About this prototype, not the block that went', () => {
    expect(documents.find((document) => document.id === 'unpublished:accessibleToilet')?.href).toBe('/about-this-prototype#gaps-kul');
    expect(documents.some((document) => document.href.includes('#not-published'))).toBe(false);
  });
});
