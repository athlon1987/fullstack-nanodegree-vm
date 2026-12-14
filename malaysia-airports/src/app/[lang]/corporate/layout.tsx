import { lang as routeLang } from 'next/root-params';
import { getSource } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { PageType } from '@/components/common/page-type';
import { CorporateLocalNav } from '@/components/corporate/corporate-local-nav';
import { corporateNavModel } from '@/components/corporate/corporate-nav-model';

/**
 * Layout of every corporate page, the company overview and the news articles included (round 15,
 * spec 3.24, LN-1e, D-8): the corporate local nav ("Malaysia Airports" and Sections), then the page.
 * The page type `corporate` gives these pages the airport pages' scroll mode: the site header
 * scrolls away above the sticky local nav and returns on an upward scroll, and anchors land below
 * the local nav (`ScrollChrome`, `globals.css`, S0.3). Round 14's corporate band (its tabs, the
 * "‹ Passenger site" link and the eyebrow) is gone: the logo is the way back to the passenger site.
 */
export default async function CorporateLayout({ children }: LayoutProps<'/[lang]/corporate'>) {
  const t = getT(toLang(await routeLang()));
  const model = corporateNavModel(t, getSource('mahb-airports-site')?.url);
  return (
    <>
      <PageType type="corporate" />
      <nav data-local-nav="" aria-label={model.label} className="corp-nav">
        <CorporateLocalNav model={model} />
      </nav>
      <div data-corporate-page="" className="contents">
        {children}
      </div>
    </>
  );
}
