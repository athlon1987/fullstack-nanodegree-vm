/**
 * Server-only builders for the help centre: localised FAQ and topic views, contacts and official
 * links resolved from the content layer. Never import from a Client Component.
 */
import { FAQS, GROUP_CONTACTS, HELP_TOPICS, getAirport, getFaq, getSource, localizeAirport, pick, resolveSources, type Contact, type Faq, type Lang, type Source } from '@/content';
import type { Translator } from '@/lib/i18n/translate';
import { faqHref } from '@/lib/nav/faq-href';
import { HELP_TOPIC_NODES, nodeLabel, siteNode, type NodeId } from '@/lib/nav/site-tree';
import type { FactView } from '@/components/guides/fact-card';
import { HELP_TOPIC_ORDER, TOPIC_OFFICIAL, WHO_CONTACT_KEYS, WHO_HANDLES_FAQ, helpTopicIcon } from './help-meta';
import type { IconKey } from '@/components/ui/icon';

export interface FaqView extends FactView {
  topic: string;
  topicTitle: string;
  question: string;
  answer: string;
  asOf?: string;
  airports: { code: string; name: string }[];
  /** The question's final address (`faqHref`): its topic, or the page a moved topic's questions live on. */
  href: string;
}

export interface HelpTopicView {
  slug: string;
  title: string;
  summary: string;
  icon: IconKey;
  count: number;
}

export interface ContactView {
  id: string;
  kind: Contact['kind'];
  label: string;
  value: string;
  href?: string;
  note?: string;
  /** Polish X3 (spec 4.2 item 2): the note line's words when the content has no note ("Hours and scope not published"). */
  noteMissing: string;
  scope: string;
  sources: Source[];
}

export interface OfficialLinkView {
  id: string;
  label: string;
  url: string;
  sources: Source[];
}

const topicTitle = (slug: string, lang: Lang) => {
  const topic = HELP_TOPICS.find((item) => item.slug === slug);
  return topic ? pick(topic.title, lang) : slug;
};

/** The pages the three moved topics' questions live on now (spec 2.10), named as the menus name them. */
const MOVED_TOPIC_NODES: Record<string, NodeId> = { 'about-this-site': 'about-prototype', privacy: 'privacy', accessibility: 'accessibility' };

/** Where a question lives, for a search result: its topic's title, or the page it moved to ("Privacy"). */
export function faqPlaceTitle(faq: Pick<FaqView, 'topic' | 'topicTitle'>, t: Translator): string {
  const node = MOVED_TOPIC_NODES[faq.topic];
  return node ? nodeLabel(node, t) : faq.topicTitle;
}

/** "Who handles it" for a question, translated (round 15, spec 3.15: each answer opens with it), when known. */
export function whoHandles(id: string, t: Translator): string | undefined {
  const who = WHO_HANDLES_FAQ[id];
  return who ? t(WHO_CONTACT_KEYS[who]) : undefined;
}

export function toFaqView(faq: Faq, lang: Lang): FaqView {
  const question = pick(faq.question, lang);
  const answer = pick(faq.answer, lang);
  return {
    id: faq.id,
    topic: faq.topic,
    topicTitle: topicTitle(faq.topic, lang),
    question,
    answer,
    title: question,
    body: answer,
    provenance: faq.provenance,
    sources: resolveSources(faq.sources),
    asOf: faq.asOf,
    airports: (faq.airports ?? []).map((slug) => {
      const airport = getAirport(slug);
      return { code: airport?.code ?? slug.toUpperCase(), name: airport ? localizeAirport(airport, lang).shortName : slug.toUpperCase() };
    }),
    href: faqHref(faq),
  };
}

export function faqViews(lang: Lang, topic?: string): FaqView[] {
  return FAQS.filter((faq) => !topic || faq.topic === topic).map((faq) => toFaqView(faq, lang));
}

export function faqView(id: string, lang: Lang): FaqView | undefined {
  const faq = getFaq(id);
  return faq ? toFaqView(faq, lang) : undefined;
}

export function helpTopicViews(lang: Lang): HelpTopicView[] {
  const order = (slug: string) => {
    const index = HELP_TOPIC_ORDER.indexOf(slug);
    return index === -1 ? HELP_TOPIC_ORDER.length : index;
  };
  return [...HELP_TOPICS]
    .sort((a, b) => order(a.slug) - order(b.slug))
    .map((topic) => ({
      slug: topic.slug,
      title: pick(topic.title, lang),
      summary: pick(topic.summary, lang),
      icon: helpTopicIcon(topic.slug),
      count: FAQS.filter((faq) => faq.topic === topic.slug).length,
    }));
}

/** What each source supports, by source id: the questions that cite it (for `SourcesDisclosure`). */
export function supportsOf(faqs: readonly { question: string; sources: readonly { id: string }[] }[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const faq of faqs) for (const source of faq.sources) (out[source.id] ??= []).push(faq.question);
  return out;
}

/** One tile of the help centre's grid (spec 3.14 block 2): a destination of the site tree. */
export interface HelpTileView {
  key: NodeId;
  href: string;
  label: string;
  icon: IconKey;
}

/**
 * The help centre's nine equal tiles (spec 3.14, mockup help-*): the seven help topics of the Help
 * menu, with "Assistance and accessibility" (`/accessibility`) after "Parking and transport", then
 * "Contact Malaysia Airports". Labels and paths come from the site tree, so a tile always reads as
 * its destination's one label (P11).
 */
/**
 * Where a long word may break in a 106 px phone tile: a soft hyphen (shown as "-" only when it breaks;
 * `Tile` names the link without it). "kebolehcapaian" is wider than the tile at 100 % text, and without
 * a break it pushed the grid 7 px off the screen.
 */
const SOFT_BREAKS: Record<string, string> = { kebolehcapaian: 'keboleh\u00ADcapaian' };
const softBreaks = (label: string) => (label.includes('\u00AD') ? label : label.replace(/[\p{L}]+/gu, (word) => SOFT_BREAKS[word] ?? word));

export function helpCentreTiles(t: Translator): HelpTileView[] {
  const topics: readonly NodeId[] = HELP_TOPIC_NODES;
  const ids: NodeId[] = [...topics.slice(0, 5), 'accessibility', ...topics.slice(5), 'contact'];
  return ids.map((id) => {
    const node = siteNode(id);
    const path = node.path ?? '/help';
    const slug = path.startsWith('/help/') ? path.slice('/help/'.length) : id;
    return { key: id, href: path, label: softBreaks(nodeLabel(id, t, 'tile')), icon: node.icon ?? helpTopicIcon(slug) };
  });
}

/** Official contacts: the group lines, then KLIA's own channels, without duplicates. */
export function contactViews(lang: Lang, t: Translator): ContactView[] {
  const klia = getAirport('kul');
  const seen = new Set<string>();
  const views: ContactView[] = [];
  const add = (contact: Contact, scope: string) => {
    const key = `${contact.kind}:${contact.value}`;
    if (seen.has(key)) return;
    seen.add(key);
    views.push({
      id: key,
      kind: contact.kind,
      label: pick(contact.label, lang),
      value: contact.value,
      href: contact.href,
      note: contact.note ? pick(contact.note, lang) : undefined,
      noteMissing: t('common.labels.contactNoteNotPublished'),
      scope,
      sources: resolveSources(contact.sources),
    });
  };
  for (const contact of GROUP_CONTACTS) add(contact, t('common.appName'));
  for (const contact of klia?.contacts ?? []) add(contact, t('guidePages.help.klia'));
  return views;
}

export function officialLinks(topic: string, t: Translator): OfficialLinkView[] {
  return (TOPIC_OFFICIAL[topic] ?? [])
    .map((item) => {
      const source = getSource(item.source);
      return source ? { id: item.source, label: t(item.label), url: source.url, sources: [source] } : undefined;
    })
    .filter((item): item is OfficialLinkView => Boolean(item));
}
