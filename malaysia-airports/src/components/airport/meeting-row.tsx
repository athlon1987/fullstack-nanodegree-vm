import type { MouseEventHandler } from 'react';
import { cn } from '@/lib/cn';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';

/**
 * Round 15 (spec 2.4 LN-2, 3.3 block 3; mockups kul, transport-sections): the one-line "Meeting
 * someone at KLIA ›" row under an airport's tiles, on the hub and in the Sections panel alike (both
 * from `airportNav(slug).meeting`). A card the width of the grid, an icon, the label, a chevron; the
 * whole row is the link. In the desktop Sections flyout it is drawn as a plain link at the top
 * right (`.sections-panel` rules in `styles/r15-b.css`). Server- and client-safe (no hooks).
 */
export function MeetingRow({ href, label, current = false, onClick, className }: { href: string; label: string; current?: boolean; onClick?: MouseEventHandler<HTMLAnchorElement>; className?: string }) {
  return (
    <LocaleLink href={href} aria-current={current ? 'page' : undefined} onClick={onClick} data-meeting-row="" className={cn('hub-row-link', className)}>
      <Icon name="users" strokeWidth={1.75} className="hub-row-link-icon size-5" />
      <span className="hub-row-link-label">{label}</span>
      <Icon name="chevron-right" strokeWidth={2} className="hub-row-link-chevron size-[1.125rem]" />
    </LocaleLink>
  );
}
