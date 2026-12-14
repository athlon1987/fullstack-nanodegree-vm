import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';

/**
 * Round 15 (spec 3.26): a closed list on a corporate page ("13 earlier, 1992 to 2025", "Privatisation
 * details", "Group companies (5)"): a native disclosure, closed at every width (no page shows more
 * on desktop than on the phone, BU-1), found by find-in-page, working without JavaScript.
 */
export function CorporateDisclosure({ id, summary, children, className }: { id?: string; summary: ReactNode; children: ReactNode; className?: string }) {
  return (
    <details id={id} className={cn('corp-disclosure', className)} data-corp-disclosure="">
      <summary>
        <span className="min-w-0">{summary}</span>
        <Icon name="plus" size="md" strokeWidth={2} data-when="closed" className="corp-disclosure-icon" />
        <Icon name="minus" size="md" strokeWidth={2} data-when="open" className="corp-disclosure-icon" />
      </summary>
      <div className="corp-disclosure-body">{children}</div>
    </details>
  );
}
