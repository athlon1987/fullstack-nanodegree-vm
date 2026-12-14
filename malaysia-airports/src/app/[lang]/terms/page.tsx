import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getDictionary, getT, toLang } from '@/lib/i18n';
import { LocaleLink } from '@/components/common/locale-link';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/terms'), title: t('corporatePages.terms.title'), description: t('corporatePages.terms.metaDescription') };
}

/**
 * Terms of use (round 15, spec 3.31, PG-30): the text unchanged, numbered; the card frame goes, so it
 * reads as a document (one column on the page colour, like the other documents).
 */
export default async function TermsPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const sections = Object.values(getDictionary(lang).corporatePages.terms.sections);

  return (
    <Container className="corp-wrap legal-wrap">
      <CorporateTitle lang={lang} title={t('corporatePages.terms.title')} lead={t('corporatePages.terms.lead')} trail={[{ name: t('corporatePages.terms.title'), path: '/terms' }]}>
        <p className="type-body-sm legal-updated text-ink-2">{t('corporatePages.terms.updated')}</p>
      </CorporateTitle>
      <ol className="legal-terms" data-block="terms">
        {sections.map((section, index) => (
          <li key={section.title} className="legal-term">
            <span aria-hidden="true" className="legal-term-number tabular">
              {index + 1}
            </span>
            <div className="min-w-0">
              <h2 className="type-title-lg text-ink">{section.title}</h2>
              <p className="type-body mt-2 text-ink">{section.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="legal-links">
        <LocaleLink href="/privacy" className="link-action">
          {t('corporatePages.terms.privacyAction')}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
        <LocaleLink href="/about-this-prototype" className="link-action">
          {t('corporatePages.terms.aboutAction')}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      </p>
    </Container>
  );
}
