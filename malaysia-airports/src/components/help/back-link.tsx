import { LocaleLink } from '@/components/common/locale-link';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';

/**
 * Round 15 (spec 3.1 "Back link"): one "‹ {parent}" above the h1 of a third-level page (help topic,
 * guide, news article, accessibility statement), at both widths. Its accessible name says where it
 * goes ("Back to Help") and contains the visible word, so speech input that says "Help" still
 * finds it (WCAG 2.5.3).
 */
export function BackLink({ href, label, name, className }: { href: string; label: string; name: string; className?: string }) {
  return (
    <LocaleLink href={href} aria-label={name} className={cn('back-link', className)} data-back-link="">
      <Icon name="chevron-left" strokeWidth={2} className="size-4" />
      {label}
    </LocaleLink>
  );
}
