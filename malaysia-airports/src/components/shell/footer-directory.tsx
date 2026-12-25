import { cn } from '@/lib/cn';
import type { FooterColumnModel, NavLink } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { DisplaySettingsLink, FOOTER_LINK, FooterMeetingRow, FooterSectionLink } from './footer-links';

/** How a row is sized in each rendering: flex rows, and the external link's inline row (its arrow stays with its last word). */
interface RowSize {
  row: string;
  inline: string;
}

// A row never outgrows its column: at 200 % device text one long Malay word ("kebolehcapaian") is wider
// than a desktop column and breaks inside itself as a last resort (I2: it pushed the page 2 px sideways).
const COLUMN_ROW: RowSize = { row: 'inline-flex max-w-full min-h-6 items-center py-0.5 [overflow-wrap:anywhere] touch:min-h-11', inline: 'inline-block max-w-full py-0.5 [overflow-wrap:anywhere] touch:py-3' };
const FOLDED_ROW: RowSize = { row: 'inline-flex min-h-11 items-center py-1', inline: 'inline-block py-2.5' };

/**
 * One entry of a column, server-rendered as a plain link (NV-T7). The few that depend on the
 * browser are small client parts: a section link and the Meeting row follow the remembered airport
 * after hydration; Display settings opens the panel in place. The official site opens in a new tab.
 */
function FooterItem({ link, size }: { link: NavLink; size: RowSize }) {
  if (link.node === 'meeting') return <FooterMeetingRow rowClass={size.row} />;
  const className = cn(FOOTER_LINK, size.row);
  let content;
  if (link.external) {
    content = (
      <ExternalLink href={link.href} variant="plain" className={cn(FOOTER_LINK, size.inline)}>
        {link.label}
      </ExternalLink>
    );
  } else if (link.section) {
    content = <FooterSectionLink section={link.section} href={link.href} label={link.label} className={className} />;
  } else if (link.node === 'display-settings') {
    content = <DisplaySettingsLink href={link.href} label={link.label} className={className} />;
  } else {
    content = (
      <LocaleLink href={link.href} className={className}>
        {link.label}
      </LocaleLink>
    );
  }
  return <li className="flex">{content}</li>;
}

/**
 * Round 15 (spec 2.7, NV-5): the footer's directory, every page type and the index that lists the
 * rest, in two renderings of the same site-tree data (`footerModel`, network links). From 48rem,
 * six open columns; below, six `<details>` (closed, so the phone footer stays short) holding the
 * same lists. CSS shows one and `display: none`s the other, so exactly one is in the accessibility
 * tree; closed `<details>` content is still found by find-in-page, and nothing collapses after
 * hydration. Server-rendered: the airport links swap in place after hydration (`FooterSectionLink`,
 * `FooterMeetingRow`) under the menus' network rule, so no footer link leads to a page the
 * remembered airport does not offer.
 */
export function FooterDirectory({ columns, label }: { columns: readonly FooterColumnModel[]; label: string }) {
  return (
    <>
      <nav aria-label={label} data-footer-directory="columns" className="max-md:hidden">
        <div className="footer-columns grid">
          {columns.map((column) => (
            <div key={column.id} className="min-w-0">
              <h2 id={`footer-column-${column.id}`} className="mb-2.5 text-xs leading-4 font-semibold text-ink">
                {column.title}
              </h2>
              <ul aria-labelledby={`footer-column-${column.id}`} className="flex flex-col gap-1 text-xs leading-4 text-ink-2">
                {column.items.map((link) => (
                  <FooterItem key={link.key} link={link} size={COLUMN_ROW} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <nav aria-label={label} data-footer-directory="folded" className="md:hidden">
        {columns.map((column) => (
          <details key={column.id} data-footer-column={column.id} className="footer-fold group border-b border-[rgb(255_255_255/0.14)]">
            <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 text-[1.0625rem] leading-6 font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">{column.title}</span>
              <Icon name="chevron-down" size="sm" strokeWidth={2} className="footer-fold-chevron shrink-0 text-ink-2" />
            </summary>
            <ul className="type-body flex flex-col pb-3">
              {column.items.map((link) => (
                <FooterItem key={link.key} link={link} size={FOLDED_ROW} />
              ))}
            </ul>
          </details>
        ))}
      </nav>
    </>
  );
}
