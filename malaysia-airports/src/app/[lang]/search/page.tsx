import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { Suspense } from 'react';
import { getT } from '@/lib/i18n';
import { SearchFallback, SearchResults } from '@/components/search/search-results';
import { UtilityTitle } from '@/components/shell/utility-title';
import { Container } from '@/components/ui/container';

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
    // No first-screen spacer (lead amendment L-1, V2-01): the footer follows the page at the normal gap.
    <Container className="pb-section">
      <div className="max-w-[52rem]">
        <UtilityTitle title={t('search.title')} />
        {/* The server HTML is the empty page itself, the field's box and the six quick links
            (`SearchFallback`). The column keeps that height (29.5 / 30 rem, the content's own, not
            the window's) while a query's results load, so the footer does not jump up and back. */}
        <div className="min-h-[29.5rem] md:min-h-[30rem]">
          <Suspense fallback={<SearchFallback />}>
            <SearchResults />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}
