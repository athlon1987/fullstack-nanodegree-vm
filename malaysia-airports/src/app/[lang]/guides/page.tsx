import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { breadcrumbJsonLd, JsonLd } from '@/lib/seo';
import { nodeLabel } from '@/lib/nav/site-tree';
import { GuideTiles } from '@/components/guides/guide-tiles';
import { guideIndexGroups } from '@/components/guides/guide-views.server';
import { Container } from '@/components/ui/container';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/guides'), title: nodeLabel('guides', t), description: t('guidePages.hub.metaDescription') };
}

/**
 * Travel guides (round 15, spec 3.18): the h1 and one line, then all 12 guides at a glance as equal
 * compact tiles (name and step count) under 4 small headings: Before you fly, Borders and arriving,
 * Extra needs, Changing planes ("Transit at KLIA", the section's label with its airport).
 *
 * Gone (spec 4.6): the moving photograph and its Pause (and the CC0 credit, which needs none), the
 * scope chips, the "Your own timeline" and "Something gone wrong?" cards (My journey and Help are in
 * the bar, the header and the menus) and the legend. Fully static, no JavaScript of its own.
 */
export default async function GuidesPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('guides', t);
  return (
    <Container className="guides-wrap">
      <JsonLd data={breadcrumbJsonLd(lang, [{ name: title, path: '/guides' }])} />
      <div data-block="guides-title">
        <h1 className="type-display-lg guides-title text-ink">{title}</h1>
        <p className="type-body-lg guides-lead text-ink-2">{t('guidePages.r15.lead')}</p>
      </div>
      <GuideTiles groups={guideIndexGroups(t)} t={t} />
    </Container>
  );
}
