'use client';

/**
 * Round 15 (spec 2.3, 7.3): the site tree's availability data on the client. The root layout (or
 * any layout that renders navigation) mounts `NavDataProvider` with `navData()` from
 * `site-tree.server.ts`; Client Components read it with `useNavData()` and pass it to the
 * resolvers of `site-tree.ts` (`menuModel`, `airportNav`, `sectionLinkHref`, `sameSectionPath`).
 *
 * Without a provider `useNavData()` returns `EMPTY_NAV_DATA`: every section link stays its network
 * link (the server HTML's links), so nothing points at a page that is not offered.
 */
import { createContext, useContext, type ReactNode } from 'react';
import { EMPTY_NAV_DATA, type NavData } from './site-tree';

const NavDataContext = createContext<NavData>(EMPTY_NAV_DATA);

/** Mounted by a layout with `value={navData()}` (a few hundred bytes of JSON). */
export function NavDataProvider({ value, children }: { value: NavData; children: ReactNode }) {
  return <NavDataContext.Provider value={value}>{children}</NavDataContext.Provider>;
}

/** What each airport offers and which have a Meeting someone page. */
export function useNavData(): NavData {
  return useContext(NavDataContext);
}
