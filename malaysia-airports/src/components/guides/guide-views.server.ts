/**
 * Server-only builders: localised, serialisable views of guides and airport notes.
 * Never import from a Client Component (it reads the whole content layer).
 */
import {
  GUIDES,
  airportsWithContent,
  getAirportContent,
  hasTranslation,
  localizeAirport,
  pick,
  resolveSources,
  type Guide,
  type GuideNote,
  type Lang,
  type Provenance,
  type Source,
} from '@/content';
import { GUIDE_GROUPS, GUIDE_IMAGES, GUIDE_INDEX_GROUPS, GUIDE_NOTE_DIRECTION, GUIDE_NOTE_EXCLUDE, GUIDE_NOTE_TOPICS, guideIcon, type GuideGroupId, type GuideIndexGroupId } from './guide-meta';
import { airportName, MAIN_AIRPORTS, nodeLabel, siteNode, type NodeId, type SiteNodeSpec } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import type { Translator } from '@/lib/i18n/translate';
import { IMAGES } from '@/content/images';
import { toMediaImage, type MediaImage } from '@/components/ui/media';
import { guideScopes, guideStepScopes, type GuideScope } from './guide-scopes';
import type { IconKey } from '@/components/ui/icon';

export interface GuideActionView {
  label: string;
  href: string;
  external: boolean;
}

export interface GuideStepView {
  id: string;
  title: string;
  body: string;
  provenance: Provenance;
  sources: Source[];
  actions: GuideActionView[];
  scopes: GuideScope[];
}

export interface GuideSectionView {
  id: string;
  title: string;
  intro?: string;
  steps: GuideStepView[];
}

export interface GuideCardView {
  slug: string;
  title: string;
  summary: string;
  icon: IconKey;
  scopes: GuideScope[];
  stepCount: number;
  /** A truthful library photograph for the guide (`GUIDE_IMAGES`), decorative on cards: the title names it. */
  image?: MediaImage;
}

export interface GuideView extends GuideCardView {
  sections: GuideSectionView[];
  asOf?: string;
  sources: Source[];
  translationMissing: boolean;
}

export interface AirportNoteView {
  id: string;
  /** The airport's slug (`kul`). */
  airport: string;
  airportCode: string;
  airportName: string;
  title: string;
  body: string;
  provenance: Provenance;
  sources: Source[];
}

function stepCount(guide: Guide): number {
  return guide.sections.reduce((sum, section) => sum + section.steps.length, 0);
}

function guideTranslated(guide: Guide, lang: Lang): boolean {
  if (!hasTranslation(guide.title, lang) || !hasTranslation(guide.summary, lang)) return false;
  return guide.sections.every(
    (section) =>
      hasTranslation(section.title, lang) &&
      hasTranslation(section.intro, lang) &&
      section.steps.every((step) => hasTranslation(step.title, lang) && hasTranslation(step.body, lang)),
  );
}

export function toGuideCard(guide: Guide, lang: Lang): GuideCardView {
  const imageId = GUIDE_IMAGES[guide.slug];
  return {
    slug: guide.slug,
    title: pick(guide.title, lang),
    summary: pick(guide.summary, lang),
    icon: guideIcon(guide.slug),
    scopes: guideScopes(guide),
    stepCount: stepCount(guide),
    ...(imageId ? { image: toMediaImage(IMAGES[imageId], lang, { decorative: true }) } : {}),
  };
}

export function toGuideView(guide: Guide, lang: Lang): GuideView {
  return {
    ...toGuideCard(guide, lang),
    sections: guide.sections.map((section) => ({
      id: section.id,
      title: pick(section.title, lang),
      intro: section.intro ? pick(section.intro, lang) : undefined,
      steps: section.steps.map((step) => ({
        id: step.id,
        title: pick(step.title, lang),
        body: pick(step.body, lang),
        provenance: step.provenance,
        sources: resolveSources(step.sources),
        actions: (step.actions ?? []).map((action) => ({
          label: pick(action.label, lang),
          href: action.href,
          external: /^https?:/.test(action.href),
        })),
        scopes: [...guideStepScopes(guide.slug, step.id)],
      })),
    })),
    asOf: guide.asOf,
    sources: resolveSources(guide.sources),
    translationMissing: !guideTranslated(guide, lang),
  };
}

/** One step of a guide as a view, for pages that reuse guide content (accessibility hub). */
export function guideStepView(guide: Guide | undefined, stepId: string, lang: Lang): GuideStepView | undefined {
  if (!guide) return undefined;
  for (const section of toGuideView(guide, lang).sections) {
    const step = section.steps.find((item) => item.id === stepId);
    if (step) return step;
  }
  return undefined;
}

/** Hub groups with their guide cards, in display order. */
export function guideGroups(lang: Lang): { id: GuideGroupId; cards: GuideCardView[] }[] {
  const placed = new Set(GUIDE_GROUPS.flatMap((group) => group.slugs));
  return GUIDE_GROUPS.map((group, index) => {
    const listed = group.slugs.map((slug) => GUIDES.find((guide) => guide.slug === slug)).filter((guide): guide is Guide => Boolean(guide));
    const extra = index === GUIDE_GROUPS.length - 1 ? GUIDES.filter((guide) => !placed.has(guide.slug)) : [];
    return { id: group.id, cards: [...listed, ...extra].map((guide) => toGuideCard(guide, lang)) };
  });
}

export function toNoteView(note: GuideNote, lang: Lang): AirportNoteView {
  const content = getAirportContent(note.airport);
  return {
    id: note.id,
    airport: note.airport,
    airportCode: content?.airport.code ?? note.airport.toUpperCase(),
    airportName: content ? localizeAirport(content.airport, lang).shortName : note.airport.toUpperCase(),
    title: pick(note.title, lang),
    body: pick(note.body, lang),
    provenance: note.provenance,
    sources: resolveSources(note.sources),
  };
}

/**
 * Sourced airport notes for a guide: every airport with content, topics from `GUIDE_NOTE_TOPICS`,
 * less the notes the guide no longer lists (`GUIDE_NOTE_EXCLUDE`, round 15: merged into its steps or
 * moved to another page).
 */
export function airportNotesForGuide(slug: string, lang: Lang): AirportNoteView[] {
  const topics = GUIDE_NOTE_TOPICS[slug];
  if (!topics) return [];
  const direction = GUIDE_NOTE_DIRECTION[slug];
  const excluded = GUIDE_NOTE_EXCLUDE[slug] ?? [];
  const notes: AirportNoteView[] = [];
  for (const airport of airportsWithContent()) {
    for (const note of getAirportContent(airport)?.guidesNotes ?? []) {
      // Coverage notes have their own topic and never match a guide topic (D-05).
      if (!topics.includes(note.topic)) continue;
      if (direction && note.appliesTo?.direction && note.appliesTo.direction !== direction) continue;
      if (excluded.includes(note.id)) continue;
      notes.push(toNoteView(note, lang));
    }
  }
  return notes;
}

/** One airport's notes on a guide: "At KLIA (2)", a closed row (spec 3.19 block 4). */
export interface AirportNoteGroup {
  airport: string;
  name: string;
  notes: AirportNoteView[];
}

/** A guide's airport notes by airport, in the order the airports have content (main airports first). */
export function airportNoteGroups(slug: string, lang: Lang): AirportNoteGroup[] {
  const notes = airportNotesForGuide(slug, lang);
  const airports = [...new Set(notes.map((note) => note.airport))];
  return airports.map((airport) => ({ airport, name: airportName(airport, lang), notes: notes.filter((note) => note.airport === airport) }));
}

/** One tile of the Travel guides index: icon, name and step count (spec 3.18). */
export interface GuideTileView {
  key: string;
  href: string;
  /** The destination's one label (site tree): "Packing and bags", "Transit at KLIA". */
  label: string;
  icon: IconKey;
  /** Steps in the guide; undefined for the Transit tile (a section, not a guide). */
  steps?: number;
}

export interface GuideIndexGroup {
  id: GuideIndexGroupId;
  title: string;
  tiles: GuideTileView[];
}

/** The site tree node of a guide (its one label). */
export function guideNode(slug: string): NodeId {
  return `guide.${slug}` as NodeId;
}

/**
 * The Travel guides index (round 15, spec 3.18): 4 groups and 12 tiles. Guides take their labels
 * from the site tree; a guide missing from the groups joins the "Extra needs" group, so a new guide
 * is never left out. The 12th tile is "Transit at KLIA", linked straight to the section.
 */
export function guideIndexGroups(t: Translator): GuideIndexGroup[] {
  const placed = new Set(GUIDE_INDEX_GROUPS.flatMap((group) => group.slugs));
  return GUIDE_INDEX_GROUPS.map((group) => {
    const slugs = group.id === 'extra' ? [...group.slugs, ...GUIDES.map((guide) => guide.slug).filter((slug) => !placed.has(slug))] : group.slugs;
    const tiles: GuideTileView[] = slugs
      .map((slug) => GUIDES.find((guide) => guide.slug === slug))
      .filter((guide): guide is Guide => Boolean(guide))
      .map((guide) => ({ key: guide.slug, href: `/guides/${guide.slug}`, label: guideLabel(guide.slug, t, guide), icon: guideIcon(guide.slug), steps: stepCount(guide) }));
    if (group.transitAt) {
      tiles.push({
        key: `transit-${group.transitAt}`,
        href: `/${group.transitAt}/transit`,
        label: t('guidePages.r15.sectionAt', { section: nodeLabel('transit', t), airport: airportName(group.transitAt, t.lang) }),
        icon: siteNode('transit').icon ?? 'route',
      });
    }
    return { id: group.id, title: t(group.titleKey), tiles };
  });
}

/** A guide's one label: the site tree's, or the content title for a guide the tree does not name yet. */
export function guideLabel(slug: string, t: Translator, guide?: Guide): string {
  const node = guideNode(slug);
  if ((siteNode(node) as SiteNodeSpec | undefined) !== undefined) return nodeLabel(node, t);
  const found = guide ?? GUIDES.find((item) => item.slug === slug);
  return found ? pick(found.title, t.lang) : slug;
}

/**
 * "For your airport: KLIA › Penang › Kota Kinabalu ›" (spec 3.19 block 5): the main airports whose
 * hub holds more than flights (their terminal facts), to each hub.
 */
export function guideAirports(lang: Lang): { slug: string; name: string; href: string }[] {
  const nav = navData();
  return MAIN_AIRPORTS.filter((slug) => (nav.offered[slug] ?? []).includes('facilities')).map((slug) => ({ slug, name: airportName(slug, lang), href: `/${slug}` }));
}
