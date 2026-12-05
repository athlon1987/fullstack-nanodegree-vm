import { airportsWithContent, getAirportContent } from '@/content';
import { isLang } from '@/lib/i18n';
import { buildMapView, mapSourceIds, sourceLookup } from '@/components/map/map-view.server';

/**
 * One terminal's floor plan (round 11), localised, with the sources it cites, as static JSON built
 * at build time. The map page carries its first terminal's plan; the explorer fetches another
 * terminal's from here when it is asked for (`?t=T2` or the terminal switcher), so a page does not
 * carry every terminal's 130 to 200 places.
 */
export function generateStaticParams() {
  return airportsWithContent().flatMap((airport) => (getAirportContent(airport)?.maps ?? []).map((map) => ({ airport, terminal: map.terminal })));
}

export async function GET(_request: Request, context: { params: Promise<{ lang: string; airport: string; terminal: string }> }) {
  const { lang, airport, terminal } = await context.params;
  const content = isLang(lang) ? getAirportContent(airport) : undefined;
  const model = content?.airport.slug === airport ? content.maps.find((map) => map.terminal === terminal) : undefined;
  if (!isLang(lang) || !content || !model) return Response.json({ error: 'not-found' }, { status: 404 });
  const map = buildMapView(model, content, lang);
  return Response.json({ map, sources: sourceLookup(mapSourceIds([map])) });
}
