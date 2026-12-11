import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { directoryEntries } from '@/components/commerce/commerce-view.server';
import { BOXES, fitLogo } from '@/lib/logos/fit';
import { logoCreditLine } from '@/lib/logos/credits';
import { interWidth } from '@/lib/logos/inter-advances';
import { airlineMark, brandMark, NAME_ON_PHONE_PLATE } from '@/lib/logos/marks';
import { LogoRecordSchema } from '@/lib/logos/schema';
import { DEMO_AIRLINES } from '@/lib/providers/demo-routes';
import { BRAND_NAMES, brandIdForName, normaliseBrandName } from './brand-marks';
import { AIRLINES_WITHOUT_MARK, AIRLINE_PLATE_NAMES, AUTHORED, airlineLogo, authoredLogo, commonsUrl, getAirlineLogos, getBrandLogos, getLogos } from './logos';
import { AIRLINE_LOGO_IDS, BRAND_LOGO_IDS, PENDING_LOGO_IDS, UNBUILT_LOGOS } from './logos.generated';

const LOGOS = getLogos();
const AIRLINE_LOGOS = getAirlineLogos();
const BRAND_LOGOS = getBrandLogos();
const PIPELINE = join(__dirname, '..', '..', 'scripts', 'logos');
const SOURCES = JSON.parse(readFileSync(join(PIPELINE, 'sources.json'), 'utf8')) as { logos: { id: string; kind: string; code?: string; title: string; owner: string }[] };
const FETCHED = JSON.parse(readFileSync(join(PIPELINE, 'fetched.json'), 'utf8')) as { files: Record<string, { title: string; licence: string; sha1: string }> };

/**
 * Round 14 logos (spec 8.2 step 6, acceptance test L-T1): files, sizes, viewBox ratio,
 * sanitisation, licence, credit, coverage of DEMO_AIRLINES, plate names and brand mapping.
 */

const ASSETS = join(__dirname, '..', 'assets', 'logos');
const MAX_SVG_BYTES = 6 * 1024;
const MAX_PNG_BYTES = 20 * 1024;
/**
 * The one named exception to the 6 KB limit (lead decision of 8 December 2026, round14-b.md):
 * Emirates' calligraphy, up to 20 KB. The same table as scripts/logos/build.mjs.
 */
const SVG_LIMIT_EXCEPTIONS: Readonly<Record<string, number>> = { ek: 20 * 1024 };

/** Constructs a shipped SVG must never contain (the same list as scripts/logos/build.mjs). */
const REJECT: [RegExp, string][] = [
  [/<script\b/i, 'script element'],
  [/\son[a-z-]*\s*=/i, 'event handler attribute'],
  [/<foreignObject\b/i, 'foreignObject'],
  [/<image\b/i, 'image element'],
  [/<(?:animate|animateMotion|animateTransform|set|handler|listener|iframe|embed|object|audio|video|canvas)\b/i, 'active or embedded element'],
  [/<text\b|<tspan\b|<textPath\b/i, 'live text'],
  [/<!DOCTYPE/i, 'DOCTYPE'],
  [/<!ENTITY/i, 'ENTITY'],
  [/\bhref\s*=\s*["'](?!#)/i, 'external or data href'],
  [/url\(\s*["']?(?!#)/i, 'external or data url()'],
  [/@import/i, '@import'],
  [/javascript:/i, 'javascript: URL'],
  [/<metadata\b|sodipodi:|inkscape:/i, 'editor metadata'],
];

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? filesUnder(join(dir, entry.name)).map((f) => `${entry.name}/${f}`) : [entry.name]));
}

function rootViewBox(svg: string): { attrs: string; box: number[] } {
  const tag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? '';
  const viewBox = tag.match(/\sviewBox="([^"]+)"/)?.[1] ?? '';
  return { attrs: tag, box: viewBox.trim().split(/[\s,]+/).map(Number) };
}

describe('logo manifest', () => {
  it('lists the marks the logo study found usable (spec 8.1): 18 airlines and 34 shop brands', () => {
    expect(AIRLINE_LOGO_IDS).toHaveLength(18);
    expect(BRAND_LOGO_IDS).toHaveLength(34);
    // The generated id lists follow scripts/logos/sources.json, in its order.
    expect([...AIRLINE_LOGO_IDS, ...BRAND_LOGO_IDS]).toEqual(SOURCES.logos.map((logo) => logo.id));
    expect(SOURCES.logos.filter((logo) => logo.kind === 'airline').map((logo) => logo.id)).toEqual([...AIRLINE_LOGO_IDS]);
    expect(new Set(LOGOS.map((logo) => logo.id)).size).toBe(LOGOS.length);
  });

  it('builds every fetched original, and only those; the rest are listed as pending', () => {
    const fetched = Object.keys(FETCHED.files).sort();
    // A fetched original that cannot ship (over the size limit) is listed with its reason and
    // shows the typographic plate (round 14 B2: Emirates).
    expect(LOGOS.map((logo) => logo.id).sort()).toEqual(fetched.filter((id) => !(id in UNBUILT_LOGOS)));
    for (const [id, reason] of Object.entries(UNBUILT_LOGOS)) {
      expect(fetched, id).toContain(id);
      expect(reason, id).toMatch(/over \d+|rejected|sanitis/i);
    }
    console.info(`logos not built: ${JSON.stringify(UNBUILT_LOGOS)}`);
    const planned = SOURCES.logos.map((logo) => logo.id);
    expect([...PENDING_LOGO_IDS].sort()).toEqual(planned.filter((id) => !fetched.includes(id)).sort());
    // Recorded in docs/qa/fixes/round14-b.md (B0): built and pending counts.
    console.info(`logos: ${AIRLINE_LOGOS.length} airline and ${BRAND_LOGOS.length} brand marks built; ${PENDING_LOGO_IDS.length} pending (${PENDING_LOGO_IDS.join(', ') || 'none'})`);
  });

  it('records each built file exactly as fetched (title, licence, SHA-1) and its owner from sources.json', () => {
    for (const logo of LOGOS) {
      const source = SOURCES.logos.find((entry) => entry.id === logo.id)!;
      const fetched = FETCHED.files[logo.id]!;
      expect(logo.commonsTitle, logo.id).toBe(source.title);
      expect(logo.commonsTitle, logo.id).toBe(fetched.title);
      expect(logo.licence, logo.id).toBe(fetched.licence);
      expect(logo.sha1, logo.id).toBe(fetched.sha1);
      expect(logo.owner, logo.id).toBe(source.owner);
      expect(logo.iata, logo.id).toBe(source.code);
    }
  });

  it('has authored facts for exactly the listed marks', () => {
    expect(Object.keys(AUTHORED).sort()).toEqual([...AIRLINE_LOGO_IDS, ...BRAND_LOGO_IDS].sort());
    for (const id of AIRLINE_LOGO_IDS) expect(authoredLogo(id).mono, id).toBe(false);
  });

  it('validates every record against the schema', () => {
    for (const logo of LOGOS) {
      const result = LogoRecordSchema.safeParse(logo);
      expect(result.success, `${logo.id}: ${result.success ? '' : result.error.message}`).toBe(true);
    }
  });

  it('uses only PD-textlogo or PD-shape files, each with its Commons file page', () => {
    for (const logo of LOGOS) {
      expect(['PD-textlogo', 'PD-shape'], logo.id).toContain(logo.licence);
      expect(logo.commonsUrl, logo.id).toBe(commonsUrl(logo.commonsTitle));
      expect(logo.retrieved, logo.id).toBe('2026-12-08');
    }
    expect(commonsUrl('Japan Airlines ”JAL" Wordmark (2011).svg')).toBe('https://commons.wikimedia.org/wiki/File:Japan_Airlines_%E2%80%9DJAL%22_Wordmark_(2011).svg');
    expect(commonsUrl("Dunkin' 2022.svg")).toBe("https://commons.wikimedia.org/wiki/File:Dunkin'_2022.svg");
  });

  it('never uses the doubtful brands or the British Airways file under a deletion request (spec 8.1)', () => {
    const titles = LOGOS.map((logo) => logo.commonsTitle);
    expect(titles).not.toContain('British Airways.svg');
    for (const brand of ['Costa', 'Guardian', 'PAUL', 'Royal Selangor', 'A&W']) expect(LOGOS.some((logo) => logo.brand.startsWith(brand)), brand).toBe(false);
  });
});

describe('logo files (src/assets/logos)', () => {
  it('ships exactly the manifest files, at the recorded size, within the size limits', () => {
    const onDisk = filesUnder(ASSETS).sort();
    expect(onDisk).toEqual(LOGOS.map((logo) => logo.file).sort());
    for (const logo of LOGOS) {
      const path = join(ASSETS, logo.file);
      const bytes = statSync(path).size;
      expect(bytes, logo.file).toBe(logo.bytes);
      expect(bytes, logo.file).toBeLessThanOrEqual(logo.file.endsWith('.png') ? MAX_PNG_BYTES : (SVG_LIMIT_EXCEPTIONS[logo.id] ?? MAX_SVG_BYTES));
    }
  });

  it('has a trimmed viewBox whose ratio matches the manifest ±2 % and no fixed width or height', () => {
    for (const logo of LOGOS.filter((l) => l.file.endsWith('.svg'))) {
      const svg = readFileSync(join(ASSETS, logo.file), 'utf8');
      const { attrs, box } = rootViewBox(svg);
      expect(box, logo.file).toHaveLength(4);
      expect(box[2]! > 0 && box[3]! > 0, logo.file).toBe(true);
      expect(Math.abs(box[2]! / box[3]! - logo.ratio) / logo.ratio, logo.file).toBeLessThanOrEqual(0.02);
      expect(attrs, logo.file).not.toMatch(/\s(width|height)=/);
      expect(attrs, logo.file).toContain('xmlns="http://www.w3.org/2000/svg"');
    }
  });

  it('PNG marks are real PNGs whose pixel ratio matches the manifest ±2 %', () => {
    for (const logo of LOGOS.filter((l) => l.file.endsWith('.png'))) {
      const bytes = readFileSync(join(ASSETS, logo.file));
      expect(bytes.subarray(0, 8).toString('hex'), logo.file).toBe('89504e470d0a1a0a');
      const width = bytes.readUInt32BE(16);
      const height = bytes.readUInt32BE(20);
      expect(Math.abs(width / height - logo.ratio) / logo.ratio, logo.file).toBeLessThanOrEqual(0.02);
    }
  });

  it('contains no script, event handler, foreignObject, image, entity, external reference or editor data (spec 8.2 a)', () => {
    for (const logo of LOGOS.filter((l) => l.file.endsWith('.svg'))) {
      const svg = readFileSync(join(ASSETS, logo.file), 'utf8');
      expect(svg.trimStart().startsWith('<svg'), logo.file).toBe(true);
      const problems = REJECT.filter(([pattern]) => pattern.test(svg)).map(([, label]) => label);
      expect(problems, logo.file).toEqual([]);
    }
  });

  it('the reject list catches every construct it names', () => {
    const bad = [
      '<svg><script>alert(1)</script></svg>',
      '<svg onload="alert(1)"></svg>',
      '<svg><foreignObject/></svg>',
      '<svg><image href="x.png"/></svg>',
      '<svg><animate attributeName="href"/></svg>',
      '<svg><text>Brand</text></svg>',
      '<!DOCTYPE svg><svg/>',
      '<!ENTITY x "y"><svg/>',
      '<svg><use href="https://example.com/a.svg#b"/></svg>',
      '<svg><use xlink:href="data:image/svg+xml,abc"/></svg>',
      '<svg><path fill="url(https://example.com/x)"/></svg>',
      '<svg><style>@import "x.css";</style></svg>',
      '<svg><a href="javascript:alert(1)"/></svg>',
      '<svg><metadata/></svg>',
    ];
    for (const svg of bad) expect(REJECT.some(([pattern]) => pattern.test(svg)), svg).toBe(true);
    for (const ok of ['<svg><path fill="url(#a)"/><use href="#b"/></svg>', '<svg><path d="M0 0h1" opacity=".5"/></svg>']) expect(REJECT.some(([pattern]) => pattern.test(ok)), ok).toBe(false);
  });
});

describe('logo credits (spec 8.3)', () => {
  it('gives every mark a complete credit line in both languages', () => {
    for (const logo of LOGOS) {
      const en = logoCreditLine(logo, 'en');
      const ms = logoCreditLine(logo, 'ms');
      for (const line of [en, ms]) {
        expect(line, logo.id).not.toMatch(/\{\w+\}/);
        expect(line, logo.id).toContain(logo.brand);
        expect(line, logo.id).toContain(logo.owner);
        expect(line, logo.id).toContain(`File:${logo.commonsTitle}`);
        expect(line, logo.id).toContain(`(${logo.licence})`);
        expect(line, logo.id).not.toMatch(/registered|berdaftar/i);
        // An owner ending in a full stop ("Japan Airlines Co., Ltd.") does not double it (round 14 B8).
        expect(line, logo.id).not.toMatch(/\.\.(\s|$)/);
      }
      expect(en, logo.id).toContain('Public domain in the United States');
      expect(en, logo.id).toContain('Retrieved 8 December 2026');
      expect(ms, logo.id).toContain('Domain awam di Amerika Syarikat');
      expect(ms, logo.id).toContain('Diambil pada 8 Disember 2026');
      // Shop marks shown in one ink say so; airline marks (full colour) do not.
      expect(en.includes('shown in one ink'), logo.id).toBe(logo.mono);
    }
  });
});

describe('airline marks on the board (spec 5.3)', () => {
  const codes = Object.keys(DEMO_AIRLINES);

  it('covers every demo airline: a listed mark, or the typographic plate for MH, OD and CX', () => {
    for (const code of codes) {
      const listed = (AIRLINE_LOGO_IDS as readonly string[]).includes(code.toLowerCase());
      const typographic = (AIRLINES_WITHOUT_MARK as readonly string[]).includes(code);
      expect(listed !== typographic, `${code}: exactly one of mark or typographic plate`).toBe(true);
      // A listed mark is drawn once built; until then (pending, or fetched but not shippable) the airline has its plate name.
      const id = code.toLowerCase();
      expect(airlineLogo(code) !== undefined, `${code} built`).toBe(listed && !PENDING_LOGO_IDS.includes(id) && !(id in UNBUILT_LOGOS));
    }
    expect(AIRLINE_LOGO_IDS.every((id) => codes.includes(id.toUpperCase()))).toBe(true);
    expect([...AIRLINES_WITHOUT_MARK].sort()).toEqual(['CX', 'MH', 'OD']);
  });

  it('gives every demo airline a plate name of at most 100 px in Inter 12/600', () => {
    expect(Object.keys(AIRLINE_PLATE_NAMES).sort()).toEqual([...codes].sort());
    for (const [code, name] of Object.entries(AIRLINE_PLATE_NAMES)) expect(interWidth(name, 12), `${code} "${name}"`).toBeLessThanOrEqual(100);
    expect(AIRLINE_PLATE_NAMES.MH).toBe('Malaysia Airlines');
    expect(AIRLINE_PLATE_NAMES.OD).toBe('Batik Air');
    expect(AIRLINE_PLATE_NAMES.CX).toBe('Cathay Pacific');
    // The rule bites: the full name of Batik Air Malaysia would not fit.
    expect(interWidth('Batik Air Malaysia', 12)).toBeGreaterThan(100);
  });

  it('fits every airline mark in both board plates, so no airline with a mark falls back to its name', () => {
    for (const logo of AIRLINE_LOGOS) {
      expect(fitLogo(logo.ratio, BOXES.boardStacked), `${logo.id} phone plate`).not.toBeNull();
      expect(fitLogo(logo.ratio, BOXES.boardWide), `${logo.id} wide plate`).not.toBeNull();
    }
  });

  it('airlineMark gives the plate name, and the image with its sizes where there is a mark', () => {
    for (const code of codes) {
      const mark = airlineMark(code.toLowerCase());
      expect(mark.code).toBe(code);
      expect(mark.plateName).toBe(AIRLINE_PLATE_NAMES[code]);
      const logo = airlineLogo(code);
      if (!logo) {
        expect(mark.image, code).toBeUndefined();
        continue;
      }
      expect(mark.image?.mono, code).toBe(false);
      expect(mark.image?.ratio, code).toBe(logo.ratio);
      // Round 15: Emirates shows its name on the phone plate, where its mark's detail is lost.
      if (NAME_ON_PHONE_PLATE.has(code.toLowerCase())) expect(mark.image?.fit.boardStacked, code).toBeNull();
      else expect(mark.image?.fit.boardStacked?.width, code).toBeGreaterThan(0);
      expect(mark.image?.fit.boardWide?.width, code).toBeGreaterThan(0);
    }
    expect(airlineMark('MH').image).toBeUndefined();
    expect(airlineMark('MH').plateName).toBe('Malaysia Airlines');
    expect(airlineMark('ZZ')).toEqual({ code: 'ZZ', plateName: 'ZZ' });
  });
});

describe('brand marks in the directory (spec 6.2 and 8.2 step 5)', () => {
  it('maps only to listed brand ids, and every listed brand is reachable from a name', () => {
    const ids = new Set<string>(BRAND_LOGO_IDS);
    for (const [name, id] of Object.entries(BRAND_NAMES)) {
      expect(ids.has(id), `${name} → ${id}`).toBe(true);
      expect(normaliseBrandName(name), name).toBe(name);
    }
    for (const id of ids) expect(Object.values(BRAND_NAMES), id).toContain(id);
  });

  it('normalises the listing spellings', () => {
    expect(brandIdForName('WHSmith (S6-2-A08)')).toBe('whsmith');
    expect(brandIdForName('WH Smith')).toBe('whsmith');
    expect(brandIdForName('McCafé')).toBe('mcdonalds');
    expect(brandIdForName('Mcdonalds')).toBe('mcdonalds');
    expect(brandIdForName('McDonald’s')).toBe('mcdonalds');
    expect(brandIdForName('CBTL')).toBe('coffee-bean');
    expect(brandIdForName('7Eleven')).toBe('7-eleven');
    expect(brandIdForName('7-Eleven CAFe')).toBe('7-eleven');
    expect(brandIdForName('Heinemann Duty Free (S5-1a-A02)')).toBe('heinemann');
    expect(brandIdForName('Lancome')).toBe('lancome');
    expect(brandIdForName('Hugo Boss')).toBe('boss');
    expect(brandIdForName('Eye Spy & Lacoste')).toBeUndefined();
    expect(brandIdForName('The Coffee Beans')).toBeUndefined();
    expect(brandIdForName('Eraman Duty Free')).toBeUndefined();
  });

  it('marks the KLIA directory entries the logo study counted (66 of its 67 listing places, plus 2 curated outlets)', () => {
    const kul = getAirportContent('kul')!;
    const { places, outlets } = directoryEntries(kul);
    const markedPlaces = places.filter((place) => brandIdForName(place.name.en));
    const markedOutlets = outlets.filter((outlet) => brandIdForName(outlet.name));
    const marked = [...markedPlaces.map((place) => place.name.en), ...markedOutlets.map((outlet) => outlet.name)];
    const built = marked.filter((name) => brandMark(brandIdForName(name)));
    const fitsTile = built.filter((name) => brandMark(brandIdForName(name))?.fit.tile);
    expect(places.length + outlets.length).toBe(214);
    // The study's 67 listing places less "Eye Spy & Lacoste" (not mapped, see brand-marks.ts).
    expect(markedPlaces.length).toBe(66);
    expect(markedOutlets.map((outlet) => outlet.name).sort()).toEqual(['7-Eleven CAFe', 'Charlotte Tilbury']);
    expect(marked.length).toBe(68);
    // Every listed brand is used by at least one KLIA entry.
    expect(new Set(marked.map((name) => brandIdForName(name))).size).toBe(BRAND_LOGO_IDS.length);
    // Recorded in docs/qa/fixes/round14-b.md (B0); S-T3 checks the directory shows exactly these.
    console.info(`directory: ${marked.length} of 214 KLIA entries have a listed mark; ${built.length} built, ${fitsTile.length} fit the tile`);
    expect(fitsTile.length).toBeLessThanOrEqual(built.length);
  });

  it('shows shop marks in one ink by default and solid shapes in colour (spec 6.2)', () => {
    expect(authoredLogo('starbucks').mono).toBe(true);
    expect(authoredLogo('7-eleven').mono).toBe(false);
    expect(authoredLogo('mcdonalds').mono).toBe(false);
    expect(authoredLogo('illy').mono).toBe(false);
    expect(authoredLogo('zus-coffee')).toMatchObject({ mono: true, hoverColour: false });
    expect(authoredLogo('starbucks').hoverColour).toBe(true);
    expect(authoredLogo('7-eleven').hoverColour).toBe(false);
    for (const logo of BRAND_LOGOS) {
      const mark = brandMark(logo.id)!;
      expect(mark.mono, logo.id).toBe(logo.mono);
      expect(mark.fit.tile === null, logo.id).toBe(fitLogo(logo.ratio, BOXES.tile) === null);
    }
    expect(brandMark('ak')).toBeUndefined();
    expect(brandMark(undefined)).toBeUndefined();
  });
});
