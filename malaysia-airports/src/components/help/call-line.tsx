import { LocaleLink } from '@/components/common/locale-link';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';

export interface CallLineProps {
  /** `contacts` on the help centre (other pages and the search link to `/help#contacts`). */
  id?: string;
  /** "Call Malaysia Airports", or "Still need help? Call Malaysia Airports" on a topic. */
  label: string;
  /** The group line as written ("+60 3 8777 0000"). */
  phone: string;
  /** Its `tel:` address. */
  tel: string;
  /** "All contacts": the one contact page. */
  allLabel: string;
  /** `data-block` name for the budget script; `null` when the row belongs to the block around it. */
  block?: string | null;
  className?: string;
}

/**
 * Round 15 (spec 3.14 block 4, 3.15; mockup help-*): the one contact row of the help centre and
 * the one exit row of every help topic: the group line as a tap-to-call link and "All contacts ›"
 * to Contact Malaysia Airports, so a reader whose question was not answered is never at a dead end.
 */
export function CallLine({ id, label, phone, tel, allLabel, block = 'contact-row', className }: CallLineProps) {
  return (
    <p id={id} className={cn('help-call', className)} data-block={block ?? undefined}>
      <Icon name="phone" strokeWidth={1.75} className="help-call-icon" />
      <span className="min-w-0">
        {label}{' '}
        <a href={tel} className="help-call-number tabular">
          {phone}
        </a>
      </span>
      <LocaleLink href="/help/contact" className="help-call-all">
        {allLabel}
        <Icon name="chevron-right" strokeWidth={2} className="size-4" />
      </LocaleLink>
    </p>
  );
}
