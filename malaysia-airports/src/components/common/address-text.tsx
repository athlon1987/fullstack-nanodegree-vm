import { Fragment } from 'react';

/**
 * An e-mail or web address that wraps at its seams, never inside a word (round 14, integration;
 * layout-round4.spec.ts: "malaysiaairports" broke mid-word in Malay at 360 px and 125 % text).
 *
 * A break opportunity follows every `@`, `/` and `.`, and the line ends at the last one that fits,
 * so an address takes the fewest lines its column allows (round14-proportion.spec.ts: a contact
 * value stays inside its two-line slot at 320 px). Only a single label wider than the whole line
 * (200 % text in a narrow column) breaks anywhere, so an address is never cut or clipped
 * (spec 4.3: never clamped).
 *
 * @example <a href="mailto:aduan@malaysiaairports.com.my"><AddressText value="aduan@malaysiaairports.com.my" /></a>
 * @example <ExternalLink href={url}><AddressText value="care.malaysiaairports.com.my/chat" /></ExternalLink>
 */
export function AddressText({ value }: { value: string }) {
  const pieces = value.split(/(?<=[@/.])/);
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
