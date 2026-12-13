import type { ReactNode } from 'react';
import type { Lang } from '@/content/types';
import { cn } from '@/lib/cn';
import { getT, localeHref, type Translator } from '@/lib/i18n';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { Icon } from '@/components/ui/icon';
import { stripPlan, toStripView, type StripAlertView, type StripPages } from './alert-data.server';
import { AlertTimeState } from './alert-time-state';

/**
 * The band (spec 3.4): critical red tint, a 1 px critical border at the foot (3.38:1 against the
 * page in the light theme, so the edge does not rest on the tint alone), 2 px of the critical ink in
 * high contrast, CanvasText in forced colours. Printed: critical information belongs on paper.
 */
const BAND = cn(
  'relative border-b border-critical-border bg-critical-bg text-ink hc:border-b-2 hc:border-critical-fg forced-colors:border-b forced-colors:border-[CanvasText]',
  // 44 px tall for one line, its border included (spec 3.4, A-T6: "one line at 1440, <= 44 px"); the line centred in it.
  'flex min-h-11 flex-col justify-center',
);

/**
 * Details and "+n more" (spec 3.6): the action link in the critical ink, set in the line so a phone
 * shows the demonstration alert in two lines (57 px with its border). Its target is drawn by a `::before` instead of
 * its own height: 28 px tall with a fine pointer, 44 px on phones and touch screens, reaching up over
 * the line above (text, nothing to press) and down only as far as the band's own padding, so it never
 * covers the concept banner below. `min-h-0 min-w-0` undo `link-action`'s own 44 px box, which
 * would make the line itself 44 px tall.
 * Round 15 (HO-6): the demonstration is one line on phones now, so nothing is above it but the top of
 * the page; the target reaches 16 px down instead of 8. The concept banner, later in the document,
 * paints over anything below the band's foot, so the target stops there and keeps its 44 px.
 */
const ACTION = cn(
  'link-action relative min-h-0 min-w-0 align-baseline text-critical-fg',
  "before:absolute before:-inset-x-1 before:-inset-y-1 before:content-[''] touch:before:-top-4 touch:before:-bottom-4",
);

/**
 * The strip's links are plain anchors to the page in the strip's language, not `LocaleLink`
 * (client navigation). The router moves to `/notices#id` with `history.pushState`, which never
 * updates `:target`, so the arrival ring of spec 3.8 would not show; a document navigation does,
 * scrolls with the target's `scroll-margin`, works before hydration, and on the notices page itself
 * is a plain fragment jump. The notices page is prerendered, so the full load is quick. It also keeps
 * the strip free of client components (no `I18nProvider` needed: the global 404 has none).
 */
function AlertLink({ lang, href, label, className, children }: { lang: Lang; href: string; label: string; className: string; children: ReactNode }) {
  return (
    <a href={localeHref(lang, href)} aria-label={label} className={className}>
      {children}
    </a>
  );
}

/**
 * The alert's words. Round 15 (spec HO-6): the demonstration has a phone line of its own
 * (`shortText`, "Critical alerts show here."), shown below 48 rem in place of the full example text;
 * both are in the server HTML and CSS picks one, so nothing moves. A real alert has no short line and
 * is never shortened.
 */
function AlertWords({ alert, text, ended }: { alert: StripAlertView; text: string; ended: boolean }) {
  if (!alert.shortText || ended) return <span>{text}</span>;
  return (
    <>
      <span className="md:hidden">{alert.shortText}</span>
      <span className="max-md:hidden">{text}</span>
    </>
  );
}

/**
 * One line of the strip: "Alert", the scope, the text and its period, the Demo tag, Details, "+n more".
 * Round 15 (spec HO-6): the severity word "Alert" is left out for the demonstration (its Demo tag and
 * its words say what it is; the region is still named "Critical alerts").
 */
function AlertLine({ t, alert, text, ended = false }: { t: Translator; alert: StripAlertView; text: string; ended?: boolean }) {
  return (
    <p className="type-body-sm min-w-0 text-ink">
      {alert.demo ? null : (
        <>
          <span className="mr-1.5 font-semibold text-critical-fg underline-offset-2 hc:underline">{t('alertStrip.label')}</span>{' '}
        </>
      )}
      {alert.scope ? <span className="font-semibold">{alert.scope}:</span> : null} <AlertWords alert={alert} text={text} ended={ended} />
      {alert.period && !ended ? <span> · {alert.period}</span> : null}{' '}
      {alert.demo ? <ProvenanceTagView provenance="demo" label={t('provenance.demo.short')} className="mx-0.5 align-top" /> : null}{' '}
      <AlertLink lang={t.lang} href={alert.href} label={t('alertStrip.detailsFor', { title: alert.title })} className={cn(ACTION, 'ml-1')}>
        {t('alertStrip.details')}
      </AlertLink>
      {alert.more > 0 ? (
        <>
          {' '}
          <AlertLink lang={t.lang} href="/notices" label={`${t.count('alertStrip.more', alert.more)} ${t.count('alertStrip.moreHidden', alert.more)}`} className={cn(ACTION, 'ml-3')}>
            {t.count('alertStrip.more', alert.more)}
          </AlertLink>
        </>
      ) : null}
    </p>
  );
}

/**
 * The strip itself, from a prepared alert. Server-rendered: its height is in the static HTML from the
 * first paint, whatever the language or text size, so it cannot shift the page (spec 3.7). The icon
 * column holds the octagon level with the first line; the text wraps freely and is never clamped (a
 * critical alert is the one text on the site that must never be cut, spec 3.4).
 */
export function AlertStripView({
  lang,
  alert,
  variant = 'page',
  forceState,
  pages = 'all',
  className,
}: {
  lang: Lang;
  alert: StripAlertView;
  /** Round 15 (spec HO-6): `home` = shown on the home and notices pages only (`globals.css` hides it elsewhere). */
  pages?: StripPages;
  /** `page`: the root layout's strip; `specimen`: the design-system page (no landmark, no `data-alert-strip`). */
  variant?: 'page' | 'specimen';
  forceState?: 'active' | 'ended';
  className?: string;
}) {
  const t = getT(lang);
  const content =
    alert.validTo !== undefined && alert.ended ? (
      <AlertTimeState
        validTo={alert.validTo}
        active={<AlertLine t={t} alert={alert} text={alert.text} />}
        // "Ended Sun 13 Dec, 18:00. See notices." replaces the alert's words and its period (spec 3.5).
        ended={<AlertLine t={t} alert={alert} text={alert.ended} ended />}
        forceState={forceState}
      />
    ) : (
      <div className="min-w-0 flex-1">
        <AlertLine t={t} alert={alert} text={alert.text} />
      </div>
    );
  return (
    <Band region={variant === 'page'} label={t('alertStrip.regionLabel')} pages={pages} className={className}>
      {content}
    </Band>
  );
}

function Band({ region, label, pages = 'all', className, children }: { region: boolean; label: string; pages?: StripPages; className?: string; children: ReactNode }) {
  const inner = (
    <div className="mx-auto flex w-full max-w-wide items-center px-4 py-2 sm:px-6">
      <div className="flex w-full min-w-0 items-start gap-3">
        {/* Forced colours (spec 3.4): the octagon is drawn in the system's text colour, as the words
            are. An SVG's own colour is not forced (Chromium gives it `preserve-parent-color`), so it
            kept the critical red on a black canvas (2.95:1, polish X3). */}
        <Icon name="octagon-alert" size="md" strokeWidth={2} className="text-critical-fg forced-colors:text-[CanvasText]" />
        {children}
      </div>
    </div>
  );
  return region ? (
    // `data-alert-pages` after `aria-label`: round 14's server-HTML checks look for the strip's opening tag
    // up to its name, so they still pass unchanged with MA_DEMO_ALERT=on (SU-T2).
    <section data-alert-strip="" aria-label={label} data-alert-pages={pages} className={cn(BAND, className)}>
      {inner}
    </section>
  ) : (
    <div data-alert-strip-specimen="" className={cn(BAND, className)}>
      {inner}
    </div>
  );
}

/**
 * Round 14 (spec 3.4, 3.7): the critical alert strip, first after the skip link on every page of
 * the root layout (`not-found` and `error` included). The most recent critical alert for the whole
 * network, as known when the site was built; nothing when there is none (with `MA_DEMO_ALERT=off`
 * and no real critical notice, the page has no strip at all).
 *
 * Round 15 (spec HO-6, D-1): with the default `MA_DEMO_ALERT=home` and no real critical alert, the
 * strip holds the demonstration and is marked `data-alert-pages="home"`: shown on the home and
 * notices pages (those that render `<PageType type="home" | "notices">`), hidden elsewhere by CSS.
 */
export function AlertStrip({ lang }: { lang: Lang }) {
  const plan = stripPlan();
  const alert = plan ? toStripView(plan.alerts, lang) : undefined;
  return plan && alert ? <AlertStripView lang={lang} alert={alert} pages={plan.pages} /> : null;
}

/**
 * The global 404's strip (spec 3.4): that page is its own document without the shell or providers,
 * in both languages, so the strip is too: the English line with the Malay line beside it in
 * `lang="ms"`, and Details / Butiran each to its own language's notices page. Round 15: only a strip
 * for every page (a real alert, or the demonstration with `MA_DEMO_ALERT=on`) reaches it; the 404 is
 * neither the home nor the notices page.
 */
export function GlobalAlertStrip() {
  const plan = stripPlan();
  if (!plan || plan.pages !== 'all') return null;
  const en = toStripView(plan.alerts, 'en');
  const ms = toStripView(plan.alerts, 'ms');
  if (!en || !ms) return null;
  const tEn = getT('en');
  const tMs = getT('ms');
  return (
    <Band region label={`${tEn('alertStrip.regionLabel')} · ${tMs('alertStrip.regionLabel')}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:gap-6">
        <div className="min-w-0 md:flex-1">
          <AlertLine t={tEn} alert={en} text={en.text} />
        </div>
        <div lang="ms" className="min-w-0 md:flex-1">
          <AlertLine t={tMs} alert={ms} text={ms.text} />
        </div>
      </div>
    </Band>
  );
}
