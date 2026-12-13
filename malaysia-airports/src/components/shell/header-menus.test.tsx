// @vitest-environment jsdom
/**
 * Round 15 (spec 2.2, 2.6; NV-T1, NV-T2, NV-T4, NV-T5, NV-T10): the server HTML of the four header
 * menus and of the Menu sheet equals the site tree, link for link and in both languages. Rendered
 * with the real dictionaries and the real availability data (`navData()`), with nothing chosen (the
 * server HTML always carries the network links; the airport swap is checked end to end in
 * `e2e/round15-shell.spec.ts`).
 */
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getSource, type Lang } from '@/content';
import { getDictionary, getT } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { localeHref } from '@/lib/locale';
import { NavDataProvider } from '@/lib/nav/nav-data-context';
import {
  ABOUT_SITE_NODES,
  CORPORATE_NODES,
  FOOTER_COLUMNS,
  GUIDE_NODES,
  HELP_TOPIC_NODES,
  SECTION_DISPLAY_ORDER,
  footerModel,
  nodeHref,
  phoneMenuModel,
  siteMenuModels,
  type NavContext,
  type NavLink,
} from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { HeaderMenus } from './header-menus';
import { MenuSheet } from './menu-sheet';
import { ShellProvider } from './shell-context';

vi.mock('next/navigation', () => ({
  usePathname: () => null,
  useRouter: () => ({ push: () => undefined, prefetch: () => undefined }),
}));

const LANGS: readonly Lang[] = ['en', 'ms'];
const officialSiteUrl = getSource('mahb-airports-site')?.url;

function render(lang: Lang, node: ReactNode): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    <I18nProvider lang={lang} dictionary={getDictionary(lang)}>
      <ShellProvider sections={{}} officialSiteUrl={officialSiteUrl}>
        <NavDataProvider value={navData()}>{node}</NavDataProvider>
      </ShellProvider>
    </I18nProvider>,
  );
  return host;
}

const context = (lang: Lang): NavContext => ({ t: getT(lang), nav: navData(), officialSiteUrl });

/** What a rendered entry should read and point at: the Meeting row with several airports is its label and one link per airport. */
function expected(link: NavLink, lang: Lang): string[] {
  if (link.links && link.links.length > 1) return [`${link.label} | ${link.links.map((entry) => `${entry.label}=${localeHref(lang, entry.href)}`).join(' ')}`];
  return [`${link.label}=${link.external ? link.href : localeHref(lang, link.href)}`];
}

/** One rendered `<li>`: its words and its links, in the same form. */
function rendered(item: Element): string {
  const links = [...item.querySelectorAll('a[href]')];
  const text = (element: Element) => (element.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (links.length > 1) {
    const label = text(item.firstElementChild as Element);
    return `${label} | ${links.map((link) => `${text(link)}=${link.getAttribute('href')}`).join(' ')}`;
  }
  const link = links[0];
  // Drop the "Your airport" mark and the new-tab hint (neither is shown with nothing chosen).
  const words = text(link).replace(/\s*\((opens in a new tab|dibuka dalam tab baharu)\)$/i, '');
  return `${words}=${link.getAttribute('href')}`;
}

describe('the four header menus (spec 2.2)', () => {
  for (const lang of LANGS) {
    describe(lang, () => {
      const host = render(lang, <HeaderMenus />);
      const models = siteMenuModels(context(lang));

      it('are four disclosure buttons, each followed by its hidden panel, and no ARIA menu anywhere (NV-T1)', () => {
        const buttons = [...host.querySelectorAll('button[aria-expanded][aria-controls]')];
        expect(buttons.map((button) => button.textContent)).toEqual(models.map((menu) => menu.label));
        for (const button of buttons) {
          expect(button.getAttribute('aria-expanded')).toBe('false');
          const panel = button.nextElementSibling as HTMLElement;
          expect(panel.id).toBe(button.getAttribute('aria-controls'));
          expect(panel.tagName).toBe('NAV');
          expect(panel.getAttribute('aria-label')).toBe(button.textContent);
          expect(panel.hasAttribute('hidden')).toBe(true);
          expect(panel.getAttribute('data-overlay')).toBe('menu');
        }
        expect(host.querySelectorAll('[role="menu"], [role="menuitem"], [role="menubar"]')).toHaveLength(0);
        expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe(lang === 'en' ? 'Main' : 'Utama');
      });

      it('name exactly the site tree, column by column, every item a plain link (NV-T2, NV-T4)', () => {
        for (const menu of models) {
          const panel = host.querySelector(`[data-site-menu="${menu.id}"]`) as HTMLElement;
          const columns = [...panel.querySelectorAll('ul')];
          expect(columns.length, `${menu.id}: columns`).toBe(menu.columns.length);
          expect(columns.length).toBeLessThanOrEqual(3);
          menu.columns.forEach((column, index) => {
            const list = columns[index];
            const title = host.querySelector(`#${list.getAttribute('aria-labelledby')}`);
            expect(title?.textContent).toBe(column.title);
            const items = [...list.querySelectorAll(':scope > li')];
            expect(items.length).toBeLessThanOrEqual(9);
            for (const item of items) expect(item.querySelector('a[href]'), `${menu.id}/${column.id}: every item is a link`).not.toBeNull();
            expect(items.map(rendered)).toEqual(column.items.flatMap((link) => expected(link, lang)));
          });
        }
      });

      it('name every guide, help topic and corporate page once, with no cross-reference and nothing from About this site (NV-T4)', () => {
        const hrefs = [...host.querySelectorAll('[data-site-menu] a[href]')].map((link) => link.getAttribute('href'));
        expect(new Set(hrefs).size, 'each destination in one menu only').toBe(hrefs.length);
        const ctx = context(lang);
        for (const id of [...GUIDE_NODES, ...HELP_TOPIC_NODES, ...CORPORATE_NODES]) expect(hrefs).toContain(localeHref(lang, nodeHref(id, ctx) as string));
        for (const id of ABOUT_SITE_NODES) expect(hrefs).not.toContain(localeHref(lang, nodeHref(id, ctx) as string));
        const more = [...host.querySelectorAll('[data-site-menu="help"] ul')][2];
        expect(more.textContent).not.toMatch(/About this prototype|Tentang prototaip/);
        expect(hrefs).toContain(`/${lang}/flights`);
        expect(hrefs).toContain(`/${lang}/accessibility#settings`);
      });

      it('point section items at the national pickers with nothing chosen, Shops and food straight at KLIA (NV-T2)', () => {
        const panel = host.querySelector('[data-site-menu="at-airport"]') as HTMLElement;
        const hrefs = [...panel.querySelectorAll('a[href]')].map((link) => link.getAttribute('href'));
        for (const path of ['/map', '/facilities', '/kul/shop-dine', '/lounges', '/transit', '/transport', '/parking', '/airports']) expect(hrefs).toContain(`/${lang}${path}`);
      });

      it('list the sections in the one display order (NV-T10)', () => {
        const panel = host.querySelector('[data-site-menu="at-airport"]') as HTMLElement;
        const sectionPaths: Record<string, string> = { map: '/map', facilities: '/facilities', 'shop-dine': '/kul/shop-dine', lounges: '/lounges', transit: '/transit', transport: '/transport', parking: '/parking' };
        const order = [...panel.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')).flatMap((href) => Object.entries(sectionPaths).filter(([, path]) => href === `/${lang}${path}`).map(([id]) => id));
        expect(order).toEqual(SECTION_DISPLAY_ORDER.filter((id) => id !== 'flights'));
      });
    });
  }
});

describe('the Menu sheet (spec 2.6)', () => {
  for (const lang of LANGS) {
    describe(lang, () => {
      const host = render(lang, <MenuSheet />);
      const groups = phoneMenuModel(context(lang));
      const dialog = host.querySelector('dialog[data-menu-sheet]') as HTMLDialogElement;

      it('is a native dialog named Menu, closed until it is opened', () => {
        expect(dialog).not.toBeNull();
        expect(dialog.getAttribute('aria-label')).toBe('Menu');
        expect(dialog.hasAttribute('open')).toBe(false);
      });

      it('level 1 has the 9 controls: close, airport, four groups, More from Malaysia Airports, About this site, the other language (NV-T5)', () => {
        const level1 = dialog.querySelector('[data-menu-level-1]') as HTMLElement;
        const controls = [...level1.querySelectorAll('a[href], button')];
        expect(controls).toHaveLength(9);
        const rows = [...level1.querySelectorAll('button[data-menu-level]')];
        expect(rows.map((row) => row.getAttribute('data-menu-level'))).toEqual(groups.map((group) => group.id));
        for (const [index, group] of groups.entries()) {
          expect(rows[index].textContent).toContain(group.label);
          if (group.preview) expect(rows[index].textContent).toContain(group.preview);
          expect(dialog.querySelector(`#${rows[index].getAttribute('aria-controls')}`), `${group.id} level is in the DOM`).not.toBeNull();
        }
        const language = level1.querySelector('a[hreflang]') as HTMLAnchorElement;
        expect(language.textContent).toBe(lang === 'en' ? 'Bahasa Malaysia' : 'English');
        // The logo is a picture here, not a second way home.
        expect(level1.querySelector('a[href] img')).toBeNull();
      });

      it('each level 2 is one header row (Menu, title, close) over single-column rows equal to the site tree (NV-T4, NV-T5)', () => {
        for (const group of groups) {
          const level = dialog.querySelector(`#menu-level-${group.id}`) as HTMLElement;
          expect(level.hasAttribute('hidden')).toBe(true);
          const header = level.firstElementChild as HTMLElement;
          const buttons = [...header.querySelectorAll('button')];
          expect(buttons[0].textContent).toBe('Menu');
          expect(buttons[buttons.length - 1].getAttribute('aria-label')).toBe(lang === 'en' ? 'Close menu' : 'Tutup menu');
          expect(header.querySelector('h2')?.textContent).toBe(group.label);
          if (group.titleHref) expect(header.querySelector('h2 a')?.getAttribute('href')).toBe(localeHref(lang, group.titleHref));
          const items = [...level.querySelectorAll('ul > li')];
          expect(items.length, `${group.id}: at most 12 rows`).toBeLessThanOrEqual(12);
          expect(items.map(rendered)).toEqual(group.rows.flatMap((link) => expected(link, lang)));
        }
      });

      it('reaches every footer link but Search (NV-T5, BU-3)', () => {
        const hrefs = new Set([...dialog.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')));
        const footer = footerModel(context(lang)).flatMap((column) => column.items).filter((link) => link.node !== 'search');
        for (const link of footer) {
          for (const href of link.links ? link.links.map((entry) => entry.href) : [link.href]) {
            expect(hrefs, `${link.label}`).toContain(link.external ? href : localeHref(lang, href));
          }
        }
        expect(FOOTER_COLUMNS.flatMap((column) => column.items)).toContain('offline');
        expect(hrefs).toContain(`/${lang}/offline`);
        expect(hrefs).toContain(`/${lang}/credits`);
      });

      it('lists At the airport in the display order, with Transit (NV-T10)', () => {
        const level = dialog.querySelector('#menu-level-at-airport') as HTMLElement;
        const sections = [...level.querySelectorAll('a[href]')].map((link) => link.textContent?.trim());
        const t = getT(lang);
        const labels = SECTION_DISPLAY_ORDER.filter((id) => id !== 'flights').map((id) => t(`siteNav.labels.${id === 'shop-dine' ? 'shopDine' : id}` as Parameters<typeof t>[0]));
        expect(sections.slice(0, labels.length)).toEqual(labels);
      });
    });
  }
});
