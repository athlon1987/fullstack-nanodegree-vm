import { Fragment } from 'react';

/**
 * An e-mail or web address that wraps at its seams, never inside a word (round 14, integration;
 * layout-round4.spec.ts: "malaysiaairports" broke mid-word in Malay at 360 px and 125 % text).
 *
 * A break opportunity follows every `@` and `/`, and comes before every `.` except inside the
 * address's ending (`.com.my`, `.my`, `.com`), which stays whole: polish X3, so a line never ends
 * in "com." with a lone "my" below it, and the footer's address reads "info@" / "malaysiaairports"
 * / ".com.my" at worst. The line ends at the last opportunity that fits, so an address takes the
 * fewest lines its column allows (round14-proportion.spec.ts: a contact value stays inside its
 * two-line slot at 320 px). Only a single piece wider than the whole line (200 % text in a narrow
 * column) breaks anywhere, so an address is never cut or clipped (spec 4.3: never clamped).
 *
 * @example <a href="mailto:aduan@malaysiaairports.com.my"><AddressText value="aduan@malaysiaairports.com.my" /></a>
 * @example <ExternalLink href={url}><AddressText value="care.malaysiaairports.com.my/chat" /></ExternalLink>
 */
export function AddressText({ value }: { value: string }) {
  const pieces = addressPieces(value);
  // One span, so a flex parent (an `inline-flex` link) sees a single item that wraps inside.
  return (
    <span className="min-w-0 [overflow-wrap:anywhere]">
      {pieces.map((piece, index) => (
        <Fragment key={index}>
          {piece}
          {index < pieces.length - 1 ? <wbr /> : null}
        </Fragment>
      ))}
    </span>
  );
}

/** The address cut at its break opportunities: after `@` and `/`, and before a `.`, except inside the ending. */
export function addressPieces(value: string): string[] {
  const pieces: string[] = [];
  let current = '';
  // Inside a host name's ending (`.com.my`): its dots take no break. A path (`/`) ends it.
  let inEnding = false;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === '/') inEnding = false;
    if (char === '.' && !inEnding) {
      if (current && !/[@/]$/.test(current)) {
        pieces.push(current);
        current = '';
      }
      inEnding = isEnding(value.slice(index));
    }
    current += char;
    if (char === '@' || char === '/') {
      pieces.push(current);
      current = '';
    }
  }
  if (current) pieces.push(current);
  return pieces;
}

/** `.com.my`, `.my` or `.com` up to the end or the next `/`: the part of a host name kept whole. */
function isEnding(rest: string): boolean {
  return /^(?:\.[a-z]{2,3}){1,2}(?:$|\/)/i.test(rest);
}
