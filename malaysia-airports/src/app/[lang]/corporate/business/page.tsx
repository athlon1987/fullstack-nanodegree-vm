import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { CORPORATE_LINKS } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { nodeLabel } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { PageSources } from '@/components/corporate/page-sources';
import { resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { Container } from '@/components/ui/container';
import { Icon, type IconName } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/business'), title: nodeLabel('corp.business', t), description: t('corporatePages.business.metaDescription') };
}

type AreaId = 'procurement' | 'commercial' | 'advertising' | 'airlines' | 'cargo' | 'aeropolis' | 'consultancy';

const AREAS: readonly { id: AreaId; icon: IconName }[] = [
  { id: 'procurement', icon: 'stamp' },
  { id: 'commercial', icon: 'shopping-bag' },
  { id: 'advertising', icon: 'megaphone' },
  { id: 'airlines', icon: 'plane-takeoff' },
  { id: 'cargo', icon: 'package-search' },
  { id: 'aeropolis', icon: 'sun' },
  { id: 'consultancy', icon: 'compass' },
];

/**
 * Business with us (round 15, spec 3.26): the fake-vendor warning in two lines; the 7 lines of
 * business as equal tiles (title, one line); "Start a conversation: Contact Malaysia Airports ›".
 * Gone: the 7 "Dedicated channel: Not published" rows and the 2 "Nothing further" entries (nothing
 * a reader could act on; every gap is listed on About this prototype), the facts repeated from
 * About, Leadership and Sustainability (each is on its own page), the contact cards (the one
 * contact page holds them) and the disclaimer card.
 */
export default async function CorporateBusinessPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.business', t);
  const scamSources = resolveCorporateSources(CORPORATE_LINKS.corporateScamAlert.sources);

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.business.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/business' }]} />
      <div className="corp-warning" role="note" data-block="vendor-warning">
        <Icon name="triangle-alert" strokeWidth={2} className="corp-warning-icon" />
        <p className="min-w-0">
          <strong className="font-semibold text-ink">{t('corporatePages.business.scamTitle')}.</strong> {t('corporatePages.round15.vendorCheck')}{' '}
          <ExternalLink href={CORPORATE_LINKS.corporateScamAlert.url}>{t('corporatePages.business.scamAction')}</ExternalLink>
        </p>
      </div>
      <section aria-labelledby="areas-title" className="corp-block corp-areas-block" data-block="business-areas">
        <h2 id="areas-title" className="sr-only">
          {title}
        </h2>
        <ul className="corp-areas">
          {AREAS.map((area) => (
            <li key={area.id} id={area.id} className="corp-area" data-area={area.id}>
              <Icon name={area.icon} strokeWidth={1.75} className="corp-area-icon" />
              <h3 className="type-title-md text-ink">{t(`corporatePages.business.areas.${area.id}.title` as TKey)}</h3>
              <p className="type-body mt-1 text-ink-2">{t(`corporatePages.business.areas.${area.id}.body` as TKey)}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="corp-cta" data-block="start-conversation">
        <span className="font-semibold text-ink">{t('corporatePages.round15.startConversation')}</span>{' '}
        <LocaleLink href="/help/contact" className="link-action">
          {nodeLabel('contact', t)}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      </p>
      <PageSources t={t} className="corp-sources" groups={[sourcesGroup(undefined, [{ label: t('corporatePages.business.scamTitle'), sources: scamSources }])]} />
    </Container>
  );
}
