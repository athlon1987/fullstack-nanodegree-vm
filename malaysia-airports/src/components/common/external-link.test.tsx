import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AddressText } from './address-text';
import { withArrow } from './external-link';

/** Polish X3: the external-link arrow is joined to the link's last character, wherever that is. */
const render = (node: Parameters<typeof withArrow>[0]) => {
  const [content, placed] = withArrow(node, <i>A</i>);
  return { html: renderToStaticMarkup(<>{content}</>), placed };
};

describe('withArrow', () => {
  it('joins the arrow to the last character of plain text, so no line can end between them', () => {
    expect(render('file page')).toEqual({ html: 'file pag<span class="whitespace-nowrap">e<i>A</i></span>', placed: true });
    expect(render('Biography ')).toEqual({ html: 'Biograph<span class="whitespace-nowrap">y<i>A</i></span> ', placed: true });
    // A long word keeps its own break opportunities: only its last character is held.
    expect(render('File:Etihad-airways-logo.svg').html).toBe('File:Etihad-airways-logo.sv<span class="whitespace-nowrap">g<i>A</i></span>');
  });

  it('reaches the last word inside elements and arrays, after a trailing <wbr>', () => {
    expect(render(<span lang="en">Annual Report 2023</span>).html).toBe('<span lang="en">Annual Report 202<span class="whitespace-nowrap">3<i>A</i></span></span>');
    // As the link receives it from a Server Component: AddressText already rendered to its span.
    const address = render(AddressText({ value: 'care.malaysiaairports.com.my/chat' })).html;
    expect(address).toContain('cha<span class="whitespace-nowrap">t<i>A</i></span>');
    expect(address.replace(/<[^>]+>/g, '')).toBe('care.malaysiaairports.com.my/chatA');
  });

  it('adds no character to the text, and says so when there is no word', () => {
    expect(render('SIL Open Font License 1.1').html.replace(/<[^>]+>/g, '')).toBe('SIL Open Font License 1.1A');
    expect(render(<span />)).toEqual({ html: '<span></span>', placed: false });
  });
});
