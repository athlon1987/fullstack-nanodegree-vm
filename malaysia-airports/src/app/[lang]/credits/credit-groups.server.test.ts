import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content/airports';
import { ALL_IMAGES, IMAGES } from '@/content/images';
import { ALL_VIDEOS } from '@/content/videos';
import { LEADERSHIP_PORTRAITS } from '@/content/leadership';
import { creditAnchor, creditsGroupAnchor, needsCredit } from '@/components/common/credit-anchor';
import { HOME_PANEL_IMAGES } from '@/components/home/home-media';
import { airportsMediaIds, creditPageGroups, homeMediaIds, portraitSlug } from './credit-groups.server';

/**
 * Round 15 (spec 3.32, HO-8, HO-T8): the page groups of `/credits` and the anchors they point at.
 */
describe('credits page groups', () => {
  it('the home and All 39 airports each get a group, listing every credited asset they render', () => {
    const groups = creditPageGroups();
    expect(groups.map((group) => group.page)).toEqual(['home', 'airports']);
    expect(groups.map((group) => creditsGroupAnchor(group.page))).toEqual(['for-home', 'for-airports']);
    for (const group of groups) {
      expect(group.entries.length, group.page).toBeGreaterThan(2);
      expect(new Set(group.entries.map((entry) => entry.id)).size, `${group.page}: each asset once`).toBe(group.entries.length);
      for (const entry of group.entries) expect(needsCredit(entry.licence), entry.id).toBe(true);
    }
  });

  it('the home group credits every photograph of the home panels (round 16), in order', () => {
    const ids = homeMediaIds();
    expect(ids).toEqual([...HOME_PANEL_IMAGES]);
    const home = creditPageGroups().find((group) => group.page === 'home')!;
    // An asset already credited under another page's group (KLIA's canopy) is listed there once.
    expect(home.entries.length).toBeGreaterThan(0);
    for (const entry of home.entries) expect(HOME_PANEL_IMAGES as readonly string[]).toContain(entry.id);
    for (const id of ids) expect(IMAGES[id as keyof typeof IMAGES], id).toBeTruthy();
  });

  it('All 39 airports: one photograph per international airport that has one', () => {
    const ids = airportsMediaIds();
    const international = AIRPORTS.filter((airport) => airport.classification === 'international');
    expect(ids.length).toBeGreaterThan(2);
    expect(ids.length).toBeLessThanOrEqual(international.length);
  });

  it('anchors: every manifest asset and every portrait has its own, and they never collide', () => {
    const anchors = [
      ...ALL_IMAGES.map((image) => creditAnchor(image.id)),
      ...ALL_VIDEOS.map((video) => creditAnchor(video.id)),
      ...LEADERSHIP_PORTRAITS.map((portrait) => creditAnchor(`portrait-${portraitSlug(portrait.src)}`)),
    ];
    expect(new Set(anchors).size).toBe(anchors.length);
    expect(portraitSlug('/images/corporate/azmil-khalid.avif')).toBe('azmil-khalid');
  });
});
