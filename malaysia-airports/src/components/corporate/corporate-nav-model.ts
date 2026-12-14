/**
 * Round 15 (spec 3.24, 3.25, P11): the destinations of the corporate local nav's Sections panel and
 * of the company overview's grid, from the site tree's labels. Client-safe (no content imports).
 *
 * The panel lists "Company overview ›", the eight corporate pages and Contact Malaysia Airports
 * (`/help/contact#corporate-office`, D-16) as equal tiles, and "Malaysia Airports website ↗". The
 * overview's grid is the same nine tiles.
 */
import type { Translator } from '@/lib/i18n/translate';
import { nodeLabel, type NodeId } from '@/lib/nav/site-tree';
import type { IconKey } from '@/components/ui/icon';
import { CORPORATE_SECTIONS, type CorporateSectionId } from './corporate-sections';

/** The site tree's node of each corporate section (its one label). */
const SECTION_NODE: Readonly<Record<CorporateSectionId, NodeId>> = {
  about: 'corp.about',
  leadership: 'corp.leadership',
  network: 'corp.network',
  business: 'corp.business',
  sustainability: 'corp.sustainability',
  careers: 'corp.careers',
  media: 'corp.media',
  governance: 'corp.governance',
  contact: 'contact',
};

export interface CorporateTileItem {
  id: CorporateSectionId;
  /** A path without the locale; Contact carries its `#corporate-office` fragment. */
  href: string;
  label: string;
  icon: IconKey;
}

/** The nine corporate destinations as tiles, in the site tree's order, Contact last. */
export function corporateTiles(t: Translator): CorporateTileItem[] {
  return CORPORATE_SECTIONS.map((section) => ({ id: section.id, href: section.href, label: nodeLabel(SECTION_NODE[section.id], t), icon: section.icon }));
}

/** What the corporate local nav needs, translated on the server and handed to the client. */
export interface CorporateNavModel {
  /** "Malaysia Airports" (the place, P11): the local nav's name, linking to the overview. */
  name: string;
  /** "Corporate sections": the nav landmark's and the panel's accessible name. */
  label: string;
  /** "Sections". */
  sections: string;
  overview: { href: string; label: string };
  tiles: CorporateTileItem[];
  /** "Malaysia Airports website ↗" (the official site), when its address is known. */
  official?: { href: string; label: string; newTab: string };
}

export function corporateNavModel(t: Translator, officialUrl?: string): CorporateNavModel {
  return {
    name: t('siteNav.localNav.corporateName'),
    label: t('siteNav.localNav.corporateLabel'),
    sections: t('siteNav.localNav.sections'),
    overview: { href: '/corporate', label: nodeLabel('corporate', t) },
    tiles: corporateTiles(t),
    official: officialUrl ? { href: officialUrl, label: nodeLabel('official-site', t), newTab: t('common.labels.newTab') } : undefined,
  };
}
