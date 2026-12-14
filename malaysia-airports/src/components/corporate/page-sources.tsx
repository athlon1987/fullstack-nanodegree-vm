import { SourcesDisclosure, type SourcesDisclosureProps } from '@/components/common/sources-disclosure';

/**
 * The page's one Sources and dates disclosure (S0's `SourcesDisclosure`, HO-4) in a block of its own
 * (`data-block="sources"`), so the budget script counts it as one group (BU-2a) and block order
 * checks find it last in `<main>` (PG-T4). Stream C's pages use this; the shared part is unchanged.
 */
export function PageSources({ className, ...props }: SourcesDisclosureProps) {
  return (
    <div data-block="sources" className={className}>
      <SourcesDisclosure {...props} />
    </div>
  );
}
