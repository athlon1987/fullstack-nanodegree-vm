'use client';

/**
 * Runs an inline script while the HTML is parsed (next16-notes, section 4): `text/javascript` in
 * the server HTML, `text/plain` when React renders it in the browser (a client navigation), so React
 * never creates an executable script element after hydration and does not warn about one. Use it
 * only with the hashed strings of `src/lib/inline-scripts.ts` (the report-only CSP lists them).
 */
export function InlineScript({ code }: { code: string }) {
  return <script suppressHydrationWarning type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} dangerouslySetInnerHTML={{ __html: code }} />;
}
