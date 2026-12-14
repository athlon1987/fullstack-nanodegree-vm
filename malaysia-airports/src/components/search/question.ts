import type { Lang } from '@/content/types';

/** Words that open a question, in each language (lower case, accents removed). */
const OPENERS: Readonly<Record<Lang, readonly string[]>> = {
  en: ['what', 'whats', "what's", 'where', 'wheres', "where's", 'when', 'how', 'hows', "how's", 'why', 'who', 'which', 'can', 'could', 'is', 'are', 'do', 'does', 'did', 'will', 'should', 'may', 'must', 'am', 'was'],
  ms: ['apa', 'apakah', 'di mana', 'dimana', 'mana', 'bila', 'bilakah', 'bagaimana', 'macam mana', 'kenapa', 'mengapa', 'siapa', 'boleh', 'bolehkah', 'adakah', 'ada', 'berapa', 'berapakah', 'perlukah', 'patutkah'],
};

/**
 * Round 15 (spec 2.8, NV-T8): does the text typed in the search palette read as a question? Then
 * its last result row is "Ask the concierge: '…'". A question mark anywhere, or a question word to
 * open the text, in either language (people type English on the Malay site and the reverse); a
 * single word never counts ("where" alone is a search, not a question).
 *
 * @example readsAsQuestion('where can I pray at klia') // true
 * @example readsAsQuestion('surau')                    // false
 */
export function readsAsQuestion(text: string): boolean {
  const value = text.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (value.length < 3) return false;
  if (value.includes('?')) return true;
  const words = value.split(/\s+/);
  if (words.length < 2) return false;
  const start = `${words[0]} ${words[1]}`;
  return (Object.values(OPENERS) as readonly (readonly string[])[]).some((openers) => openers.some((opener) => (opener.includes(' ') ? start === opener : words[0] === opener)));
}
