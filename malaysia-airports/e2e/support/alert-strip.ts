/**
 * Round 14 (spec 3.3, A-T3): the demonstration critical alert sits at the top of every page while
 * `MA_DEMO_ALERT` is on (the default). A test that measures the first screen as it is with no alert
 * (the round-13 rules: four board rows above the phone bar, 480 px of floor plan, and so on) hides
 * the strip with a style injected before the page is parsed. That is equivalent for layout to a build
 * with `MA_DEMO_ALERT=off`: the strip is a plain, server-rendered block at the top of the document,
 * so without it everything below starts exactly that much higher. Do not loosen a threshold instead.
 *
 *   test.beforeEach(async ({ page }) => { await hideAlertStrip(page); });
 */
import type { BrowserContext, Page } from '@playwright/test';

/** The selector of the root layout's strip (the design-system specimens have their own attribute). */
export const ALERT_STRIP = '[data-alert-strip]';

/** The strip goes, and so does the room the home hero leaves for it (`--alert-strip-h`, globals.css). */
const HIDE = `[data-alert-strip]{display:none!important}:root{--alert-strip-h:0px!important}`;

/** Hide the alert strip on every page this page (or context) opens from now on, before first paint. */
export async function hideAlertStrip(target: Page | BrowserContext): Promise<void> {
  await target.addInitScript((css: string) => {
    const add = () => {
      const style = document.createElement('style');
      style.setAttribute('data-e2e-no-alert', '');
      style.textContent = css;
      (document.head ?? document.documentElement).append(style);
    };
    if (document.documentElement) add();
    else
      new MutationObserver((_, observer) => {
        if (!document.documentElement) return;
        observer.disconnect();
        add();
      }).observe(document, { childList: true });
  }, HIDE);
}
