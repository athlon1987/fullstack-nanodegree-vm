/** Help centre presentation config. Client-safe: no content imports. */
import type { TKey } from '@/lib/i18n/translate';
import type { IconKey } from '@/components/ui/icon';

/**
 * Topic order (round 15, spec 2.2 and 3.14): the Help menu's "Help topics" column, then Contact. The
 * help centre's nine tiles are these seven topics with "Assistance and accessibility" (`/accessibility`)
 * after "Parking and transport", then "Contact Malaysia Airports" (`helpCentreTiles`).
 */
export const HELP_TOPIC_ORDER: readonly string[] = ['flights', 'baggage', 'lost-property', 'terminals', 'parking-transport', 'feedback', 'scams', 'contact'];

export const HELP_TOPIC_ICONS: Readonly<Record<string, IconKey>> = {
  flights: 'clock-alert',
  baggage: 'luggage',
  'lost-property': 'package-search',
  contact: 'phone',
  feedback: 'messages-square',
  scams: 'shield-check',
  accessibility: 'accessibility',
  terminals: 'building-2',
  'parking-transport': 'train-front',
};

export const helpTopicIcon = (slug: string): IconKey => HELP_TOPIC_ICONS[slug] ?? 'circle-help';

/**
 * "Common questions" on the help centre, in order (spec 3.14 block 3). The first answers delays: it
 * reads "Delayed or cancelled? Your airline handles it" and opens the airline's duty of care.
 */
export const POPULAR_FAQS: readonly string[] = [
  'flight-delay-care',
  'missing-checked-bag',
  'klia-lost-item',
  'wheelchair-request',
  'klia-change-terminals',
  'scam-mdac-fees',
];

export type WhoContact = 'airline' | 'lostFound' | 'mahb' | 'mavcom';

/** "Who handles what": each row links to the FAQ that holds the sourced answer. */
export const WHO_HANDLES: readonly { id: string; situation: TKey; contact: WhoContact; faq: string }[] = [
  { id: 'delay', situation: 'guidePages.help.who.delay', contact: 'airline', faq: 'flight-delay-care' },
  { id: 'missing-bag', situation: 'guidePages.help.who.missingBag', contact: 'airline', faq: 'missing-checked-bag' },
  { id: 'lost-on-board', situation: 'guidePages.help.who.lostOnBoard', contact: 'airline', faq: 'lost-on-aircraft' },
  { id: 'lost-terminal', situation: 'guidePages.help.who.lostTerminal', contact: 'lostFound', faq: 'klia-lost-item' },
  { id: 'airport', situation: 'guidePages.help.who.airport', contact: 'mahb', faq: 'airport-feedback' },
  { id: 'unresolved', situation: 'guidePages.help.who.unresolved', contact: 'mavcom', faq: 'airline-complaint-escalation' },
  { id: 'wheelchair', situation: 'guidePages.help.who.wheelchair', contact: 'airline', faq: 'wheelchair-request' },
];

/**
 * Round 15 (spec 3.15, HC-T2): who handles each question, shown as the first line of its answer
 * ("Who handles it: Your airline"). The "Who handles what" table is gone; its rows live here, with
 * the questions whose answers name the same organisation.
 */
export const WHO_HANDLES_FAQ: Readonly<Record<string, WhoContact>> = {
  ...Object.fromEntries(WHO_HANDLES.map((row) => [row.faq, row.contact])),
  'flight-status-real-times': 'airline',
  'flight-delay-refund': 'airline',
  'missed-connection': 'airline',
  'lost-property-details': 'lostFound',
};

export const WHO_CONTACT_KEYS: Readonly<Record<WhoContact, TKey>> = {
  airline: 'guidePages.help.whoAnswer.airline',
  lostFound: 'guidePages.help.whoAnswer.lostFound',
  mahb: 'guidePages.help.whoAnswer.mahb',
  mavcom: 'guidePages.help.whoAnswer.mavcom',
};

/**
 * Internal pages related to each topic (hrefs without locale), shown as the topic's one "Related:"
 * line (spec 3.15). Labels are the destinations' own labels (P11): guides by their guide label.
 */
export const TOPIC_RELATED: Readonly<Record<string, readonly { href: string; label: TKey }[]>> = {
  flights: [
    { href: '/notices', label: 'siteNav.labels.notices' },
    { href: '/journey', label: 'siteNav.labels.journey' },
  ],
  baggage: [
    { href: '/guides/baggage', label: 'siteNav.labels.guide.baggage' },
    { href: '/guides/security', label: 'siteNav.labels.guide.security' },
  ],
  'lost-property': [{ href: '/guides/baggage', label: 'siteNav.labels.guide.baggage' }],
  terminals: [
    { href: '/guides/departing', label: 'siteNav.labels.guide.departing' },
    { href: '/guides/arriving', label: 'siteNav.labels.guide.arriving' },
  ],
  'parking-transport': [
    { href: '/guides/departing', label: 'siteNav.labels.guide.departing' },
    { href: '/guides/arriving', label: 'siteNav.labels.guide.arriving' },
  ],
  scams: [{ href: '/guides/immigration-customs', label: 'siteNav.labels.guide.immigrationCustoms' }],
  feedback: [{ href: '/help/flights', label: 'siteNav.labels.topic.flights' }],
};

/** Official external pages per topic: source ids from the registry with a link label. */
export const TOPIC_OFFICIAL: Readonly<Record<string, readonly { source: string; label: TKey }[]>> = {
  'lost-property': [{ source: 'mahb-lost-found', label: 'guidePages.help.links.lostFound' }],
  feedback: [{ source: 'mahb-feedback-site', label: 'guidePages.help.links.feedbackSite' }],
  contact: [
    { source: 'mahb-feedback-site', label: 'guidePages.help.links.feedbackSite' },
    { source: 'mahb-klia-t1-help', label: 'guidePages.help.links.helpSupport' },
  ],
  scams: [
    { source: 'mahb-scam-alert', label: 'guidePages.help.links.scamAlert' },
    { source: 'mahb-corporate-scam-alert', label: 'guidePages.help.links.scamAlertCorporate' },
  ],
};
