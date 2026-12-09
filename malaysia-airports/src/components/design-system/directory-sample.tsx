import type { Lang } from '@/content/types';
import type { Translator } from '@/lib/i18n/translate';
import { LogoPlate } from '@/components/commerce/logo-plate';
import { markForName } from '@/components/commerce/outlet-mark';
import { wordmarkStep } from '@/lib/logos/wordmark';
import type { DsCopy } from './copy';
import { Demo, DsGroup } from './parts';

/**
 * One of each kind of plate (spec 6.2): a brand mark in one ink (the current text colour, through a
 * mask of the static SVG), a mark drawn in colour (a solid shape, `mono: false`) and a brand with no
 * usable mark, set in type (D-5). Names as Malaysia Airports' listing gives them.
 */
const PLATES = ['KFC', "McDonald's", 'Eraman Duty-Free Mall'] as const;

/**
 * Round 14 (spec 6.2): the store directory's plate as it ships (`LogoPlate`, a Server Component, so the
 * style guide carries none of the directory's JavaScript: spec 7.3's +6 KB route budget). The tile
 * around it (name, meta and status lines, one link) is the shops page's own (`/kul/shop-dine`).
 */
export function DirectorySample({ c }: { t: Translator; lang: Lang; c: DsCopy }) {
  return (
    <DsGroup title={c.groups.tiles} note={c.notes.tiles}>
      <ul className="grid grid-uniform grid-cols-[repeat(auto-fill,minmax(min(var(--size-tile-min),calc(50%-0.375rem)),1fr))] gap-3 sm:gap-4 lg:max-w-[52rem]">
        {PLATES.map((name) => {
          const mark = markForName(name);
          const kind = !mark?.fit.tile ? 'type' : mark.mono ? 'one ink' : 'colour';
          return (
            <li key={name} className="min-w-0">
              <Demo name={`LogoPlate · ${kind}`} bare className="p-3 text-ink">
                <LogoPlate mark={mark} box="tile" name={name} wordmark={wordmarkStep(name)} />
              </Demo>
            </li>
          );
        })}
      </ul>
    </DsGroup>
  );
}
