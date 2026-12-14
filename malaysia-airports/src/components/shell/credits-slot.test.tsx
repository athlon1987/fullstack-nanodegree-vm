// @vitest-environment jsdom
/**
 * Round 15 (spec 3.1, HO-8): the end-of-page credits slot. Nothing at all when no asset needs a
 * credit; otherwise S0's PageCredits line in the page width, at the bottom of `<main>`.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { CreditsSlot } from './credits-slot';

const render = (node: React.ReactNode) =>
  renderToStaticMarkup(
    <I18nProvider lang="en" dictionary={getDictionary('en')}>
      {node}
    </I18nProvider>,
  );

describe('CreditsSlot', () => {
  it('renders nothing when no asset needs a credit (no box, no spacing)', () => {
    expect(render(<CreditsSlot lang="en" ids={[]} />)).toBe('');
    expect(render(<CreditsSlot lang="en" ids={['klia-t1-canopy']} />)).toBe('');
  });

  it('sets the PageCredits line in the slot for a CC BY-SA photograph', () => {
    const host = document.createElement('div');
    host.innerHTML = render(<CreditsSlot lang="en" ids={['klia-t1-aerial']} />);
    const slot = host.querySelector('[data-credits-slot]');
    expect(slot).not.toBeNull();
    expect(slot?.className).toContain('mt-auto');
    const line = slot?.querySelector('[data-page-credits]');
    expect(line?.textContent).toMatch(/^Photograph: .+ \(CC BY-SA 4\.0\) · Credits$/);
    expect(line?.querySelector('a')?.getAttribute('href')).toBe('/en/credits#credit-klia-t1-aerial');
  });
});
