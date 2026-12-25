'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, type MouseEvent } from 'react';
import { LANGS } from '@/content/values';
import type { Lang } from '@/content/types';
import { cn } from '@/lib/cn';
import { useLang, useT } from '@/lib/i18n/client';
import { switchLocalePath } from '@/lib/locale';
import { Icon } from '@/components/ui/icon';
import { closeOverlay } from './overlay-store';

export interface LanguageSwitchProps {
  /**
   * `banner`: EN | BM at the right end of the concept banner (on midnight); phones show only the
   * other language (round 15, spec 2.1). `other`: one row naming the other language, for the phone
   * Menu (spec 2.6). `inline`: EN | BM on midnight. `block`: two large buttons. `plain`: text links
   * for the footer.
   */
  variant?: 'banner' | 'other' | 'inline' | 'block' | 'plain';
  className?: string;
}

/** Remember the choice for the `/` redirect in `src/proxy.ts`. */
function rememberLanguage(lang: Lang): void {
  // Secure on https (the site's only cookie; plain http only in local development).
  const secure = window.location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `lang=${lang}; path=/; max-age=31536000; samesite=lax${secure}`;
}

function Links({ variant, pathname, className }: LanguageSwitchProps & { pathname: string | null }) {
  const t = useT();
  const current = useLang();
  const router = useRouter();
  const names: Record<Lang, string> = { en: t('nav.switchToEnglish'), ms: t('nav.switchToMalay') };

  const onClick = (lang: Lang) => (event: MouseEvent<HTMLAnchorElement>) => {
    rememberLanguage(lang);
    closeOverlay();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    // Keep the query string and the hash: the same page, in the other language.
    event.preventDefault();
    router.push(`${switchLocalePath(window.location.pathname, lang)}${window.location.search}${window.location.hash}`);
  };

  if (variant === 'other') {
    // The phone Menu's language row (spec 2.6): the language that is not current, in its own words.
    const other = LANGS.find((lang) => lang !== current) ?? current;
    return (
      <Link
        href={pathname ? switchLocalePath(pathname, other) : `/${other}`}
        hrefLang={other}
        lang={other}
        onClick={onClick(other)}
        className={cn('flex h-12 w-full items-center gap-2.5 text-[1.0625rem] font-medium text-ink transition-colors duration-fast hover:text-primary-ink', className)}
      >
        <Icon name="languages" size="md" strokeWidth={1.75} className="text-ink-2" />
        {names[other]}
      </Link>
    );
  }

  const inline = variant === 'inline' || variant === 'banner';
  return (
    <div
      role="group"
      aria-label={t('nav.languageLabel')}
      className={cn(variant === 'block' ? 'grid grid-cols-2 gap-2' : variant === 'plain' ? 'inline-flex items-center gap-4' : 'inline-flex items-center gap-1', className)}
    >
      {LANGS.map((lang) => {
        const active = lang === current;
        return (
          <Link
            key={lang}
            href={pathname ? switchLocalePath(pathname, lang) : `/${lang}`}
            hrefLang={lang}
            lang={lang}
            aria-current={active ? 'true' : undefined}
            aria-label={inline ? `${t(`shell.langShort.${lang}`)}: ${names[lang]}` : active ? names[lang] : t('shell.languageSwitch', { language: names[lang] })}
            onClick={onClick(lang)}
            className={
              variant === 'block'
                ? cn(
                    'flex min-h-12 items-center justify-center gap-2 rounded-pill border px-3 text-base font-semibold transition-colors duration-fast',
                    active ? 'border-ink bg-ink text-page shadow-sm' : 'border-line-control bg-surface text-ink hover:border-ink',
                  )
                : variant === 'plain'
                  ? cn(
                      // Round 15 (spec 2.7, the mockups' footer): both names in 14 px ink, the current one underlined.
                      'inline-flex min-h-6 items-center rounded-sm text-ink underline underline-offset-4 transition-colors duration-fast',
                      active ? 'decoration-current' : 'decoration-transparent hover:decoration-current',
                    )
                  : cn(
                      // The mockups' banner switch: the current language a white pill, the other plain.
                      // Round 16: the header's switch, 12 px; the current language in ink, the other grey.
                      'inline-flex h-8 min-w-7 items-center justify-center rounded-pill px-1.5 text-xs leading-none font-medium transition-colors duration-fast',
                      active ? 'text-ink' : 'text-ink-3 hover:text-ink',
                      // Phones: only the language to switch to (spec 2.1, "BM").
                      variant === 'banner' && active && 'max-md:hidden',
                    )
            }
          >
            {inline ? t(`shell.langShort.${lang}`) : names[lang]}
          </Link>
        );
      })}
    </div>
  );
}

function LinksForPath(props: LanguageSwitchProps) {
  return <Links {...props} pathname={usePathname()} />;
}

/**
 * English / Bahasa Malaysia. Switches to the same page in the other language (query string and
 * hash included) and remembers the choice in a cookie for the next visit to `/`.
 */
export function LanguageSwitch({ variant = 'inline', className }: LanguageSwitchProps) {
  return (
    // `usePathname` suspends on routes with params that are not prerendered: until it resolves the
    // links point at the other language's home page (the click handler still keeps the page).
    <Suspense fallback={<Links variant={variant} className={className} pathname={null} />}>
      <LinksForPath variant={variant} className={className} />
    </Suspense>
  );
}
