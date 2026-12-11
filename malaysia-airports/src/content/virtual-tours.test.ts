import { describe, expect, it } from 'vitest';
import { getSource } from '@/content';
import { VIRTUAL_TOURS, virtualTourUrls } from './virtual-tours';

describe('virtual tours (round 15)', () => {
  it('names only registered https sources from the operator', () => {
    for (const tours of Object.values(VIRTUAL_TOURS)) {
      for (const sourceId of Object.values(tours)) {
        const source = getSource(sourceId);
        expect(source, sourceId).toBeDefined();
        expect(source?.url.startsWith('https://')).toBe(true);
        expect(source?.kind).toBe('operator');
      }
    }
  });

  it('gives KLIA Terminal 1 its tour and no other terminal one', () => {
    expect(Object.keys(virtualTourUrls('kul'))).toEqual(['T1']);
    expect(virtualTourUrls('pen')).toEqual({});
  });
});
