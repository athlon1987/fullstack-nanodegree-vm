// @vitest-environment jsdom
/**
 * Round 15 (S0.3, spec 7.3): the shared parts streams A, B and C use and do not edit: TileGrid and
 * Tile, AnswerList and AnswerRow, SourcesDisclosure, PageCredits and creditAnchor, PageType's test
 * attributes. Server HTML, rendered with the real dictionaries and content.
 */
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { resolveSources, type Lang } from '@/content';
import { IMAGES } from '@/content/images';
import { VIDEOS } from '@/content/videos';
import { getDictionary, getT } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { EMPTY_NAV_DATA, homeGridModel } from '@/lib/nav/site-tree';
import { AnswerList, AnswerRow } from './answer-row';
import { creditAnchor, creditsGroupAnchor, needsCredit } from './credit-anchor';
import { PageCredits, pageCreditEntries } from './page-credits';
import { SourcesDisclosure, countSources } from './sources-disclosure';
import { R15_ATTRIBUTES, R15_SELECTORS } from './test-attributes';
import { Tile, TileGrid, tileColumnsMedium, tileColumnsRow } from './tile-grid';
import { ProvenanceTagView } from './provenance-tag-view';
import { untilFound } from './until-found';

const render = (lang: Lang, node: ReactNode) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    <I18nProvider lang={lang} dictionary={getDictionary(lang)}>
      {node}
    </I18nProvider>,
  );
  return host;
};

describe('TileGrid and Tile', () => {
  it('renders the home grid as 9 equal tiles: one link each, icon (hidden) over name, locale added', () => {
    const tiles = homeGridModel({ t: getT('en'), nav: EMPTY_NAV_DATA });
    const host = render(
      'en',
      <TileGrid label="Explore" block="explore">
        {tiles.map((tile) => (
          <Tile key={tile.key} href={tile.href} icon={tile.icon} label={tile.label} name={tile.name} />
        ))}
      </TileGrid>,
    );
    const list = host.querySelector('ul.tile-grid')!;
    expect(list.getAttribute('aria-label')).toBe('Explore');
    expect(list.getAttribute('data-desktop')).toBe('row');
    expect(list.getAttribute('data-lines')).toBe('2');
    expect(host.querySelector('[data-block="explore"]')).not.toBeNull();
    // From 40rem half the tiles per row (9 -> 5); from 64rem one row of 9.
    expect(list.getAttribute('style')).toContain('--tile-cols-md:5');
    expect(list.getAttribute('style')).toContain('--tile-count:9');
    const links = [...list.querySelectorAll(':scope > li > a.tile')];
    expect(links).toHaveLength(9);
    for (const [index, link] of links.entries()) {
      expect(link.getAttribute('href')).toBe(`/en${tiles[index].href === '/' ? '' : tiles[index].href}`);
      expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      expect(link.querySelector('.tile-name')?.textContent).toBe(tiles[index].label);
      expect(link.hasAttribute('aria-current')).toBe(false);
    }
  });

  it('Malay tile words keep their soft hyphens visibly; the name is the visible label (no aria-label: axe label-content-name-mismatch)', () => {
    const tiles = homeGridModel({ t: getT('ms'), nav: EMPTY_NAV_DATA });
    const flights = tiles.find((tile) => tile.section === 'flights')!;
    expect(flights.label).toContain('­');
    for (const name of [undefined, flights.name]) {
      const link = render('ms', <TileGrid>{<Tile href={flights.href} icon={flights.icon} label={flights.label} name={name} />}</TileGrid>).querySelector('a')!;
      expect(link.textContent).toBe(flights.label);
      expect(link.hasAttribute('aria-label')).toBe(false);
    }
    // A name in other words is kept as the aria-label.
    const named = render('en', <TileGrid>{<Tile href="/kul" icon="building-2" label="KLIA" name="KLIA overview" />}</TileGrid>).querySelector('a')!;
    expect(named.getAttribute('aria-label')).toBe('KLIA overview');
    // A label without soft hyphens needs no aria-label.
    const plain = render('en', <TileGrid>{<Tile href="/help" icon="circle-help" label="Help" />}</TileGrid>).querySelector('a')!;
    expect(plain.hasAttribute('aria-label')).toBe(false);
  });

  it('marks the current page, and takes the three-line, three-column form for Help', () => {
    const host = render(
      'en',
      <TileGrid desktop={3} lines={3} labelledBy="topics">
        <Tile href="/help/flights" icon="clock-alert" label="Flights and disruption" current />
        <Tile href="/help/baggage" icon="luggage" label="Delayed or damaged bags" />
      </TileGrid>,
    );
    const list = host.querySelector('ul')!;
    expect(list.getAttribute('data-desktop')).toBe('3');
    expect(list.getAttribute('data-lines')).toBe('3');
    expect(list.getAttribute('aria-labelledby')).toBe('topics');
    expect(list.hasAttribute('style')).toBe(false);
    expect(host.querySelector('a[aria-current="page"]')?.textContent).toBe('Flights and disruption');
  });

  it('columns: one desktop row of every tile but never fewer than 6 cells; half per row from 40rem above 6 tiles', () => {
    expect([2, 6, 8, 9].map(tileColumnsRow)).toEqual([6, 6, 8, 9]);
    expect([2, 6, 7, 8, 9].map(tileColumnsMedium)).toEqual([3, 3, 4, 4, 5]);
  });
});

describe('AnswerList and AnswerRow', () => {
  it('a Good to know row: the fact is the link, its one tag under it, a chevron spanning both lines', () => {
    const host = render(
      'en',
      <AnswerList layout="columns" labelledBy="gtk" block="good-to-know">
        <AnswerRow id="klia-ekspres" href="/kul/transport" fact="KL Sentral in 28 min by KLIA Ekspres: RM 55, RM 65 from 1 Jan 2027" tag={{ provenance: 'official', label: 'Official' }} />
        <AnswerRow fact="A fact with no page of its own" />
      </AnswerList>,
    );
    const list = host.querySelector('ul.answer-list')!;
    expect(list.getAttribute('data-layout')).toBe('columns');
    expect(list.getAttribute('data-block')).toBe('good-to-know');
    const [first, second] = [...list.querySelectorAll(':scope > li')];
    expect(first.id).toBe('klia-ekspres');
    const link = first.querySelector('a.answer-row')!;
    expect(link.getAttribute('href')).toBe('/en/kul/transport');
    expect(link.querySelector('.answer-row-fact')?.textContent).toContain('RM 65 from 1 Jan 2027');
    expect(link.querySelectorAll('[data-tag]')).toHaveLength(1);
    expect(link.querySelector('[data-provenance="official"]')?.textContent).toBe('Official');
    expect(link.querySelector('.answer-row-chevron')?.getAttribute('style')).toContain('grid-row:1 / span 2');
    // Without a page, a plain row: no link, no chevron.
    expect(second.querySelector('a')).toBeNull();
    expect(second.querySelector('.answer-row-chevron')).toBeNull();
  });

  it('a meeting row carries its question above the fact', () => {
    const host = render('en', <AnswerList>{<AnswerRow href="/kul/transport" lead="Getting there" fact="KLIA Ekspres from KL Sentral, 28 min" tag={{ provenance: 'official', label: 'Official' }} />}</AnswerList>);
    const row = host.querySelector('.answer-row')!;
    const parts = [...row.children].map((child) => (child.hasAttribute('data-tag') ? 'tag' : (child.getAttribute('class') ?? '').match(/answer-row-[a-z]+/)?.[0]));
    expect(parts).toEqual(['answer-row-lead', 'answer-row-fact', 'tag', 'answer-row-chevron']);
    expect(row.querySelector('.answer-row-lead')?.textContent).toBe('Getting there');
    expect(row.querySelector('.answer-row-chevron')?.getAttribute('style')).toContain('span 3');
  });
});

describe('SourcesDisclosure (HO-4, HO-5)', () => {
  const sources = resolveSources(['mahb-airports-site', 'prototype-method']);

  it('is one closed disclosure, "Sources and dates (n)", the labels link first and the airport gaps link second', () => {
    const t = getT('en');
    const host = render('en', <SourcesDisclosure t={t} id="sources" airport={{ name: 'KLIA', gapsHref: gapsHref('kul') }} groups={[{ heading: 'Getting to the city', sources, supports: { 'mahb-airports-site': ['KLIA Ekspres fares'] } }]} />);
    const details = host.querySelector('details[data-sources]')!;
    expect(details.hasAttribute('open')).toBe(false);
    expect(details.querySelector('summary')?.textContent).toBe(`Sources and dates (${sources.length})`);
    const hrefs = [...details.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(hrefs[0]).toBe('/en/about-this-prototype#labels');
    expect(hrefs[1]).toBe('/en/about-this-prototype#gaps-kul');
    expect(details.textContent).toContain('What we have not checked at KLIA');
    // Each source names what it supports, and links to itself.
    const items = [...details.querySelectorAll('ol > li')];
    expect(items).toHaveLength(sources.length);
    expect(items[0].textContent).toMatch(/^KLIA Ekspres fares\u00a0· /);
    expect(details.querySelector('ol')?.getAttribute('aria-labelledby')).toBe('sources-group-0');
  });

  it('numbers through the groups, lists a source once, and falls back to #gaps for an airport without a list', () => {
    const [a, b] = sources;
    const groups = [
      { heading: 'One', sources: [a] },
      { heading: 'Two', sources: [a, b] },
    ];
    expect(countSources(groups)).toBe(2);
    const host = render('ms', <SourcesDisclosure t={getT('ms')} airport={{ name: 'Pangkor', gapsHref: gapsHref('pkg') }} groups={groups} />);
    const lists = [...host.querySelectorAll('ol')];
    expect(lists.map((list) => list.getAttribute('start'))).toEqual(['1', '2']);
    expect(lists.map((list) => list.children.length)).toEqual([1, 1]);
    expect(host.querySelector('summary')?.textContent).toBe('Sumber dan tarikh (2)');
    expect([...host.querySelectorAll('a')][1].getAttribute('href')).toBe('/ms/about-this-prototype#gaps');
  });

  it('renders nothing for a page with no source', () => {
    expect(renderToStaticMarkup(<SourcesDisclosure t={getT('en')} groups={[{ sources: [] }]} />)).toBe('');
  });
});

describe('PageCredits and creditAnchor (HO-8, D-4)', () => {
  const byLicence = (test: (licence: string) => boolean) => Object.values(IMAGES).filter((image) => test(image.credit.licence));
  const credited = byLicence(needsCredit);
  const free = byLicence((licence) => !needsCredit(licence));

  it('anchors: one per asset on /credits, one per page group', () => {
    expect(creditAnchor('klia-t1-aerial')).toBe('credit-klia-t1-aerial');
    expect(creditsGroupAnchor('home')).toBe('for-home');
    // Image and video ids never collide, so every anchor names one asset.
    const imageIds = new Set(Object.keys(IMAGES));
    for (const id of Object.keys(VIDEOS)) expect(imageIds.has(id), id).toBe(false);
  });

  it('only CC BY and CC BY-SA need a credit; CC0 and public domain do not', () => {
    expect(['CC BY 2.0', 'CC BY-SA 4.0', 'CC BY 3.0'].every(needsCredit)).toBe(true);
    expect(['CC0 1.0', 'Public domain'].some(needsCredit)).toBe(false);
    expect(credited.length).toBeGreaterThan(2);
    expect(free.length).toBeGreaterThan(0);
  });

  it('entries: credited assets once each, in order; a clip brings its still photograph; unknown ids throw', () => {
    const [one, two] = credited;
    expect(pageCreditEntries([one.id as never, free[0].id as never, one.id as never, two.id as never]).map((entry) => entry.id)).toEqual([one.id, two.id]);
    const rimba = pageCreditEntries(['klia-rimba']);
    expect(rimba.map((entry) => `${entry.kind}:${entry.id}`)).toEqual(['video:klia-rimba', `photo:${VIDEOS['klia-rimba'].still?.image}`].filter((entry) => !entry.endsWith(':undefined')));
    expect(() => pageCreditEntries(['no-such-photo' as never])).toThrow(/neither/);
  });

  it('one asset: "Photograph: author (licence) · Credits" to its own anchor', () => {
    const [one] = credited;
    const host = render('en', <PageCredits lang="en" ids={[one.id as never, free[0].id as never]} />);
    const line = host.querySelector('p[data-page-credits]')!;
    expect(line.textContent).toBe(`Photograph: ${one.credit.author} (${one.credit.licence}) · Credits`);
    expect(line.querySelector('a')?.getAttribute('href')).toBe(`/en/credits#credit-${one.id}`);
  });

  it('two assets: both named, the link to the page group; more than two: "Photo credits for this page"', () => {
    const [one, two, three] = credited;
    const pair = render('ms', <PageCredits lang="ms" page="kul" ids={[one.id as never, two.id as never]} />).querySelector('p')!;
    expect(pair.textContent).toBe(`Foto: ${one.credit.author} (${one.credit.licence}), ${two.credit.author} (${two.credit.licence}) · Kredit`);
    expect(pair.querySelector('a')?.getAttribute('href')).toBe('/ms/credits#for-kul');
    const many = render('en', <PageCredits lang="en" page="home" ids={[one.id as never, two.id as never, three.id as never]} />).querySelector('p')!;
    expect(many.textContent).toBe('Photo credits for this page');
    expect(many.querySelector('a')?.getAttribute('href')).toBe('/en/credits#for-home');
  });

  it('nothing at all when no asset on the page needs a credit', () => {
    expect(renderToStaticMarkup(<PageCredits lang="en" ids={free.map((image) => image.id as never)} />)).toBe('');
  });
});

describe('test attributes (spec 7.3)', () => {
  it('names every attribute the tests read, and every tag view carries data-tag', () => {
    for (const name of ['data-answer', 'data-tag', 'data-legal', 'data-block', 'data-page-type', 'data-local-nav', 'data-sections-panel', 'data-site-menu', 'data-footer-directory', 'data-reveal-group', 'data-sources', 'data-scroll-chrome']) {
      expect(Object.values(R15_ATTRIBUTES)).toContain(name);
    }
    expect(R15_SELECTORS.sources).toBe('[data-sources]');
    const tag = render('en', <ProvenanceTagView provenance="estimated" label="Estimated" />).querySelector('span')!;
    expect(tag.hasAttribute('data-tag')).toBe(true);
  });

  it('untilFound writes hidden="until-found" in the server HTML, and nothing once revealed (I1)', () => {
    const closed = render('en', <div data-reveal-group="" {...untilFound(true)} />).querySelector('div')!;
    expect(closed.getAttribute('hidden')).toBe('until-found');
    const open = render('en', <div data-reveal-group="" {...untilFound(false)} />).querySelector('div')!;
    expect(open.hasAttribute('hidden')).toBe(false);
  });

  it('SourcesDisclosure holds the notes the sources give, under their heading, before the sources (I1)', () => {
    const t = getT('en');
    const host = render('en', <SourcesDisclosure t={t} groups={[{ sources: resolveSources(['mahb-airports-site']) }]} notes={{ heading: 'What our sources say', id: 'say', content: <p data-rate-line="">RM 32</p> }} />);
    const body = host.querySelector('.sources-disclosure-body')!;
    const notes = body.querySelector('[data-sources-notes]')!;
    expect(notes.querySelector('#say')?.textContent).toBe('What our sources say');
    expect(notes.querySelector('[data-rate-line]')?.textContent).toBe('RM 32');
    expect(notes.compareDocumentPosition(body.querySelector('ol')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(host.querySelectorAll('details')).toHaveLength(1);
  });
});
