'use client';

import { Fragment, cloneElement, createElement, isValidElement, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useT } from '@/lib/i18n/client';
import { Icon } from '@/components/ui/icon';

export interface ExternalLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /**
   * `inline` (default): an underlined link inside running text.
   * `action`: a standalone link with a 44px touch target on phones.
   * `plain`: styling is left to `className`.
   */
  variant?: 'inline' | 'action' | 'plain';
  /** Hide the trailing icon (the "opens in a new tab" text for assistive technology stays). */
  hideIcon?: boolean;
  children: ReactNode;
}

/**
 * A link that leaves the site. Opens in a new tab, shows the external-link icon and tells
 * assistive technology that it opens a new tab.
 *
 * @example <ExternalLink href={source.url}>{source.title}</ExternalLink>
 */
export function ExternalLink({ href, variant = 'inline', hideIcon = false, className, children, ...rest }: ExternalLinkProps) {
  const t = useT();
  const arrow = <Icon name="arrow-up-right" size="xs" strokeWidth={2} className="ml-0.5 inline-block align-[-0.1em]" />;
  // Polish X3: the arrow never wraps onto a line of its own ("file page" / "↗"): in a link inside
  // running text it is set in a no-wrap span with the last character of the link's text, wherever
  // that is in the children (plain words, a `<span lang>`, an `AddressText`). A line can no longer
  // end between the word and the arrow, so the word moves down with it, while a long word (a file
  // name, an address) can still break where it must. No character is added to the text. A flex link
  // (`action`, or a flex class) is left as it was: its arrow is a flex item of its own, which never
  // wraps away from the words, and splitting its text would make two items with a gap between them.
  const inline = variant !== 'action' && !/(^|\s)(inline-)?flex(\s|$)/.test(className ?? '');
  const [content, placed] = hideIcon ? [children, true] : inline ? withArrow(children, arrow) : [children, false];
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(variant === 'inline' && 'link', variant === 'action' && 'link-action', className)} {...rest}>
      {content}
      {placed ? null : arrow}
      <span className="sr-only"> ({t('common.labels.newTab')})</span>
    </a>
  );
}

/**
 * `node` with `arrow` joined to its last visible character in a no-wrap span, and whether one was
 * found. Only that character is kept with the arrow (not the whole word): a whole word in a no-wrap
 * span could not break at all, and a long file name or address then ran off a 320 px page.
 */
export function withArrow(node: ReactNode, arrow: ReactNode): [ReactNode, boolean] {
  if (typeof node === 'string' || typeof node === 'number') {
    const match = /^([\s\S]*\S)(\s*)$/.exec(String(node));
    if (!match) return [node, false];
    const characters = Array.from(match[1]);
    const last = characters.pop()!;
    return [
      createElement(
        Fragment,
        null,
        characters.join(''),
        <span className="whitespace-nowrap">
          {last}
          {arrow}
        </span>,
        match[2],
      ),
      true,
    ];
  }
  if (Array.isArray(node)) {
    for (let index = node.length - 1; index >= 0; index -= 1) {
      const [joined, placed] = withArrow(node[index], arrow);
      // Spread as separate children: a static list, as written in the caller's JSX.
      if (placed) return [createElement(Fragment, null, ...node.slice(0, index), joined, ...node.slice(index + 1)), true];
    }
    return [node, false];
  }
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) {
    const [joined, placed] = withArrow(node.props.children, arrow);
    if (placed) return [cloneElement(node, undefined, joined), true];
  }
  return [node, false];
}
