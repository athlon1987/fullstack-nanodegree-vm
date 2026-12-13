'use client';

import { useLayoutEffect } from 'react';
import { claimPageType, type PageTypeName } from './page-type-store';

/**
 * Round 15 (spec 7.3): declares the page type (`data-page-type`). Render it once in the layout or
 * page it describes:
 *
 *   <PageType type="airport" />    every page under /[airport] (stream B, airport layout)
 *   <PageType type="directory" />  the shops directory (adds its A to Z bar to the scroll padding)
 *   <PageType type="corporate" />  every corporate page (stream C, corporate layout)
 *   <PageType type="home" />       the home page (the demonstration alert shows there)
 *   <PageType type="notices" />    the notices page (likewise)
 *
 * It renders a hidden marker that CSS reads before hydration and without JavaScript, and, once
 * hydrated, claims the type on `<html data-page>` until the page is hidden or unmounted (see
 * `page-type-store.ts` for why both). Nothing visible; no layout.
 */
export function PageType({ type }: { type: PageTypeName }) {
  useLayoutEffect(() => claimPageType(type), [type]);
  return <span hidden data-page-type={type} />;
}
