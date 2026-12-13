import { GROUP_CONTACTS, getSource, pick, type Lang } from '@/content';
import { getT } from '@/lib/i18n';
import { MahbLogo } from '@/components/art/mahb-logo';
import { AddressText } from '@/components/common/address-text';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { LanguageSwitch } from './language-switch';

const LINK = 'inline-flex min-h-8 items-center rounded-sm text-ink-2 underline decoration-transparent underline-offset-4 transition-colors duration-fast hover:text-ink hover:decoration-current touch:min-h-11';

function Column({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={title} className="min-w-0">
      <h2 className="type-eyebrow mb-4 text-ink">{title}</h2>
      <ul className="type-body-sm flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <LocaleLink href={link.href} className={LINK}>
              {link.label}
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The site footer (Direction v2): a deep midnight band (an `on-media` scope: light ink, light
 * focus ring) under a white hairline at 12 % (round 14: no gold rule). What this prototype is,
 * passenger, company and transparency links (with the photo credits), the official contacts that
 * exist in the content layer (nothing else), the not-official note and the language switch as
 * plain links.
 */
export function SiteFooter({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const official = getSource('mahb-airports-site');
  const contacts = GROUP_CONTACTS.filter((contact) => contact.href);

  return (
    <footer data-print="hidden" data-site-footer="" className="on-media relative mt-auto bg-midnight pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-ink md:pb-0">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-[rgb(255_255_255/0.12)]" />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <LocaleLink href="/" aria-label={t('shell.homeLabel', { name: t('common.appName') })} className="inline-flex max-w-full rounded-xl">
              {/* Round 10 (client request 3): Malaysia Airports' own logo. Round 11: in full colour
                  on a white plate over the midnight band (never the white reversed version); the
                  plate's 12 px padding is the 48 px logo's clear space. */}
              <MahbLogo plate lazy plateClassName="max-w-full p-3" className="h-12 max-w-full object-contain object-left" />
            </LocaleLink>
            <p className="type-body mt-4 max-w-sm text-ink-2">{t('common.tagline')}</p>
            <div className="mt-8 rounded-2xl bg-[rgb(255_255_255/0.04)] p-5 ring-1 ring-[rgb(255_255_255/0.1)] sm:p-6">
              <h2 className="type-title-sm text-ink">{t('shell.footer.statementTitle')}</h2>
              <p className="type-body-sm mt-2 text-ink-2">{t('shell.footer.statementBody')}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
                <LocaleLink href="/about-this-prototype" className="link-action type-body-sm">
                  {t('footer.about')}
                  <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
                </LocaleLink>
                {official ? (
                  <ExternalLink href={official.url} variant="action" className="type-body-sm text-ink">
                    {t('footer.officialSite')}
                  </ExternalLink>
                ) : null}
              </div>
            </div>
          </div>

          {/* Round 6 (review-3 9.1 item 9): as many columns as fit at the text size (two on a
              phone, four on a desktop at 100%, fewer when the device's text is enlarged), so a
              phone number or an address never runs off the page at 200% text. */}
          {/* Polish 1 (critique round 10): where four columns fit, the contacts column is a little wider, so the
              e-mail's domain fits on one line. */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9rem),1fr))] gap-x-8 gap-y-9 min-[48rem]:max-lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.3fr)] xl:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.3fr)]">
            <Column
              title={t('footer.passengers')}
              links={[
                { href: '/airports', label: t('nav.airports') },
                { href: '/guides', label: t('nav.plan') },
                { href: '/journey', label: t('nav.myJourney') },
                { href: '/notices', label: t('nav.notices') },
                { href: '/accessibility', label: t('nav.accessibility') },
                { href: '/help', label: t('shell.footer.helpCentre') },
              ]}
            />
            <Column
              title={t('footer.company')}
              links={[
                { href: '/corporate', label: t('nav.corporate') },
                { href: '/corporate/leadership', label: t('corporatePages.nav.leadership') },
                { href: '/corporate/network', label: t('home.network.eyebrow') },
              ]}
            />
            <Column
              title={t('shell.footer.transparency')}
              links={[
                { href: '/about-this-prototype', label: t('footer.about') },
                { href: '/privacy', label: t('footer.privacy') },
                { href: '/terms', label: t('footer.terms') },
                { href: '/accessibility', label: t('footer.accessibility') },
                { href: '/credits', label: t('shell.footer.photoCredits') },
                { href: '/design-system', label: t('footer.designSystem') },
              ]}
            />
            {/* Polish X3: on phones and small tablets (two or three auto-filled columns of 9rem) the
                contacts take the grid's whole width, so the e-mail address is one line (it wrapped as
                "info@ / malaysiaairports.com.m / y" in a 163 px column at 390 px). Elsewhere it
                breaks only at its seams (`AddressText`). */}
            <div className="min-w-0 max-md:col-span-full">
              <h2 className="type-eyebrow mb-4 text-ink">{t('shell.footer.contactsTitle')}</h2>
              <ul className="type-body-sm flex flex-col gap-2.5">
                {contacts.map((contact) => (
                  <li key={contact.value} className="min-w-0">
                    <span className="type-caption block text-ink-2">{pick(contact.label, lang)}</span>
                    {/* Round 4: a long address breaks after a dot or an @, never mid-word (it used break-all).
                        Polish X3: `AddressText`, the site's one rule for addresses (after "@" and "/",
                        before ".com.my", never inside a word); a phone number is left as it is. */}
                    <a href={contact.href} className="link inline-flex min-h-8 flex-wrap items-center text-ink touch:min-h-11">
                      {contact.href?.startsWith('tel:') ? contact.value : <AddressText value={contact.value} />}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="type-caption mt-3 text-ink-2">{t('shell.footer.contactsNote')}</p>
            </div>
          </div>
        </div>

        <div className="type-caption mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-[rgb(255_255_255/0.1)] pt-6 text-ink-2">
          <p className="min-w-0 flex-1 basis-80">
            {/* Round 10: the trademark line names the owner of the logo now shown (it says more than `footer.rights`).
                Round 14 (spec 8.3): then the airline and shop logos' owners (the credits page has the detail). */}
            {t('footer.disclaimer')} {t('footer.trademark')} {t('footer.logoTrademarks')}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <LanguageSwitch variant="plain" />
            <a href="#main" className={LINK}>
              <Icon name="arrow-up" size="sm" className="mr-1" />
              {t('shell.footer.backToTop')}
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
