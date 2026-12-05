import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { unknownCorporateSourceIds } from '@/components/corporate/corporate-data.server';
import {
  BOARD,
  BOARD_COMMITTEE_IDS,
  BOARD_COMMITTEES,
  LEAD_LEADER_IDS,
  LEADERS,
  LEADERSHIP_PAGES,
  LEADERSHIP_PORTRAITS,
  LEADERSHIP_RETRIEVED,
  LeaderSchema,
  MANAGEMENT,
  committeeMembers,
} from './leadership';

const PUBLIC = join(__dirname, '..', '..', 'public');
const CORPORATE_IMAGES = join(PUBLIC, 'images', 'corporate');
const PLACEHOLDER = /\b(lorem|ipsum|tbc|tbd|todo|placeholder|xxx)\b|\.\.\.|…|\{|\}/i;

describe('leadership (round 11, client request 1)', () => {
  it('matches the schema: name, title in both languages, biography and a source for everyone', () => {
    for (const leader of LEADERS) {
      const parsed = LeaderSchema.safeParse(leader);
      expect(parsed.success, `${leader.id}: ${parsed.error?.message}`).toBe(true);
      expect(leader.name.trim().length, leader.id).toBeGreaterThan(2);
      expect(leader.title.en.trim().length, leader.id).toBeGreaterThan(2);
      expect(leader.title.ms.trim().length, leader.id).toBeGreaterThan(2);
      expect(leader.sources.length, leader.id).toBeGreaterThan(0);
      expect(leader.retrieved, leader.id).toBe(LEADERSHIP_RETRIEVED);
    }
    expect(unknownCorporateSourceIds(LEADERS.flatMap((leader) => leader.sources))).toEqual([]);
  });

  it('lists the 11 directors and the 18 members of the management team as published, with unique ids', () => {
    expect(BOARD).toHaveLength(11);
    expect(MANAGEMENT).toHaveLength(18);
    for (const leader of BOARD) expect(leader.sources).toContain(LEADERSHIP_PAGES.board.sourceId);
    for (const leader of MANAGEMENT) expect(leader.sources).toContain(LEADERSHIP_PAGES.management.sourceId);
    const ids = LEADERS.map((leader) => leader.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const leader of LEADERS) expect(leader.id.startsWith(`${leader.group}-`), leader.id).toBe(true);
    // The Chairman and the Managing Director lead the Board, as on the corporate website.
    expect(BOARD.slice(0, 2).map((leader) => leader.id)).toEqual([...LEAD_LEADER_IDS]);
    expect(BOARD[0].title.en).toBe('Chairman');
    expect(BOARD[1].title.en).toBe('Managing Director');
    expect(MANAGEMENT[0].name).toBe(BOARD[1].name);
  });

  it('gives every biography in both languages, with no empty or placeholder paragraph', () => {
    for (const leader of LEADERS) {
      expect(leader.bio.length, leader.id).toBeGreaterThan(0);
      for (const paragraph of leader.bio) {
        for (const text of [paragraph.en, paragraph.ms]) {
          expect(text.trim().length, leader.id).toBeGreaterThan(40);
          expect(text, leader.id).not.toMatch(PLACEHOLDER);
          expect(text.trim(), leader.id).toMatch(/[.)]$/);
        }
        expect(paragraph.ms, leader.id).not.toBe(paragraph.en);
      }
      // The biography names the person's role or the company: it is about this person in this role.
      expect(leader.bio.map((paragraph) => paragraph.en).join(' '), leader.id).toMatch(/Malaysia Airports|Director|Officer|Manager|Head|since/);
    }
  });

  it('dates appointments only where the biography does, never in the future of the retrieval date', () => {
    for (const leader of LEADERS) {
      if (!leader.appointed) continue;
      expect(leader.appointed <= LEADERSHIP_RETRIEVED, leader.id).toBe(true);
      const [year] = leader.appointed.split('-');
      expect(leader.bio[0].en, leader.id).toContain(year);
    }
  });

  it('names each committee with a chair, from the directors’ own biographies', () => {
    for (const id of BOARD_COMMITTEE_IDS) {
      expect(BOARD_COMMITTEES[id].en.startsWith('Board '), id).toBe(true);
      const rows = committeeMembers(id);
      expect(rows.filter((row) => row.role === 'chair').length, id).toBe(1);
      expect(rows.length, id).toBeGreaterThan(1);
    }
    for (const leader of MANAGEMENT) expect(leader.committees, leader.id).toBeUndefined();
  });

  it('keeps public/images/corporate to the listed AVIF portraits, each under 12 KB and under 256 KB in all', () => {
    const files = readdirSync(CORPORATE_IMAGES).filter((file) => !file.startsWith('.'));
    const listed = new Set(LEADERSHIP_PORTRAITS.map((portrait) => portrait.src.replace('/images/corporate/', '')));
    expect(files.sort()).toEqual([...listed].sort());
    let total = 0;
    for (const portrait of LEADERSHIP_PORTRAITS) {
      const path = join(PUBLIC, portrait.src);
      expect(existsSync(path), portrait.src).toBe(true);
      const bytes = readFileSync(path);
      // ISO BMFF with the AVIF brand.
      expect(bytes.subarray(4, 12).toString('latin1'), portrait.src).toBe('ftypavif');
      const size = statSync(path).size;
      expect(size, portrait.src).toBeLessThan(12 * 1024);
      total += size;
    }
    expect(total).toBeLessThan(256 * 1024);
    // Everyone on both pages has a published portrait (the Managing Director's is shared by his two entries).
    for (const leader of LEADERS) expect(leader.portrait, leader.id).toBeDefined();
    expect(LEADERSHIP_PORTRAITS).toHaveLength(28);
  });
});
