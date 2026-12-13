import { AddressText } from '@/components/common/address-text';
import { ExternalLink } from '@/components/common/external-link';
import { SourceNote } from '@/components/common/source-note';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';
import type { ContactView } from './help-views.server';
import { Reveal } from '@/lib/motion';

/**
 * Official contact channels with their scope, note and sources. Server-rendered. Round 14 (spec 4.4
 * grid 12): every contact the same size: the channel's name, the number or address (never clamped;
 * an e-mail address or a web address wraps anywhere rather than being cut) and the note in reserved
 * lines, the sources at the foot.
 */
export function ContactList({ contacts }: { contacts: readonly ContactView[] }) {
  return (
    <Reveal as="ul" stagger data-proportion="help-contacts" className="grid-uniform gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {contacts.map((contact) => (
        <li key={contact.id} className="flex min-w-0 gap-4 rounded-xl border border-line bg-surface p-5 shadow-sm">
          <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
            <Icon name={contact.kind} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <p className={cn('type-caption text-ink-2', CONTACT_SLOTS.label)}>{contact.label}</p>
            <p className={cn('type-title-sm mt-0.5 [overflow-wrap:anywhere] text-ink', CONTACT_SLOTS.value)}>
              {contact.href?.startsWith('https:') ? (
                <ExternalLink href={contact.href}>
                  <AddressText value={contact.value} />
                </ExternalLink>
              ) : contact.href ? (
                <a href={contact.href} className="link">
                  {contact.href.startsWith('mailto:') ? <AddressText value={contact.value} /> : contact.value}
                </a>
              ) : (
                contact.value
              )}
            </p>
            {/* Polish X3 (spec 4.2 item 2: never an empty gap): a contact without a note says so in the
                site's "not published" style, so its reserved lines are not blank beside a neighbour's note. */}
            <p className={cn('type-body-sm mt-1 text-ink-2', CONTACT_SLOTS.note)}>
              {contact.note ?? (
                <span data-not-published="" className="inline-flex items-start gap-1.5 font-medium">
                  <Icon name="circle-dashed" size="sm" className="mt-0.5 shrink-0" />
                  {contact.noteMissing}
                </span>
              )}
            </p>
            <SourceNote sources={contact.sources} className="mt-auto pt-1" />
          </div>
        </li>
      ))}
    </Reveal>
  );
}

/** Reservations in lines (spec 4.2), measured in English and Malay at 320, 390 and 1440 px (fix log, A6). */
const CONTACT_SLOTS = { label: 'slot-2', value: 'slot-2', note: 'slot-4 min-[24rem]:slot-3' };

/**
 * A compact "Call Malaysia Airports" row for the top of Help (D-15): the published phone lines as
 * labelled `tel:` links, so a verified number is one tap away on a phone. Server-rendered.
 */
export function CallRow({ contacts, title, allLabel, max = 2, layout = 'row' }: { contacts: readonly ContactView[]; title: string; allLabel: string; max?: number; layout?: 'row' | 'card' }) {
  const phones = contacts.filter((contact) => contact.kind === 'phone' && contact.href?.startsWith('tel:')).slice(0, max);
  if (phones.length === 0) return null;
  const card = layout === 'card';
  return (
    // Polish (critique-redesign2 item 3): `card` is the help centre's key answer in the band's right
    // column, the call lines stacked on smoky glass.
    <section aria-labelledby="help-call-title" className={cn('flex flex-col gap-2', card && 'glass-dark gap-3 rounded-3xl p-5 sm:p-6')}>
      {/* Polish X3: in the help centre's band (`card`), the page's one section-heading step (24 px). */}
      <h2 id="help-call-title" className={cn('text-ink', card ? 'type-display-sm' : 'type-title-sm')}>
        {title}
      </h2>
      <ul className={cn('flex gap-2', card ? 'flex-col items-start' : 'flex-wrap')}>
        {phones.map((phone) => (
          <li key={phone.id} className="min-w-0">
            <a
              href={phone.href}
              className="type-body-sm inline-flex min-h-11 max-w-full items-center gap-2.5 rounded-pill border border-line-control bg-surface py-1.5 pr-4 pl-1.5 text-ink shadow-xs transition-colors duration-fast hover:border-ink"
            >
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold text-on-gold">
                <Icon name="phone" size="sm" />
              </span>
              <span className="min-w-0">
                <span className="tabular font-semibold">{phone.value}</span>
                <span className="text-ink-2"> · {phone.label}</span>
              </span>
            </a>
          </li>
        ))}
        <li className="flex items-center">
          <a href="#contacts" className="link type-body-sm inline-flex min-h-11 items-center px-1 text-ink">
            {allLabel}
          </a>
        </li>
      </ul>
    </section>
  );
}
