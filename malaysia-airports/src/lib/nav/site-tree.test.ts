import { describe, expect, it } from 'vitest';
import { getT } from '@/lib/i18n';
import { AIRPORTS } from '@/content';
import { sameSectionPath, SECTION_HUBS } from '@/components/shell/sections';
import { navData } from './site-tree.server';
import {
  FOOTER_COLUMNS,
  HOME_GRID,
  MAIN_AIRPORTS,
  NODE_IDS,
  PHONE_MENU,
  SECTION_DISPLAY_ORDER,
  SECTION_NODE,
  SITE_MENUS,
  airportNav,
  footerModel,
  homeGridModel,
  menuForPath,
  menuModel,
  networkSectionHref,
  nodeLabel,
  phoneMenuModel,
  sectionRank,
  siteMenuModels,
  siteNode,
  stripSoftHyphens,
  type MenuModel,
  type NavLink,
  type NodeId,
  type SectionId,
} from './site-tree';

const nav = navData();
const en = getT('en');
const ms = getT('ms');

/** Positions of the sections a list of links names, in its order. */
const sectionOrder = (links: readonly { section?: SectionId }[]) => links.flatMap((link) => (link.section ? [link.section] : []));
const isDisplayOrdered = (ids: readonly SectionId[]) => ids.every((id, index) => index === 0 || sectionRank(ids[index - 1]) < sectionRank(id));
const allLinks = (menus: readonly MenuModel[]): NavLink[] => menus.flatMap((menu) => menu.columns.flatMap((column) => column.items));

describe('one display order (P11, spec 2.5, NV-T10)', () => {
  it('is Flights · Terminal map, Facilities, Shops and food, Lounges, Transit · Transport, Parking', () => {
    expect(SECTION_DISPLAY_ORDER).toEqual(['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking']);
    expect(SECTION_DISPLAY_ORDER.map((id) => nodeLabel(SECTION_NODE[id], en))).toEqual(['Flights', 'Terminal map', 'Facilities', 'Shops and food', 'Lounges', 'Transit', 'Transport', 'Parking']);
  });

  it('is the order of every surface that lists sections: home grid, hub grid, Sections, menus, phone Menu, footer', () => {
    const ctxs = [{ t: en, nav }, { t: en, nav, selection: { airport: 'kul' } }, { t: ms, nav, selection: { airport: 'pen' } }];
    for (const ctx of ctxs) {
      const home = sectionOrder(homeGridModel(ctx));
      expect(home, 'home grid (Transit left out, D-12)').toEqual(SECTION_DISPLAY_ORDER.filter((id) => id !== 'transit'));
      expect(isDisplayOrdered(sectionOrder(allLinks(siteMenuModels(ctx)))), 'menus').toBe(true);
      expect(sectionOrder(menuModel('at-airport', ctx).columns.flatMap((column) => column.items))).toEqual(SECTION_DISPLAY_ORDER.filter((id) => id !== 'flights'));
      for (const group of phoneMenuModel(ctx)) expect(isDisplayOrdered(sectionOrder(group.rows)), `phone ${group.id}`).toBe(true);
      expect(sectionOrder(footerModel(ctx).flatMap((column) => column.items))).toEqual(SECTION_DISPLAY_ORDER.filter((id) => id !== 'flights'));
    }
    for (const airport of AIRPORTS) {
      const ids = airportNav(airport.slug, nav).sections.map((link) => link.id);
      expect(isDisplayOrdered(ids), airport.slug).toBe(true);
    }
  });
});

describe('choosing an airport navigates (spec 2.3, D-7, NV-T6)', () => {
  it('from /en/kul/transport, Penang goes to /en/pen/transport', () => {
    expect(sameSectionPath('/kul/transport', { airport: 'pen' }, nav.offered, nav.meeting)).toBe('/pen/transport');
  });

  it('from /en/kul/shop-dine, Penang goes to /en/pen (Penang offers no shops)', () => {
    expect(sameSectionPath('/kul/shop-dine', { airport: 'pen' }, nav.offered, nav.meeting)).toBe('/pen');
    expect(sameSectionPath('/kul/shop-dine/kapten-batik', { airport: 'pen' }, nav.offered, nav.meeting)).toBe('/pen');
  });

  it('from /en/help, any airport goes to its hub', () => {
    expect(sameSectionPath('/help', { airport: 'pen' }, nav.offered, nav.meeting)).toBe('/pen');
    expect(sameSectionPath('/', { airport: 'kul' }, nav.offered, nav.meeting)).toBe('/kul');
    expect(sameSectionPath('/corporate/about', { airport: 'bki' }, nav.offered, nav.meeting)).toBe('/bki');
  });

  it('from a national picker, goes to that section at the airport, or its hub where it is not offered', () => {
    expect(sameSectionPath('/parking', { airport: 'kul' }, nav.offered, nav.meeting)).toBe('/kul/parking');
    expect(sameSectionPath('/transit', { airport: 'kch' }, nav.offered, nav.meeting)).toBe('/kch/transit');
    expect(sameSectionPath('/transit', { airport: 'pen' }, nav.offered, nav.meeting)).toBe('/pen');
    expect(sameSectionPath('/flights', { airport: 'lgk' }, nav.offered, nav.meeting)).toBe('/lgk/flights');
  });

  it('keeps the terminal when one is chosen (KLIA defaults to All), carries flights and meeting pages', () => {
    expect(sameSectionPath('/pen/map', { airport: 'kul', terminal: 'T1' }, nav.offered, nav.meeting)).toBe('/kul/map?t=T1');
    expect(sameSectionPath('/pen/map', { airport: 'kul' }, nav.offered, nav.meeting)).toBe('/kul/map');
    expect(sameSectionPath('/kul/flights/mh1-20261214-d', { airport: 'pen' }, nav.offered, nav.meeting)).toBe('/pen/flights');
    expect(sameSectionPath('/kul/meeting', { airport: 'bki' }, nav.offered, nav.meeting)).toBe('/bki/meeting');
    expect(sameSectionPath('/kul/meeting', { airport: 'kch' }, nav.offered, nav.meeting)).toBe('/kch');
  });

  it('never leads to a section the new airport does not offer', () => {
    const pages = ['/kul', ...SECTION_DISPLAY_ORDER.map((id) => `/kul/${id}`), ...Object.values(SECTION_HUBS), '/help', '/kul/meeting'];
    for (const airport of AIRPORTS) {
      for (const page of pages) {
        const target = sameSectionPath(page, { airport: airport.slug }, nav.offered, nav.meeting) as string;
        const [slug, segment] = target.split('?')[0].split('/').filter(Boolean);
        expect(slug, `${page} -> ${airport.slug}`).toBe(airport.slug);
        if (segment === 'meeting') expect(nav.meeting).toContain(slug);
        else if (segment) expect(nav.offered[slug], `${page} -> ${target}`).toContain(segment);
      }
    }
  });
});

describe('network rule (spec 2.2, P7, NV-T2, NV-T3)', () => {
  it('sends section links to the national pickers with no airport, and Shops and food straight to KLIA', () => {
    expect(networkSectionHref('map', nav)).toBe('/map');
    expect(networkSectionHref('transit', nav)).toBe('/transit');
    expect(networkSectionHref('flights', nav)).toBe('/flights');
    expect(networkSectionHref('shop-dine', nav)).toBe('/kul/shop-dine');
    const links = allLinks(siteMenuModels({ t: en, nav }));
    const byNode = (id: NodeId) => links.find((link) => link.node === id)?.href;
    expect(byNode('map')).toBe('/map');
    expect(byNode('shop-dine')).toBe('/kul/shop-dine');
    expect(byNode('transit')).toBe('/transit');
  });

  it('points every section item into KLIA when KLIA is chosen', () => {
    const items = menuModel('at-airport', { t: en, nav, selection: { airport: 'kul' } }).columns.flatMap((column) => column.items).filter((link) => link.section);
    expect(items).toHaveLength(7);
    for (const link of items) expect(link.href, link.section).toBe(`/kul/${link.section}`);
  });

  it('keeps every item with Penang chosen: offered ones into Penang, the rest network links; the panels keep their shape', () => {
    const none = menuModel('at-airport', { t: en, nav });
    const pen = menuModel('at-airport', { t: en, nav, selection: { airport: 'pen' } });
    expect(pen.columns.map((column) => column.items.length)).toEqual(none.columns.map((column) => column.items.length));
    const href = (id: SectionId) => pen.columns.flatMap((column) => column.items).find((link) => link.section === id)?.href;
    expect(href('map')).toBe('/pen/map');
    expect(href('shop-dine')).toBe('/kul/shop-dine');
    expect(href('transit')).toBe('/transit');
    // "In the terminal" keeps its title (Penang does not offer every item); "Getting here" becomes "At Penang".
    expect(pen.columns.map((column) => column.title)).toEqual(['Choose an airport', 'In the terminal', 'At Penang']);
    expect(menuModel('at-airport', { t: en, nav, selection: { airport: 'kul' } }).columns.map((column) => column.title)).toEqual(['Choose an airport', 'At KLIA', 'At KLIA']);
  });

  it('never links a not-offered section page from a menu, the phone Menu, the footer or the home grid, in any airport context', () => {
    for (const airport of [undefined, ...AIRPORTS.map((item) => item.slug)]) {
      const ctx = { t: en, nav, selection: airport ? { airport } : null };
      const links = [...allLinks(siteMenuModels(ctx)), ...phoneMenuModel(ctx).flatMap((group) => group.rows), ...footerModel(ctx).flatMap((column) => column.items), ...homeGridModel(ctx)];
      for (const link of links) {
        const [slug, segment] = link.href.split('?')[0].split('/').filter(Boolean);
        if (!slug || !AIRPORTS.some((item) => item.slug === slug) || !segment) continue;
        if (segment === 'meeting') expect(nav.meeting, link.href).toContain(slug);
        else expect(nav.offered[slug], `${airport ?? 'none'}: ${link.href}`).toContain(segment);
      }
    }
  });
});

describe('menus (spec 2.2, BU-4, NV-T4)', () => {
  it('has 4 menus of at most 3 columns and 9 items a column, in every context', () => {
    expect(SITE_MENUS.map((menu) => nodeLabelOfMenu(menu.labelKey))).toEqual(['Flights', 'At the airport', 'Travel guides', 'Help']);
    for (const selection of [null, { airport: 'kul' }, { airport: 'iph' }]) {
      for (const menu of siteMenuModels({ t: ms, nav, selection })) {
        expect(menu.columns.length).toBeLessThanOrEqual(3);
        for (const column of menu.columns) expect(column.items.length, `${menu.id}/${column.id}`).toBeLessThanOrEqual(9);
        expect(menu.columns[0].large).toBe(true);
      }
    }
  });

  it('names every guide, every help topic and every corporate page, each in one home menu, with no cross-references', () => {
    const seen = new Map<string, string>();
    for (const menu of SITE_MENUS) {
      for (const column of menu.columns) {
        for (const item of column.items) {
          if (typeof item !== 'string') continue;
          expect(seen.get(item), `${item} in ${menu.id} and ${seen.get(item)}`).toBeUndefined();
          seen.set(item, menu.id);
        }
      }
    }
    const named = [...seen.keys()];
    expect(named.filter((id) => id.startsWith('guide.'))).toHaveLength(11);
    expect(named.filter((id) => id.startsWith('topic.'))).toHaveLength(7);
    expect(named.filter((id) => id === 'corporate' || id.startsWith('corp.'))).toHaveLength(9);
    // About this prototype is not "from Malaysia Airports" (spec 2.2).
    expect(seen.has('about-prototype')).toBe(false);
  });

  it('lists the Meeting row with its three airports when none is chosen, one link when one with a page is chosen', () => {
    const none = menuModel('flights', { t: en, nav }).columns[0].items.find((link) => link.node === 'meeting');
    expect(none?.label).toBe('Meeting someone at:');
    expect(none?.links?.map((link) => [link.label, link.href])).toEqual([
      ['KLIA', '/kul/meeting'],
      ['Penang', '/pen/meeting'],
      ['Kota Kinabalu', '/bki/meeting'],
    ]);
    const kul = menuModel('flights', { t: en, nav, selection: { airport: 'kul' } }).columns[0].items.find((link) => link.node === 'meeting');
    expect([kul?.label, kul?.href, kul?.links]).toEqual(['Meeting someone at KLIA', '/kul/meeting', undefined]);
    const kch = menuModel('flights', { t: en, nav, selection: { airport: 'kch' } }).columns[0].items.find((link) => link.node === 'meeting');
    expect(kch?.links).toHaveLength(3);
  });

  it('marks the chosen airport ("Your airport") and starts At the airport with its overview', () => {
    const flights = menuModel('flights', { t: en, nav, selection: { airport: 'pen' } });
    expect(flights.columns[1].items.map((link) => link.label)).toEqual(['KLIA', 'Penang', 'Kota Kinabalu', 'Kuching', 'Langkawi', 'Subang']);
    expect(flights.columns[1].items.filter((link) => link.yourAirport).map((link) => link.href)).toEqual(['/pen/flights']);
    const airports = menuModel('at-airport', { t: en, nav, selection: { airport: 'pen' } }).columns[0].items;
    expect(airports.map((link) => link.label)).toEqual(['Penang · Overview', 'KLIA', 'Kota Kinabalu', 'Kuching', 'Langkawi', 'Subang', 'All 39 airports']);
    expect(airports[0].yourAirport).toBe(true);
    expect(menuModel('at-airport', { t: en, nav }).columns[0].items.map((link) => link.href)).toEqual(['/kul', '/pen', '/bki', '/kch', '/lgk', '/szb', '/airports']);
  });

  it('uses the accepted mockup title "Get help" and links Display settings to /accessibility#settings', () => {
    const help = menuModel('help', { t: en, nav, officialSiteUrl: 'https://example.test' });
    expect(help.columns.map((column) => column.title)).toEqual(['Get help', 'Help topics', 'More from Malaysia Airports']);
    expect(help.columns[0].items.map((link) => [link.label, link.href])).toEqual([
      ['Help centre', '/help'],
      ['Travel notices', '/notices'],
      ['Contact Malaysia Airports', '/help/contact'],
      ['Assistance and accessibility', '/accessibility'],
      ['Ask the concierge', '/concierge'],
      ['Display settings', '/accessibility#settings'],
    ]);
    expect(help.columns[2].items[0]).toMatchObject({ label: 'Company overview', href: '/corporate' });
  });
});

describe('phone Menu (spec 2.6, NV-T5, BU-4)', () => {
  it('has the four groups with a preview line, then More from Malaysia Airports and About this site', () => {
    const groups = phoneMenuModel({ t: en, nav, officialSiteUrl: 'https://example.test' });
    expect(groups.map((group) => group.label)).toEqual(['Flights', 'At the airport', 'Travel guides', 'Help', 'More from Malaysia Airports', 'About this site']);
    expect(groups.slice(0, 4).every((group) => Boolean(group.preview))).toBe(true);
    expect(groups.find((group) => group.id === 'guides')?.titleHref).toBe('/guides');
    expect(groups.find((group) => group.id === 'help')?.titleHref).toBe('/help');
  });

  it('keeps every level 2 at 12 rows or fewer (a row with three airports counts as two)', () => {
    for (const selection of [null, { airport: 'kul' }, { airport: 'iph' }]) {
      for (const group of phoneMenuModel({ t: ms, nav, selection, officialSiteUrl: 'https://example.test' })) {
        const rows = group.rows.reduce((sum, link) => sum + (link.links && link.links.length > 1 ? 2 : 1), 0);
        expect(rows, `${group.id} ${selection?.airport ?? 'none'}`).toBeLessThanOrEqual(12);
      }
    }
    const atAirport = (selection: { airport: string } | null) => phoneMenuModel({ t: en, nav, selection }).find((group) => group.id === 'at-airport')?.rows.map((link) => link.label);
    expect(atAirport(null)).toEqual(['Terminal map', 'Facilities', 'Shops and food', 'Lounges', 'Transit', 'Transport', 'Parking', 'All 39 airports']);
    expect(atAirport({ airport: 'kul' })?.[0]).toBe('KLIA · Overview');
  });

  it('reaches every footer link (Search through the bar)', () => {
    const ctx = { t: en, nav, officialSiteUrl: 'https://example.test' };
    const phone = new Set(phoneMenuModel(ctx).flatMap((group) => [group.titleHref, ...group.rows.flatMap((link) => [link.href, ...(link.links ?? []).map((item) => item.href)])]));
    for (const link of footerModel(ctx).flatMap((column) => column.items)) {
      if (link.node === 'search' || link.node === 'help' || link.node === 'guides') continue;
      for (const href of [link.href, ...(link.links ?? []).map((item) => item.href)]) expect(phone.has(href), href).toBe(true);
    }
    expect(phone.has('/help') && phone.has('/guides')).toBe(true);
  });
});

describe('footer directory (spec 2.7, NV-T7)', () => {
  it('has six columns that name every page type and include /offline, and no Design system link', () => {
    const footer = footerModel({ t: en, nav, officialSiteUrl: 'https://example.test' });
    expect(footer.map((column) => column.title)).toEqual(['Flights', 'At the airport', 'Travel guides', 'Help', 'Malaysia Airports', 'About this site']);
    const hrefs = footer.flatMap((column) => column.items.map((link) => link.href));
    expect(hrefs).toContain('/offline');
    expect(hrefs).toContain('/accessibility/statement');
    expect(hrefs).toContain('/transit');
    expect(hrefs).not.toContain('/design-system');
    expect(footer[0].items.map((link) => link.label)).toEqual(['Find a flight', 'Meeting someone at:', 'My journey']);
    expect(footer[3].items.at(-1)?.label).toBe('Search');
  });

  it('follows the network rule with Penang chosen (Shops and food -> KLIA, Transit -> /transit)', () => {
    const items = footerModel({ t: en, nav, selection: { airport: 'pen' } }).flatMap((column) => column.items);
    expect(items.find((link) => link.node === 'shop-dine')?.href).toBe('/kul/shop-dine');
    expect(items.find((link) => link.node === 'transit')?.href).toBe('/transit');
    expect(items.find((link) => link.node === 'parking')?.href).toBe('/pen/parking');
  });

  it('leaves the external link out when the official URL is unknown', () => {
    expect(footerModel({ t: en, nav }).flatMap((column) => column.items).some((link) => link.external)).toBe(false);
    expect(footerModel({ t: en, nav, officialSiteUrl: 'https://example.test' }).flatMap((column) => column.items).filter((link) => link.external)).toHaveLength(1);
  });
});

describe('home grid (spec 3.2, D-12, PG-T1)', () => {
  it('has the 9 tiles, never changing size with the airport', () => {
    expect(HOME_GRID).toHaveLength(9);
    const none = homeGridModel({ t: en, nav });
    expect(none.map((tile) => tile.name)).toEqual(['Flights', 'Terminal map', 'Facilities', 'Shops and food', 'Lounges', 'Transport', 'Parking', 'Travel guides', 'Help']);
    expect(none.map((tile) => tile.href)).toEqual(['/flights', '/map', '/facilities', '/kul/shop-dine', '/lounges', '/transport', '/parking', '/guides', '/help']);
    const kul = homeGridModel({ t: en, nav, selection: { airport: 'kul' } });
    expect(kul.map((tile) => tile.href)).toEqual(['/kul/flights', '/kul/map', '/kul/facilities', '/kul/shop-dine', '/kul/lounges', '/kul/transport', '/kul/parking', '/guides', '/help']);
    expect(homeGridModel({ t: en, nav, selection: { airport: 'kch' } }).map((tile) => tile.href)).toEqual(['/kch/flights', '/map', '/facilities', '/kul/shop-dine', '/lounges', '/transport', '/parking', '/guides', '/help']);
  });

  it('carries soft hyphens in the long Malay tile words only, and the same words as the labels', () => {
    const tiles = homeGridModel({ t: ms, nav });
    // I2: "Ruang menunggu" and "Panduan perjalanan" hyphenate too (a 360 px tile at 125 % text split them).
    expect(tiles.filter((tile) => tile.label.includes('\u00AD')).map((tile) => tile.label)).toEqual(['Pener\u00ADbangan', 'Kemu\u00ADdahan', 'Ruang menung\u00ADgu', 'Peng\u00ADangkutan', 'Panduan perja\u00ADlanan']);
    for (const tile of [...tiles, ...homeGridModel({ t: en, nav })]) expect(stripSoftHyphens(tile.label)).toBe(tile.name);
    expect(homeGridModel({ t: en, nav }).some((tile) => tile.label.includes('\u00AD'))).toBe(false);
  });
});

describe('airportNav: the hub grid and the Sections panel (spec 2.4, LN-T2, PG-T2)', () => {
  it('lists the offered sections in display order and the Meeting row where the page exists', () => {
    const kul = airportNav('kul', nav);
    expect(kul.sections.map((link) => link.id)).toEqual(['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking']);
    expect(kul.meeting?.href).toBe('/kul/meeting');
    expect(kul.overview.href).toBe('/kul');
    expect(kul.missing).toEqual([]);
    expect(airportNav('pen', nav).missing).toEqual(['shop-dine', 'transit']);
    expect(airportNav('bki', nav).missing).toEqual(['map', 'shop-dine']);
    expect(airportNav('KCH', nav).sections.map((link) => link.href)).toEqual(['/kch/flights', '/kch/transit']);
    expect(airportNav('kch', nav).meeting).toBeNull();
    expect(airportNav('pkg', nav).sections).toEqual([]);
    expect(airportNav('kul', nav, { terminal: 'T2' }).sections[1].href).toBe('/kul/map?t=T2');
  });

  it('stays within 12 Sections choices (overview + sections + meeting + change airport), KLIA 11', () => {
    for (const airport of AIRPORTS) {
      const list = airportNav(airport.slug, nav);
      const choices = 1 + list.sections.length + (list.meeting ? 1 : 0) + 1;
      expect(choices, airport.slug).toBeLessThanOrEqual(12);
    }
    const kul = airportNav('kul', nav);
    expect(1 + kul.sections.length + 1 + 1).toBe(11);
  });

  it('uses the same tile words as every other surface', () => {
    for (const link of airportNav('kul', nav).sections) {
      expect(link.labelKey).toBe(siteNode(SECTION_NODE[link.id]).labelKey);
      expect(stripSoftHyphens(ms(link.tileLabelKey))).toBe(ms(link.labelKey));
    }
  });
});

describe('labels (P11, LG-T4)', () => {
  it('gives every node a label in both languages, and the D-18 renames', () => {
    for (const id of NODE_IDS) {
      for (const t of [en, ms]) {
        const label = nodeLabel(id, t);
        expect(label.trim().length, `${t.lang} ${id}`).toBeGreaterThan(0);
        expect(label, `${t.lang} ${id}`).not.toMatch(/^siteNav\./);
      }
    }
    expect(nodeLabel('guides', en)).toBe('Travel guides');
    expect(nodeLabel('guides', ms)).toBe('Panduan perjalanan');
    expect(nodeLabel('topic.baggage', en)).toBe('Delayed or damaged bags');
    expect(nodeLabel('topic.baggage', ms)).toBe('Bagasi lewat atau rosak');
    expect(nodeLabel('guide.baggage', en)).toBe('Packing and bags');
    expect(nodeLabel('guide.baggage', ms)).toBe('Mengemas dan bagasi');
    expect(nodeLabel('corporate', en)).toBe('Company overview');
    expect(nodeLabel('corporate', ms)).toBe('Gambaran syarikat');
    expect(nodeLabel('display-settings', en)).toBe('Display settings');
    expect(nodeLabel('airports', en)).toBe('All 39 airports');
  });

  it('has one label per destination and one destination per label, except the P11 forms and place names', () => {
    for (const t of [en, ms]) {
      const byLabel = new Map<string, NodeId>();
      for (const id of NODE_IDS) {
        // The Flights picker is the national form of the Flights section (P11: "Find a flight").
        if (id === 'find-flight') continue;
        const label = nodeLabel(id, t);
        expect(byLabel.get(label), `${t.lang} "${label}": ${id} and ${byLabel.get(label)}`).toBeUndefined();
        byLabel.set(label, id);
      }
    }
    // "Plan your journey" is gone from the tree (LG-T4).
    for (const id of NODE_IDS) expect([nodeLabel(id, en), nodeLabel(id, en, 'menu')]).not.toContain('Plan your journey');
  });

  it('names the main airports in the chooser order (D-9: KLIA is one)', () => {
    expect(MAIN_AIRPORTS).toEqual(['kul', 'pen', 'bki', 'kch', 'lgk', 'szb']);
  });
});

describe('where a page sits', () => {
  it('maps paths to their menu', () => {
    expect(menuForPath('/kul/flights')).toBe('flights');
    expect(menuForPath('/kul/meeting')).toBe('flights');
    expect(menuForPath('/kul/transit')).toBe('at-airport');
    expect(menuForPath('/transit')).toBe('at-airport');
    expect(menuForPath('/guides/departing')).toBe('guides');
    expect(menuForPath('/corporate/news/x')).toBe('help');
    expect(menuForPath('/accessibility/statement')).toBeNull();
    expect(menuForPath('/')).toBeNull();
  });

  it('lists every footer and phone Menu node exactly once per surface', () => {
    for (const column of FOOTER_COLUMNS) expect(new Set(column.items).size).toBe(column.items.length);
    const footer = FOOTER_COLUMNS.flatMap((column) => column.items);
    expect(new Set(footer).size).toBe(footer.length);
    const phone = PHONE_MENU.flatMap((group) => group.rows.filter((row): row is NodeId => typeof row === 'string'));
    expect(new Set(phone).size).toBe(phone.length);
  });
});

function nodeLabelOfMenu(key: Parameters<typeof en>[0]): string {
  return en(key);
}
