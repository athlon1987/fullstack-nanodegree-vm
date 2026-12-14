import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { Suspense } from 'react';
import { getT } from '@/lib/i18n';
import { SearchResults } from '@/components/search/search-results';
import { UtilityTitle } from '@/components/shell/utility-title';
import { Container } from '@/components/ui/container';
import { Skeleton } from '@/components/ui/skeleton';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(await routeLang());
  return { alternates: languageAlternates(await routeLang(), '/search'), title: t('search.title'), description: t('search.pageLead') };
}

/**
 * Search (round 15, spec 3.21): the h1 "Search", the field, and, while it is empty, the search
 * palette's six quick links ("Ask the concierge" first); typing lists results grouped as in the
 * palette, flight results under one Demo tag with the demonstration footnote only while flights are
 * listed. No lead, no breadcrumb and no "‹ Home" (the logo, the bar and the footer's breadcrumb
 * carry it). The page is static: the query (`?q=`) is read on the client inside the Suspense
 * boundary, and the documents are fetched from `/[lang]/search/index.json`.
 */
export default async function SearchPage() {
  const t = getT(await routeLang());
  return (
    // On phones the page fills the window below the banner and header (5.5rem), so the folded footer
    // starts below the first screen: with only the field and the six quick links the page ended at
    // 727 px and the footer's closed headings counted as first-screen choices (BU-2, 20 of 15; A8).
    <Container className="pb-section max-md:min-h-[calc(100svh-5.5rem)]">
      <div className="max-w-[52rem]">
        <UtilityTitle title={t('search.title')} />
        {/* The results arrive after the index loads; the column reserves most of a screen, so the
            footer is never in the first view and is not pushed down while the visitor watches. */}
        <div className="min-h-[60vh]">
          <Suspense
            fallback={
              // The same box as the field, so nothing moves when it arrives.
              <Skeleton className="h-14 w-full rounded-pill sm:h-16" />
            }
          >
            <SearchResults />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}
