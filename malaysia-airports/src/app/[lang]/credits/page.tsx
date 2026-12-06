import type { Metadata } from 'next';
import Image from 'next/image';
import { lang as routeLang } from 'next/root-params';
import { IMAGES, imagesByGroup, IMAGE_COUNT, type SiteImage } from '@/content/images';
import { ALL_VIDEOS, type SiteVideo } from '@/content/videos';
import { LEADERS, LEADERSHIP_PORTRAITS, LEADERSHIP_RETRIEVED } from '@/content/leadership';
import { formatPartialDate } from '@/components/corporate/corporate-data.server';
import { getT, toLang, type Lang, type Translator } from '@/lib/i18n';
import { languageAlternates } from '@/lib/seo/metadata';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { ExternalLink } from '@/components/common/external-link';
import { PageHeader } from '@/components/common/page-header';
import { Callout } from '@/components/ui/callout';
import { Container } from '@/components/ui/container';
import { MahbLogo } from '@/components/art/mahb-logo';

/** Where the logo was traced from (round 10), and the licence of the map's coastlines. */
const MAHB_LOGO_FILE = 'https://www.malaysiaairports.com.my/Logo.png';
const NATURAL_EARTH_TERMS = 'https://www.naturalearthdata.com/about/terms-of-use/';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/credits'), title: t('creditsPages.title'), description: t('creditsPages.metaDescription') };
}

/**
 * Photo credits: every photograph the site uses, with a thumbnail, the photographer, the licence
 * (linked), the original on Wikimedia Commons and what we changed. Round 10: first, whose the
 * Malaysia Airports name and logo are and where the logo file came from, and the map data. Static: everything comes from
 * `src/content/images.ts`, so the page is fully in the static shell (no clock, no Suspense).
 */
export default async function CreditsPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const groups = imagesByGroup();

  return (
    <>
      <PageHeader
        title={t('creditsPages.title')}
        lead={IMAGE_COUNT > 0 ? t('creditsPages.lead') : t('creditsPages.empty')}
        meta={IMAGE_COUNT > 0 ? <p className="type-body-sm text-ink-2">{t.count('creditsPages.count', IMAGE_COUNT)}</p> : undefined}
        breadcrumbs={<Breadcrumbs items={[{ label: t('creditsPages.title') }]} />}
      />
      <Container className="flex flex-col gap-12 pb-section">
        {/* While the library is empty (images.ts STATUS) the lead says so and nothing else is shown. */}
        {IMAGE_COUNT > 0 ? <Callout className="max-w-reading">{t('creditsPages.notOfficial')}</Callout> : null}

        {/* Round 10: the Malaysia Airports logo (client request 3) and the map's coastlines (request 1). */}
        <section aria-labelledby="credits-sources" className="grid max-w-wide gap-x-10 gap-y-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h2 id="credits-sources" className="type-title-md text-ink">
              {t('creditsPages.sources.brandHeading')}
            </h2>
            <div className="mt-4 flex items-center gap-6 border-t border-line pt-5">
              <MahbLogo plate alt="" lazy plateClassName="rounded-md shadow-none ring-1 ring-line" className="h-10" />
              <p className="type-body min-w-0 text-ink">{t('creditsPages.sources.brandBody')}</p>
            </div>
            <p className="type-body-sm mt-3 text-ink-2">
              {t('creditsPages.sources.brandFile')} <ExternalLink href={MAHB_LOGO_FILE}>{t('creditsPages.sources.brandFileLink')}</ExternalLink>
            </p>
          </div>
          <div className="min-w-0">
            <h2 className="type-title-md text-ink">{t('creditsPages.sources.mapHeading')}</h2>
            <p className="type-body mt-4 border-t border-line pt-5 text-ink">{t('creditsPages.sources.mapBody')}</p>
            <p className="type-body-sm mt-3">
              <ExternalLink href={NATURAL_EARTH_TERMS}>{t('creditsPages.sources.mapLink')}</ExternalLink>
            </p>
          </div>
        </section>

        {groups.map(({ group, images }) => (
          <section key={group} aria-labelledby={`credits-${group}`}>
            <h2 id={`credits-${group}`} className="type-title-md text-ink">
              {t(`creditsPages.groups.${group}`)}
            </h2>
            <ul className="mt-4 grid gap-x-10 lg:grid-cols-2">
              {images.map((image) => (
                <CreditItem key={image.id} image={image} lang={lang} t={t} />
              ))}
            </ul>
          </section>
        ))}

        {/* Round 11 (client request 1): the leadership portraits, Malaysia Airports' own photographs. */}
        <section aria-labelledby="credits-leadership" className="max-w-wide">
          <h2 id="credits-leadership" className="type-title-md text-ink">
            {t('corporatePages.leadership.creditsTitle')}
          </h2>
          <p className="type-body mt-3 max-w-reading text-ink-2">{t('corporatePages.leadership.creditsBody', { count: LEADERSHIP_PORTRAITS.length })}</p>
          <p className="type-body-sm mt-2 text-ink-2">{t('corporatePages.leadership.creditsRetrieved', { date: formatPartialDate(LEADERSHIP_RETRIEVED, lang) })}</p>
          <ul className="mt-4 grid gap-x-10 border-t border-line lg:grid-cols-2">
            {LEADERSHIP_PORTRAITS.map((portrait) => {
              const name = LEADERS.find((leader) => leader.portrait?.src === portrait.src)?.name ?? '';
              return (
                <li key={portrait.src} className="type-body-sm flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-line py-2.5">
                  <span className="min-w-0 font-semibold text-ink">{name}</span>
                  <span className="text-ink-2">
                    {t('corporatePages.leadership.photoCredit')} · <ExternalLink href={portrait.sourceUrl}>{t('corporatePages.leadership.creditsOriginal')}</ExternalLink>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Round 11 (client request 2): the clips behind the key pages' heroes, credited as the photographs are. */}
        {ALL_VIDEOS.length > 0 ? (
          <section aria-labelledby="credits-videos">
            <h2 id="credits-videos" className="type-title-md text-ink">
              {t('creditsPages.videos.heading')}
            </h2>
            <p className="type-body mt-3 max-w-reading text-ink-2">{t('creditsPages.videos.lead')}</p>
            <p className="type-body-sm mt-2 text-ink-2">{t.count('creditsPages.videos.count', ALL_VIDEOS.length)}</p>
            <ul className="mt-4 grid gap-x-10 lg:grid-cols-2">
              {ALL_VIDEOS.map((video) => (
                <VideoCreditItem key={video.id} video={video} lang={lang} t={t} />
              ))}
            </ul>
            <p className="type-body-sm mt-2 max-w-reading text-ink-2">{t('creditsPages.videos.changesBody')}</p>
          </section>
        ) : null}

        {IMAGE_COUNT > 0 ? (
          <section aria-labelledby="credits-reuse" className="max-w-reading">
            <h2 id="credits-reuse" className="type-title-md text-ink">
              {t('creditsPages.reuse.heading')}
            </h2>
            <p className="type-body mt-3 text-ink-2">{t('creditsPages.reuse.body')}</p>
            <p className="type-body mt-3 text-ink-2">{t('creditsPages.reuse.changesBody')}</p>
            <p className="type-body mt-3 text-ink-2">{t('creditsPages.reuse.replace')}</p>
          </section>
        ) : null}
      </Container>
    </>
  );
}

function CreditItem({ image, lang, t }: { image: SiteImage; lang: Lang; t: Translator }) {
  const descriptionId = `credit-${image.id}`;
  const { credit } = image;
  return (
    <li className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-line py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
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
      <div className="min-w-0">
        <p id={descriptionId} className="type-body text-ink">
          {image.alt[lang]}
        </p>
        <dl className="type-body-sm mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-ink-2">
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
  const descriptionId = `credit-video-${video.id}`;
  const { credit } = video;
  // Round 13: the photograph a loop fades into ("KLIA and rimba"), credited in full with the photographs.
  const still = video.still ? IMAGES[video.still.image] : undefined;
  return (
    <li className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-t border-line py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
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
      <div className="min-w-0">
        <p id={descriptionId} className="type-body text-ink">
          {video.alt[lang]}
        </p>
        <dl className="type-body-sm mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-ink-2">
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
