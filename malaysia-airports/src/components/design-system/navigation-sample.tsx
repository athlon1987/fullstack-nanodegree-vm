import type { Lang } from '@/content/types';
import type { Translator } from '@/lib/i18n/translate';
import { airportName, airportNav, footerModel, homeGridModel, menuModel, type MenuColumnModel, type NavContext } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { cn } from '@/lib/cn';
import { LocaleLink } from '@/components/common/locale-link';
import { Tile, TileGrid } from '@/components/common/tile-grid';
import { MeetingRow } from '@/components/airport/meeting-row';
import { Icon } from '@/components/ui/icon';
import type { DsCopy } from './copy';
import { Demo, DsGroup } from './parts';

/**
 * Round 15 (spec 2, I3): the navigation system as specimens, drawn from the same site tree
 * (`src/lib/nav/site-tree.ts`) the shell reads, so the style guide can never show a menu, a Sections
 * panel or a footer column the site does not have. Server-rendered and static: the menus, the local nav
 * and the Sections panel are shown open, as still pictures of their open state, with none of their
 * client code (the live ones are in the header and on every airport page). No `data-local-nav`,
 * `data-sections-panel` or `data-footer-directory` here: those name the one live copy on a page.
 */
export function NavigationSample({ t, lang, c }: { t: Translator; lang: Lang; c: DsCopy }) {
  const nav = navData();
  const ctx: NavContext = { t, nav };
  const atAirport = menuModel('at-airport', ctx);
  const help = menuModel('help', ctx);
  const klia = airportNav('kul', nav);
  const kliaName = airportName('kul', lang);
  const home = homeGridModel(ctx);
  const footer = footerModel(ctx);

  return (
    <>
      <DsGroup title={c.groups.menus} note={c.notes.menus}>
        <div className="grid gap-5 sm:gap-6">
          {[atAirport, help].map((menu) => (
            <Demo key={menu.id} name={`HeaderMenus · ${menu.label}`} bare>
              <div className="bg-(--menu-panel-bg) px-6 py-8">
                <p className="type-body-sm mb-6 font-semibold text-ink">
                  {menu.label}
                  <Icon name="chevron-down" size="sm" strokeWidth={2} className="ml-1 inline-block rotate-180 align-[-0.125em]" />
                </p>
                <div className="flex flex-wrap gap-x-(--menu-panel-col-gap) gap-y-8">
                  {menu.columns.map((column) => (
                    <MenuColumnSpecimen key={column.id} column={column} />
                  ))}
                </div>
              </div>
            </Demo>
          ))}
        </div>
      </DsGroup>

      <DsGroup title={c.groups.localNav} note={c.notes.localNav}>
        <Demo name="LocalNav · airport (desktop: name, Sections, Flights)" bare>
          <div className="local-nav static! border-b-0">
            <div className="local-nav-bar px-6">
              <span className="local-nav-place">
                <span className="local-nav-name">{kliaName}</span>
              </span>
              <span className="local-nav-actions">
                <span className="local-nav-sections" aria-hidden="true">
                  {t('siteNav.localNav.sections')}
                  <Icon name="chevron-down" strokeWidth={2} className="size-4" />
                </span>
                <span className="local-nav-pill max-md:hidden" aria-hidden="true">
                  <Icon name="plane-takeoff" strokeWidth={1.75} className="size-4" />
                  {t('siteNav.localNav.flights')}
                </span>
              </span>
            </div>
          </div>
        </Demo>
      </DsGroup>

      <DsGroup title={c.groups.sectionsPanel} note={c.notes.sectionsPanel}>
        <Demo name={`SectionsSheet · ${kliaName}`} bare>
          <div className="bg-page-subtle px-4 py-6 sm:px-6">
            <p className="type-title-md mb-4 inline-flex items-center gap-1 text-ink">
              {t(klia.overview.labelKey, { airport: kliaName })}
              <Icon name="chevron-right" size="sm" strokeWidth={2} />
            </p>
            <TileGrid label={c.groups.sectionsPanel}>
              {klia.sections.map((section) => {
                const label = t(section.tileLabelKey);
                return <Tile key={section.id} href={section.href} icon={section.icon} label={label} name={label} current={section.id === 'transport'} />;
              })}
            </TileGrid>
            {klia.meeting ? <MeetingRow href={klia.meeting.href} label={t(klia.meeting.labelKey, { airport: kliaName })} className="mt-2 md:mt-3" /> : null}
            <p className="link-action type-body mt-5">
              <Icon name="map-pin" size="sm" />
              {t(klia.changeAirportKey)}
              <Icon name="chevron-right" size="sm" strokeWidth={2} />
            </p>
          </div>
        </Demo>
      </DsGroup>

      <DsGroup title={c.groups.equalTiles} note={c.notes.equalTiles}>
        <Demo name="TileGrid · Tile (the home grid, 9 tiles)" bare>
          <div className="bg-page-subtle px-4 py-6 sm:px-6">
            <TileGrid label={c.groups.equalTiles}>
              {home.map((tile) => (
                <Tile key={tile.key} href={tile.href} icon={tile.icon} label={tile.label} name={tile.name} />
              ))}
            </TileGrid>
          </div>
        </Demo>
      </DsGroup>

      <DsGroup title={c.groups.footer} note={c.notes.footer}>
        <Demo name="FooterDirectory · 6 columns" bare>
          <div className="surface-midnight bg-midnight px-6 py-8 text-on-midnight">
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
              {footer.map((column) => (
                <div key={column.id} className="min-w-0">
                  <p className="type-body-sm mb-3 font-semibold text-on-midnight">{column.title}</p>
                  <ul className="flex flex-col gap-1.5">
                    {column.items.map((item) => (
                      <li key={item.key} className="type-body-sm text-on-midnight-dim [overflow-wrap:anywhere]">
                        {item.label}
                        {item.links && item.links.length > 1 ? <span className="block">{item.links.map((entry) => entry.label).join(' · ')}</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Demo>
      </DsGroup>
    </>
  );
}

/** One menu column as the header draws it: a title, then its items; the large column in display type. */
function MenuColumnSpecimen({ column }: { column: MenuColumnModel }) {
  return (
    <div className="min-w-0">
      <p className="type-eyebrow mb-3.5 text-ink-2">{column.title}</p>
      <ul className="flex flex-col">
        {column.items.map((link) => {
          // The two index links ("All 39 airports ›", "All travel guides ›") are quiet links at the end of their column, as in the header.
          const index = link.node === 'airports' || link.node === 'guides';
          return (
            <li key={link.key} className={cn(index && (column.large ? 'mt-3.5' : 'mt-1'))}>
              <LocaleLink
                href={link.href}
                className={cn(
                  'inline-flex min-h-8 items-center gap-1 rounded-sm underline decoration-transparent underline-offset-4 hover:decoration-current',
                  index ? 'type-body-sm font-semibold text-primary-ink' : column.large ? 'type-display-sm py-[0.3125rem] text-ink' : 'type-body-sm py-1.5 text-ink',
                )}
              >
                {link.links && link.links.length > 1 ? `${link.label} ${link.links.map((entry) => entry.label).join(' · ')}` : link.label}
                {index ? <Icon name="chevron-right" size="sm" strokeWidth={2} /> : null}
              </LocaleLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
