// @vitest-environment jsdom
/**
 * Round 15 (spec 2.7, NV-T7): the footer's server HTML. Two renderings of the site tree's footer
 * list (six open columns and six closed `<details>`), link for link and in both languages, with the
 * network links (nothing chosen); one `data-legal` paragraph with the concept line and the trademark
 * credits; the group contact line, the language switch and Back to top; no Design system link.
 * The airport swap after hydration is checked end to end in `e2e/round15-shell.spec.ts`.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getSource, type Lang } from '@/content';
import { getDictionary, getT } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { localeHref } from '@/lib/locale';
import { NavDataProvider } from '@/lib/nav/nav-data-context';
import { footerModel, type NavLink } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { ShellProvider } from './shell-context';
import { SiteFooter } from './site-footer';

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/kul/transport',
  useRouter: () => ({ push: () => undefined, prefetch: () => undefined }),
}));

const LANGS: readonly Lang[] = ['en', 'ms'];
const officialSiteUrl = getSource('mahb-airports-site')?.url;

function render(lang: Lang): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    <I18nProvider lang={lang} dictionary={getDictionary(lang)}>
      <ShellProvider sections={{}} officialSiteUrl={officialSiteUrl}>
        <NavDataProvider value={navData()}>
          <SiteFooter lang={lang} />
        </NavDataProvider>
      </ShellProvider>
    </I18nProvider>,
  );
  return host;
}

/** What one footer entry renders: its label and href, or the Meeting row's label and its airports. */
function expected(link: NavLink, lang: Lang): string {
  if (link.links && link.links.length > 1) return `${link.label} | ${link.links.map((entry) => `${entry.label}=${localeHref(lang, entry.href)}`).join(' ')}`;
  return `${link.label}=${link.external ? link.href : localeHref(lang, link.href)}`;
}

/** What a rendered list holds, read the same way. */
function rendered(list: Element): string[] {
  return [...list.querySelectorAll(':scope > li')].map((item) => {
    const anchors = [...item.querySelectorAll('a')];
    const text = (anchor: Element) => (anchor.textContent ?? '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (anchors.length > 1) return `${item.querySelector('span')?.textContent?.trim()} | ${anchors.map((anchor) => `${text(anchor)}=${anchor.getAttribute('href')}`).join(' ')}`;
    return `${text(anchors[0])}=${anchors[0].getAttribute('href')}`;
  });
}

describe.each(LANGS)('SiteFooter (%s)', (lang) => {
  const t = getT(lang);
  const columns = footerModel({ t, nav: navData(), officialSiteUrl });
  const host = render(lang);

  it('has two renderings of the directory, each the site tree footer list link for link', () => {
    const directories = host.querySelectorAll('[data-footer-directory]');
    expect(directories).toHaveLength(2);
    const [open, folded] = directories;
    expect(open.getAttribute('aria-label')).toBe(t('siteNav.footer.label'));
    expect(folded.getAttribute('aria-label')).toBe(t('siteNav.footer.label'));
    // Open columns: a heading over each list.
    expect([...open.querySelectorAll('h2')].map((heading) => heading.textContent)).toEqual(columns.map((column) => column.title));
    expect([...open.querySelectorAll('ul')].map(rendered)).toEqual(columns.map((column) => column.items.map((link) => expected(link, lang))));
    // Folded: six closed <details> with the same lists.
    const details = [...folded.querySelectorAll('details')];
    expect(details).toHaveLength(6);
    expect(details.every((item) => !item.hasAttribute('open'))).toBe(true);
    expect(details.map((item) => item.querySelector('summary')?.textContent)).toEqual(columns.map((column) => column.title));
    expect(details.map((item) => rendered(item.querySelector('ul')!))).toEqual(columns.map((column) => column.items.map((link) => expected(link, lang))));
    // CSS shows exactly one of them at each width.
    expect(open.className).toContain('max-md:hidden');
    expect(folded.className).toContain('md:hidden');
  });

  it('names every page type: offline access, the network pickers, the three meeting airports, Search; no Design system', () => {
    const hrefs = [...host.querySelectorAll('[data-footer-directory="columns"] a')].map((anchor) => anchor.getAttribute('href'));
    for (const path of ['/offline', '/map', '/facilities', '/kul/shop-dine', '/lounges', '/transit', '/transport', '/parking', '/airports', '/search', '/accessibility#settings', '/accessibility/statement', '/credits']) {
      expect(hrefs).toContain(localeHref(lang, path));
    }
    for (const airport of ['kul', 'pen', 'bki']) expect(hrefs).toContain(localeHref(lang, `/${airport}/meeting`));
    expect(hrefs.some((href) => href?.includes('/design-system'))).toBe(false);
    expect(hrefs.some((href) => href?.includes('/corporate/contact'))).toBe(false);
  });

  it('ends with the group contact line, the language switch, Back to top and one 12 px legal paragraph', () => {
    const footer = host.querySelector('footer')!;
    expect(footer.querySelector('a[href^="tel:"]')?.textContent).toBe(t('siteNav.footer.groupLine', { phone: '+60 3 8777 0000' }));
    expect(footer.querySelector('a[href^="mailto:"]')).not.toBeNull();
    expect(footer.querySelector('a[href="#main"]')?.textContent).toBe(t('siteNav.footer.backToTop'));
    expect(footer.querySelectorAll('a[hreflang]')).toHaveLength(2);
    const legal = footer.querySelectorAll('[data-legal]');
    expect(legal).toHaveLength(1);
    expect(legal[0].textContent).toBe(`${t('footer.disclaimer')} ${t('footer.trademark')} ${t('footer.logoTrademarks')}`);
    expect(legal[0].className).toContain('type-caption');
    // The only small print: nothing else in the footer is set as a caption.
    expect([...footer.querySelectorAll('.type-caption')]).toEqual([legal[0]]);
    // Gone from round 14: the logo and tagline, the prototype card.
    expect(footer.querySelector('img, svg[role="img"]')).toBeNull();
    expect(footer.textContent).not.toContain(t('common.tagline'));
  });

  it('starts with the breadcrumb from the path (desktop only)', () => {
    const crumb = host.querySelector('[data-footer-breadcrumb]')!;
    expect(crumb.getAttribute('aria-label')).toBe(t('nav.breadcrumbLabel'));
    expect(crumb.className).toContain('max-md:hidden');
    const items = [...crumb.querySelectorAll('li')].map((item) => item.textContent);
    expect(items).toEqual([t('siteNav.labels.home'), 'KLIA', t('siteNav.labels.transport')]);
    expect(crumb.querySelector('[aria-current="page"]')?.textContent).toBe(t('siteNav.labels.transport'));
    expect(crumb.querySelectorAll('a')).toHaveLength(2);
  });
});
