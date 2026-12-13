import type { Lang } from '@/content/types';

/**
 * Where the header's four menus show instead of the Menu button (round 15, spec 2.1, BU-4, LG-T2):
 * from 60rem in English and 70rem in Malay (Malay widths first), as a container width of the header
 * (`@container` on `[data-site-header]`). Container queries in rem follow the site's text-size
 * setting as well as the window, so at 125 % text the header switches to the Menu button before
 * anything could overflow.
 *
 * A plain module (not `'use client'`), so the Server Component header and the client menus read the
 * same values: a constant exported from a client module is only a reference on the server.
 */
export const MENUS_AT: Record<Lang, string> = { en: 'hidden @[60rem]:flex', ms: 'hidden @[70rem]:flex' };
export const MENU_BUTTON_AT: Record<Lang, string> = { en: '@[60rem]:hidden', ms: '@[70rem]:hidden' };
