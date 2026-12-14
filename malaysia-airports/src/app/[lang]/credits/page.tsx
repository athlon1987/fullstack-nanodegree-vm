import type { CSSProperties, ReactNode } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { lang as routeLang } from 'next/root-params';
import { IMAGES, imagesByGroup, IMAGE_COUNT, type ImageGroup, type SiteImage } from '@/content/images';
import { ALL_VIDEOS, VIDEOS, type SiteVideo } from '@/content/videos';
import { LEADERS, LEADERSHIP_PORTRAITS, LEADERSHIP_RETRIEVED } from '@/content/leadership';
import { formatPartialDate } from '@/components/corporate/corporate-data.server';
import { getT, toLang, type Lang, type Translator } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { nodeLabel, siteNode } from '@/lib/nav/site-tree';
import { languageAlternates } from '@/lib/seo/metadata';
import { creditAnchor, creditsGroupAnchor } from '@/components/common/credit-anchor';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { OpenOnHash } from '@/components/help/open-on-hash';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { MahbLogo } from '@/components/art/mahb-logo';
import { getAirlineLogos, getBrandLogos, type LogoRecord } from '@/content/logos';
import { logoCreditParts } from '@/lib/logos/credits';
import { BOXES, fitPercent } from '@/lib/logos/fit';
import { srcOf } from '@/lib/logos/marks';
import { cn } from '@/lib/cn';
import { LEADERSHIP_GROUP, creditPageGroups, portraitSlug } from './credit-groups.server';

/** Where the logo was traced from (round 10), and the licence of the map's coastlines. */
const MAHB_LOGO_FILE = 'https://www.malaysiaairports.com.my/Logo.png';
const NATURAL_EARTH_TERMS = 'https://www.naturalearthdata.com/about/terms-of-use/';
/** The licence of the site's typeface (round 14, spec 8.3); its text ships beside the font file (`src/fonts/OFL-Inter.txt`). */
const OFL_URL = 'https://openfontlicense.org';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/credits'), title: nodeLabel('credits', t), description: t('creditsPages.metaDescription') };
}

/**
 * The photographs' closed groups (round 15, spec 3.32): the manifest's 12 groups by place, joined where a
 * place has one or two photographs so the page opens on few rows; each manifest group keeps its heading
 * inside. A group the manifest adds later gets a row of its own.
 */
const PHOTO_SECTIONS: readonly { id: string; groups: readonly ImageGroup[]; labelKey: TKey }[] = [
  { id: 'klia', groups: ['klia', 'klia2', 'aircraft', 'rail'], labelKey: 'creditsPages.r15.sections.klia' },
  { id: 'penang', groups: ['penang'], labelKey: 'creditsPages.groups.penang' },
  { id: 'sabah', groups: ['sabah'], labelKey: 'creditsPages.groups.sabah' },
  { id: 'langkawi', groups: ['langkawi'], labelKey: 'creditsPages.groups.langkawi' },
  { id: 'kuching', groups: ['kuching'], labelKey: 'creditsPages.groups.kuching' },
  { id: 'peninsula', groups: ['kualaLumpur', 'peninsula'], labelKey: 'creditsPages.r15.sections.peninsula' },
  { id: 'food', groups: ['food', 'travel'], labelKey: 'creditsPages.r15.sections.food' },
];

/**
 * One closed group (round 15, spec 3.32): its heading and count on one line ("Penang · 8 photographs"),
 * a native disclosure (found by find-in-page, working without JavaScript), the full credits inside.
 * The summary holds the group's h2, so the page reads as a list of headings at a glance.
 */
function CreditsGroup({ id, title, count, level = 2, children, className, ...rest }: { id: string; title: string; count?: string; level?: 2 | 3; children: ReactNode; className?: string; [data: `data-${string}`]: string }) {
  const Heading = `h${level}` as 'h2' | 'h3';
  return (
    <details id={id} className={cn('corp-disclosure credits-group', className)} data-credits-group="" {...rest}>
      <summary>
        {/* The dot between the heading and its count is drawn by CSS, with empty alternative text. */}
        <Heading className="credits-group-title">
          {title}
          {count ? (
            <>
              {' '}
              <span className="credits-group-count">{count}</span>
            </>
          ) : null}
        </Heading>
        <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="corp-disclosure-icon" />
        <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="corp-disclosure-icon" />
      </summary>
      <div className="corp-disclosure-body credits-group-body">{children}</div>
    </details>
  );
}

/**
 * Photo and video credits (round 15, spec 3.32, PG-31; HO-8). A short note on whose photographs these
 * are; the Malaysia Airports name and logo; map data; then every group closed behind its heading and
 * count (the photographs by place, the leadership portraits, the clips, the airline and shop logos, how
 * to reuse the photographs), each asset with its own anchor (`creditAnchor(id)`, so a page's credits line
 * can point at it and find-in-page finds it); a closed group for each page that shows more than two
 * credited assets (`#for-{page}`), which that page's credits line links to; the typeface line. Every
 * licence text stays in the HTML. Static: everything comes from the manifests (`images.ts`, `videos.ts`,
 * `leadership.ts`, `logos.ts`), so a new photograph is credited without touching this page.
 */
export default async function CreditsPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const byGroup = imagesByGroup();
  const placed = new Set(PHOTO_SECTIONS.flatMap((section) => section.groups));
  const photoSections = [
    ...PHOTO_SECTIONS.map((section) => ({ ...section, groups: byGroup.filter((item) => section.groups.includes(item.group)) })),
    ...byGroup.filter((item) => !placed.has(item.group)).map((item) => ({ id: item.group, groups: [item], labelKey: `creditsPages.groups.${item.group}` as TKey })),
  ]
    .map((section) => ({ ...section, count: section.groups.reduce((sum, item) => sum + item.images.length, 0) }))
    .filter((section) => section.count > 0);
  const logoGroups = [
    { key: 'airlines', logos: getAirlineLogos() },
    { key: 'brands', logos: getBrandLogos() },
  ] as const;
  const logoCount = logoGroups.reduce((sum, group) => sum + group.logos.length, 0);
  const pageGroups = creditPageGroups();
  const [typefaceBefore, typefaceAfter = ''] = t('creditsPages.logos.typeface').split(t('creditsPages.logos.typefaceLicence'));
  const title = nodeLabel('credits', t);
  const describe = (id: string) => (id in VIDEOS ? VIDEOS[id as keyof typeof VIDEOS].alt[lang] : id in IMAGES ? IMAGES[id as keyof typeof IMAGES].alt[lang] : id);

  return (
    <Container className="corp-wrap legal-wrap">
      <CorporateTitle lang={lang} title={title} lead={IMAGE_COUNT > 0 ? t('creditsPages.r15.lead') : t('creditsPages.empty')} trail={[{ name: title, path: '/credits' }]} />
      {/* Round 10: the Malaysia Airports logo (client request 3) and the map's coastlines (request 1). */}
      <section aria-labelledby="credits-brand" className="corp-block credits-sources" data-block="credits-sources">
        <div className="credits-source">
          <h2 id="credits-brand" className="type-title-md text-ink">
            {t('creditsPages.sources.brandHeading')}
          </h2>
          <div className="credits-brand">
            <MahbLogo plate alt="" lazy plateClassName="rounded-md shadow-none ring-1 ring-line max-md:hidden" className="h-8" />
            <p className="type-body min-w-0 text-ink">
              {t('creditsPages.sources.brandBody')} {t('creditsPages.sources.brandFile')} <ExternalLink href={MAHB_LOGO_FILE}>{t('creditsPages.sources.brandFileLink')}</ExternalLink>
            </p>
          </div>
        </div>
        <div className="credits-source">
          <h2 className="type-title-md text-ink">{t('creditsPages.sources.mapHeading')}</h2>
          <p className="type-body credits-source-body text-ink">
            {t('creditsPages.sources.mapBody')} <ExternalLink href={NATURAL_EARTH_TERMS}>{t('creditsPages.sources.mapLink')}</ExternalLink>
          </p>
        </div>
      </section>

      <div className="corp-block legal-disclosures credits-groups" data-block="credits-groups">
        {photoSections.map((section) => (
          <CreditsGroup key={section.id} id={`credits-${section.id}`} title={t(section.labelKey)} count={t.count('creditsPages.count', section.count)}>
            {section.groups.map(({ group, images }) => (
              <div key={group} className="credits-subgroup" data-credits-subgroup={group}>
                {section.groups.length > 1 ? <h3 className="type-title-sm text-ink">{t(`creditsPages.groups.${group}`)}</h3> : null}
                <ul className="credits-items">
                  {images.map((image) => (
                    <CreditItem key={image.id} image={image} lang={lang} t={t} />
                  ))}
                </ul>
              </div>
            ))}
          </CreditsGroup>
        ))}

        {/* Round 11 (client request 1): the leadership portraits, Malaysia Airports' own photographs; also Leadership's page group. */}
        <CreditsGroup id={creditsGroupAnchor(LEADERSHIP_GROUP)} title={t('corporatePages.leadership.creditsTitle')} count={t.count('creditsPages.r15.portraits', LEADERSHIP_PORTRAITS.length)}>
          <p className="type-body text-ink-2">{t('corporatePages.leadership.creditsBody', { count: LEADERSHIP_PORTRAITS.length })}</p>
          <p className="type-body mt-2 text-ink-2">{t('corporatePages.leadership.creditsRetrieved', { date: formatPartialDate(LEADERSHIP_RETRIEVED, lang) })}</p>
          <ul className="credits-portraits">
            {LEADERSHIP_PORTRAITS.map((portrait) => {
              const name = LEADERS.find((leader) => leader.portrait?.src === portrait.src)?.name ?? '';
              return (
                <li key={portrait.src} id={creditAnchor(`portrait-${portraitSlug(portrait.src)}`)} className="credits-portrait">
                  <span className="font-semibold text-ink">{name}</span>
                  <span className="text-ink-2">
                    {t('corporatePages.leadership.photoCredit')} · <ExternalLink href={portrait.sourceUrl}>{t('corporatePages.leadership.creditsOriginal')}</ExternalLink>
                  </span>
                </li>
              );
            })}
          </ul>
        </CreditsGroup>

        {/* Round 11 (client request 2): the clips behind the key pages' heroes, credited as the photographs are. */}
        {ALL_VIDEOS.length > 0 ? (
          <CreditsGroup id="credits-videos" title={t('creditsPages.videos.heading')} count={t.count('creditsPages.videos.count', ALL_VIDEOS.length)}>
            <p className="type-body text-ink-2">{t('creditsPages.videos.lead')}</p>
            <ul className="credits-items">
              {ALL_VIDEOS.map((video) => (
                <VideoCreditItem key={video.id} video={video} lang={lang} t={t} />
              ))}
            </ul>
            <p className="type-body mt-3 text-ink-2">{t('creditsPages.videos.changesBody')}</p>
          </CreditsGroup>
        ) : null}

        {/* Round 14 (spec 8.3): the airline and shop marks, as trademarks, from the manifest. */}
        {logoCount > 0 ? (
          <CreditsGroup id="credits-logos" title={t('creditsPages.logos.heading')} count={t.count('creditsPages.logos.count', logoCount)} data-credits-logos="">
            <p className="type-body text-ink-2">{t('creditsPages.logos.intro')}</p>
            {logoGroups.map(({ key, logos }) =>
              logos.length > 0 ? (
                <div key={key} className="mt-6">
                  <h3 className="type-title-sm text-ink">{t(`creditsPages.logos.${key}`)}</h3>
                  <ul className="credits-logos">
                    {logos.map((logo) => (
                      <LogoCreditItem key={logo.id} logo={logo} lang={lang} />
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </CreditsGroup>
        ) : null}

        {IMAGE_COUNT > 0 ? (
          <CreditsGroup id="credits-reuse" title={t('creditsPages.reuse.heading')}>
            <p className="type-body text-ink">{t('creditsPages.reuse.body')}</p>
            <p className="type-body mt-3 text-ink">{t('creditsPages.reuse.changesBody')}</p>
            <p className="type-body mt-3 text-ink">{t('creditsPages.reuse.replace')}</p>
          </CreditsGroup>
        ) : null}
      </div>

      {/* HO-8: the pages that show more than two credited assets; each page's "Photo credits for this page ›" lands here. */}
      {pageGroups.length > 0 ? (
        <section aria-labelledby="credits-pages" className="corp-block" data-block="credits-pages">
          <h2 id="credits-pages" className="type-display-sm corp-block-title text-ink">
            {t('creditsPages.r15.pagesTitle')}
          </h2>
          <div className="legal-disclosures">
            {pageGroups.map((group) => (
              <CreditsGroup key={group.page} id={creditsGroupAnchor(group.page)} level={3} title={nodeLabel(group.node, t)} count={t.count('creditsPages.r15.pageCount', group.entries.length)} data-credits-page={group.page}>
                <ul className="credits-page-entries">
                  {group.entries.map((entry) => (
                    <li key={entry.id} data-credit-entry={entry.id}>
                      <a href={`#${creditAnchor(entry.id)}`} className="link text-ink">
                        {describe(entry.id)}
                      </a>
                      <span className="text-ink-2"> · {t('creditsPages.r15.entry', { author: entry.author, licence: entry.licence })}</span>
                    </li>
                  ))}
                </ul>
                <LocaleLink href={siteNode(group.node).path ?? '/'} className="link-action credits-page-open">
                  {nodeLabel(group.node, t)}
                  <Icon name="chevron-right" strokeWidth={2} className="size-4" />
                </LocaleLink>
              </CreditsGroup>
            ))}
          </div>
        </section>
      ) : null}

      {/* Round 14 (spec 8.3): the typeface line, last. */}
      <p data-credits-typeface="" data-block="credits-typeface" className="type-body credits-typeface text-ink-2">
        {typefaceBefore}
        <ExternalLink href={OFL_URL}>{t('creditsPages.logos.typefaceLicence')}</ExternalLink>
        {typefaceAfter}
      </p>
      <OpenOnHash prefixes={['credit-', 'credits-', 'for-']} />
    </Container>
  );
}

/**
 * A credit's facts (author, licence, changes): one column, each term above its value, in a narrow
 * column; two columns from 24rem (polish X3). The term is in the ink and medium weight, the value in
 * `ink-2`, so the pairs read as pairs.
 */
const CREDIT_FACTS = 'type-body-sm mt-2 grid grid-cols-1 gap-x-3 gap-y-1 text-ink-2 @min-[24rem]:grid-cols-[9rem_minmax(0,1fr)]';

function CreditItem({ image, lang, t }: { image: SiteImage; lang: Lang; t: Translator }) {
  const descriptionId = `credit-desc-${image.id}`;
  const { credit } = image;
  return (
    <li id={creditAnchor(image.id)} data-credit-asset={image.id} className="credits-item grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-line py-5 max-[20rem]:grid-cols-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
      {/* The description beside it says what the photo shows, so the thumbnail itself is decorative. */}
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt=""
        sizes="(min-width: 640px) 160px, 96px"
        placeholder="blur"
        blurDataURL={image.blurDataURL}
        className="aspect-[3/2] h-auto w-full rounded-md bg-page-subtle object-cover"
        style={{ objectPosition: `${image.focal.x * 100}% ${image.focal.y * 100}%` }}
      />
      {/* Polish X3 (WCAG 1.4.10): the terms sit beside their values only where the column has room
          (24rem); below that each term is above its value. Beside a 149 px term the values had
          14 px at 320 px, one letter a line. The term column is 9rem. Under 320 px (200 %
          zoom on a phone) the picture goes above the words (`max-[20rem]` on the item). */}
      <div className="@container min-w-0">
        <p id={descriptionId} className="type-body text-ink">
          {image.alt[lang]}
        </p>
        <dl className={CREDIT_FACTS}>
          <dt className="font-medium text-ink">{t('creditsPages.author')}</dt>
          <dd className="min-w-0 break-words">{credit.author}</dd>
          <dt className="font-medium text-ink">{t('creditsPages.licence')}</dt>
          <dd className="min-w-0">
            <ExternalLink href={credit.licenceUrl} aria-describedby={descriptionId}>
              {credit.licence}
            </ExternalLink>
          </dd>
          <dt className="font-medium text-ink">{t('creditsPages.changes')}</dt>
          <dd className="min-w-0">{t(credit.modified.startsWith('cropped') ? 'creditsPages.modified.cropped' : 'creditsPages.modified.resized')}</dd>
        </dl>
        <p className="type-body-sm mt-2">
          <ExternalLink href={credit.sourceUrl} aria-describedby={descriptionId}>
            {t('creditsPages.source')}
          </ExternalLink>
        </p>
      </div>
    </li>
  );
}

/** `75` seconds as `1:15`. */
function clock(seconds: number): string {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function VideoCreditItem({ video, lang, t }: { video: SiteVideo; lang: Lang; t: Translator }) {
  const descriptionId = `credit-desc-video-${video.id}`;
  const { credit } = video;
  // Round 13: the photograph a loop fades into ("KLIA and rimba"), credited in full with the photographs.
  const still = video.still ? IMAGES[video.still.image] : undefined;
  return (
    <li id={creditAnchor(video.id)} data-credit-asset={video.id} className="credits-item grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-line py-5 max-[20rem]:grid-cols-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
      {/* The clip's poster (its first frame); the description beside it says what it shows. */}
      <Image
        src={video.poster.src}
        width={video.poster.width}
        height={video.poster.height}
        alt=""
        sizes="(min-width: 640px) 160px, 96px"
        placeholder="blur"
        blurDataURL={video.poster.blurDataURL}
        className="aspect-[3/2] h-auto w-full rounded-md bg-page-subtle object-cover"
        style={{ objectPosition: `${video.focal.x * 100}% ${video.focal.y * 100}%` }}
      />
      <div className="@container min-w-0">
        <p id={descriptionId} className="type-body text-ink">
          {video.alt[lang]}
        </p>
        <dl className={CREDIT_FACTS}>
          <dt className="font-medium text-ink">{t('creditsPages.videos.author')}</dt>
          <dd className="min-w-0 break-words">{credit.author}</dd>
          <dt className="font-medium text-ink">{t('creditsPages.videos.licence')}</dt>
          <dd className="min-w-0">
            <ExternalLink href={credit.licenceUrl} aria-describedby={descriptionId}>
              {credit.licence}
            </ExternalLink>
          </dd>
          <dt className="font-medium text-ink">{t('creditsPages.videos.used')}</dt>
          <dd className="min-w-0">{t(video.loop === 'boomerang' ? 'creditsPages.videos.usedValueBoomerang' : 'creditsPages.videos.usedValue', { start: clock(credit.segment.start), end: clock(credit.segment.end) })}</dd>
          <dt className="font-medium text-ink">{t('creditsPages.videos.changes')}</dt>
          <dd className="min-w-0">{t(credit.modified.includes('cropped') ? 'creditsPages.videos.modified.cropped' : 'creditsPages.videos.modified.trimmed')}</dd>
          {still ? (
            <>
              <dt className="font-medium text-ink">{t('creditsPages.videos.still')}</dt>
              <dd className="min-w-0 break-words">{t('creditsPages.videos.stillValue', { author: still.credit.author, licence: still.credit.licence })}</dd>
            </>
          ) : null}
        </dl>
        <p className="type-body-sm mt-2">
          <ExternalLink href={credit.sourceUrl} aria-describedby={descriptionId}>
            {t('creditsPages.videos.source')}
          </ExternalLink>
        </p>
      </div>
    </li>
  );
}

/**
 * One mark's credit (spec 8.3): the mark as the site shows it (airlines in colour on the white
 * plate, shop marks in one ink or, where `mono` is false, in colour), then the line, its file page
 * linked. The thumbnail is decorative: the line names the brand.
 */
function LogoCreditItem({ logo, lang }: { logo: LogoRecord; lang: Lang }) {
  const { before, link, url, after } = logoCreditParts(logo, lang);
  const src = srcOf(logo.src);
  // The directory tile's optical size; a wordmark too wide for a tile still shows, at most 78 % wide.
  const width = fitPercent(logo.ratio, BOXES.tile)?.width ?? 78;
  return (
    <li id={creditAnchor(`logo-${logo.id}`)} data-logo-credit={logo.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-4 border-b border-line py-4 max-[20rem]:grid-cols-1 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-5">
      <span
        aria-hidden="true"
        className={cn(
          'grid aspect-[3/2] w-full place-items-center rounded-md border border-line forced-colors:border-[CanvasText]',
          logo.kind === 'airline' ? 'logo-plate' : 'bg-surface text-ink',
        )}
      >
        {logo.mono ? (
          <span className="relative block" style={{ width: `${width}%`, aspectRatio: `${logo.width} / ${logo.height}` }}>
            <span className="logo-ink absolute inset-0" style={{ '--logo-mask': `url(${src})` } as CSSProperties} />
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- a static SVG (spec 8.2: never next/image for SVG)
          <img src={src} alt="" width={logo.width} height={logo.height} loading="lazy" decoding="async" className="block h-auto" style={{ width: `${width}%` }} />
        )}
      </span>
      <p className="type-body-sm min-w-0 break-words text-ink-2">
        {before}
        <ExternalLink href={url}>{link}</ExternalLink>
        {after}
      </p>
    </li>
  );
}
