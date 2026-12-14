import { PageCredits, pageCreditEntries, type PageCreditsProps } from '@/components/common/page-credits';
import { cn } from '@/lib/cn';
import { Container } from '@/components/ui/container';

/**
 * Round 15 (spec 3.1, HO-8, D-4): the end-of-page credits slot. A page that renders a CC BY or
 * CC BY-SA photograph or video ends its `<main>` with `<CreditsSlot lang ids page />`, listing every
 * photograph and video it renders by manifest id; the slot sets S0's `PageCredits` line in the page
 * width, at the bottom of `<main>` (even on a short page), one line above the footer. Nothing at all
 * (no empty box, no spacing) when none of the assets needs a credit, so every page can place it.
 *
 * Server only (it reads the manifests through `PageCredits`). The line is that screen's one line of
 * small print (14 px, secondary ink).
 *
 * @example <CreditsSlot lang={lang} ids={['klia-terminal-dusk', 'penang-aerial']} page="home" />
 */
export function CreditsSlot({ className, ...props }: PageCreditsProps) {
  if (pageCreditEntries(props.ids, props.extra).length === 0) return null;
  return (
    <Container data-credits-slot="" className={cn('mt-auto pt-10 pb-6 md:pt-12', className)}>
      <PageCredits {...props} />
    </Container>
  );
}
