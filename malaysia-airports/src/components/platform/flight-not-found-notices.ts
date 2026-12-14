import { en } from '@/lib/i18n/en';
import { ms } from '@/lib/i18n/ms';
import { createTranslator } from '@/lib/i18n/translate';

/**
 * HO-1 (V3-09): the small, self-contained 404 that the proxy sends for an unknown flight id
 * (`flightNotFoundHtml`, no app shell, no scripts) carries the two notices every page carries: the
 * concept banner ("Concept prototype, not an official Malaysia Airports website ›", to About this
 * prototype) first, and the footer's one legal paragraph (`data-legal`, the concept line and the
 * trademark credits, wording unchanged) last. Static text and a few bytes of style; nothing else.
 */
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function withSiteNotices(html: string, lang: 'en' | 'ms'): string {
  const t = createTranslator(lang, lang === 'ms' ? ms : en);
  const style = '<style>[data-concept-banner]{margin:-2rem -1rem 1.5rem;padding:.375rem 1rem;background:#0a1230;color:#fff;font-weight:500;font-size:.875rem}[data-concept-banner] a{color:inherit}[data-legal]{margin-top:2.5rem;font-size:.75rem}</style>';
  const banner = `<div data-concept-banner=""><a href="/${lang}/about-this-prototype">${escapeHtml(t('shell.prototypeMarker'))} ›</a></div>`;
  const legal = `<footer><p data-legal="">${escapeHtml(`${t('footer.disclaimer')} ${t('footer.trademark')} ${t('footer.logoTrademarks')}`)}</p></footer>`;
  return html.replace('</head>', `${style}</head>`).replace(/<body>/, `<body>${banner}`).replace('</body>', `${legal}</body>`);
}
