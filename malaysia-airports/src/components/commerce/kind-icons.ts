import type { IconKey } from '@/components/ui/icon';

/**
 * The icon of each kind of outlet (dine, shop, service): the shops page's "at a glance" rows.
 * Round 14 (spec 2.7, 6.2): the category art that also lived here (a monogram in the retired serif
 * on a tinted band, and the round medallion of the old cards) is gone; a place without a usable
 * mark shows its name on the typographic plate (`logo-plate.tsx`).
 */
export const KIND_ICONS: Readonly<Record<'dine' | 'shop' | 'service', IconKey>> = { dine: 'utensils', shop: 'shopping-bag', service: 'hand-helping' };
