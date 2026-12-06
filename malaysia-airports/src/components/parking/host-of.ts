/** The site a link goes to, for its label ("airports.malaysiaairports.com.my"). Round 13, item 5. */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
