/**
 * Round 15 (spec 2.7, 3.1): the footer's breadcrumb from the path and the site tree.
 */
import { describe, expect, it } from 'vitest';
import { getT } from '@/lib/i18n';
import { footerTrail } from './footer-trail';

const en = getT('en');
const ms = getT('ms');
const labels = (path: string, t = en) => footerTrail(path, t).map((step) => step.label);
const hrefs = (path: string) => footerTrail(path, en).map((step) => step.href);

describe('footerTrail', () => {
  it('names the home page, an airport and its section, the section as the current page', () => {
    expect(labels('/kul/transport')).toEqual(['Home', 'KLIA', 'Transport']);
    expect(hrefs('/kul/transport')).toEqual(['/', '/kul', '/kul/transport']);
    expect(footerTrail('/kul/transport', en).map((step) => step.current)).toEqual([false, false, true]);
    expect(labels('/kul')).toEqual(['Home', 'KLIA']);
    expect(labels('/pen/meeting')).toEqual(['Home', 'Penang', 'Meeting someone']);
    expect(labels('/kul/map?t=T1#gate-c')).toEqual(['Home', 'KLIA', 'Terminal map']);
  });

  it('ends with the parent on a page the tree does not name (a flight, an outlet, a news article)', () => {
    const flight = footerTrail('/kul/flights/mh2626-2026-12-13', en);
    expect(flight.map((step) => step.label)).toEqual(['Home', 'KLIA', 'Flights']);
    expect(flight.at(-1)?.current).toBe(false);
    expect(labels('/kul/shop-dine/some-outlet')).toEqual(['Home', 'KLIA', 'Shops and food']);
    expect(labels('/corporate/news/some-story')).toEqual(['Home', 'Company overview', 'Media centre']);
  });

  it('names national pickers, help, guides, corporate and About this site pages by their one label', () => {
    expect(labels('/map')).toEqual(['Home', 'Terminal map']);
    expect(labels('/transit')).toEqual(['Home', 'Transit']);
    expect(labels('/flights')).toEqual(['Home', 'Flights']);
    expect(labels('/help')).toEqual(['Home', 'Help']);
    expect(labels('/help/baggage')).toEqual(['Home', 'Help', 'Delayed or damaged bags']);
    expect(labels('/guides/baggage')).toEqual(['Home', 'Travel guides', 'Packing and bags']);
    expect(labels('/corporate/careers')).toEqual(['Home', 'Company overview', 'Careers']);
    expect(labels('/accessibility/statement')).toEqual(['Home', 'Assistance and accessibility', 'Accessibility statement']);
    expect(labels('/offline')).toEqual(['Home', 'Offline access']);
  });

  it('has no trail on the home page or on a path the tree does not name', () => {
    expect(footerTrail('/', en)).toEqual([]);
    expect(footerTrail('/no-such-page', en)).toEqual([]);
    expect(footerTrail('/no-such-page/deeper', en)).toEqual([]);
  });

  it('speaks Malay on the Malay site', () => {
    expect(labels('/kul/transport', ms)).toEqual(['Laman utama', 'KLIA', 'Pengangkutan']);
    expect(labels('/help/baggage', ms)).toEqual(['Laman utama', 'Bantuan', 'Bagasi lewat atau rosak']);
  });
});
