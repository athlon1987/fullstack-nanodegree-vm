import { Suspense } from 'react';
import { GROUP_CONTACTS, getSource, type Lang } from '@/content';
import { getT } from '@/lib/i18n';
import { footerModel } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { AddressText } from '@/components/common/address-text';
import { Container } from '@/components/ui/container';
import { FooterDirectory } from './footer-directory';
import { FooterBreadcrumb } from './footer-links';
import { LanguageSwitch } from './language-switch';

const META_LINK =
  'inline-flex min-h-6 items-center rounded-sm text-ink underline decoration-transparent underline-offset-4 transition-colors duration-fast hover:decoration-current';

/**
 * Round 15 (spec 2.7, NV-5): the footer is the complete directory of the site, on a midnight band
 * (an `on-media` scope: light ink, light focus ring).
 *
 * From the top: the breadcrumb (desktop pages other than the home; it replaces the breadcrumbs in
 * the content area), the directory (six columns from 48rem, six closed `<details>` below), then the
 * group contact line, English / Bahasa Malaysia and Back to top, all three in 14 px ink, and last
 * the concept line and the trademark credits as one 12 px paragraph marked `data-legal`, the
 * footer's only small print (BU-6a; wording unchanged). Gone from round 14: the logo and tagline,
 * the "What this prototype is" card, the second links to About this prototype and to
 * `/accessibility`, the note under the contacts, the Design system link (D-15).
 */
export function SiteFooter({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const contacts = GROUP_CONTACTS.filter((contact) => contact.href);
  // The network links (nothing chosen): the server HTML never depends on the remembered airport.
  const columns = footerModel({ t, nav: navData(), officialSiteUrl: getSource('mahb-airports-site')?.url });

  return (
    <footer data-print="hidden" data-site-footer="" className="on-media relative mt-auto bg-midnight pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-ink md:pb-0">
      <Container className="pt-2 pb-4 md:pt-8 md:pb-8">
        <Suspense fallback={null}>
          <FooterBreadcrumb />
        </Suspense>
        <FooterDirectory columns={columns} label={t('siteNav.footer.label')} />

        <div className="type-body-sm mt-5 flex flex-col gap-x-8 gap-y-3 md:mt-6 md:flex-row md:flex-wrap md:items-center md:justify-between md:border-t md:border-[rgb(255_255_255/0.14)] md:pt-5">
          <ul aria-label={t('shell.footer.contactsTitle')} className="flex flex-col gap-y-1 md:flex-row md:flex-wrap md:gap-x-4">
            {contacts.map((contact) => (
              <li key={contact.value} className="flex min-w-0">
                <a href={contact.href} className={META_LINK}>
                  {contact.kind === 'phone' ? t('siteNav.footer.groupLine', { phone: contact.value }) : <AddressText value={contact.value} />}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <LanguageSwitch variant="plain" />
            <a href="#main" className={META_LINK}>
              {t('siteNav.footer.backToTop')}
            </a>
          </div>
        </div>

        {/* Round 10: the trademark line names the owner of the logo shown; round 14 (spec 8.3): then the
            airline and shop logos' owners. Round 15: one paragraph with the concept line, 12 px. */}
        <p data-legal="" className="type-caption mt-4 max-w-[62rem] text-ink-2 md:mt-4">
          {t('footer.disclaimer')} {t('footer.trademark')} {t('footer.logoTrademarks')}
        </p>
      </Container>
    </footer>
  );
}
