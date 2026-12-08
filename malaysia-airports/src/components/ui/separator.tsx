import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SeparatorProps extends HTMLAttributes<HTMLElement> {
  /**
   * hairline (default) or strong. Round 14 (spec 2.6): the `gold` hairline and the gold `rebung`
   * thread are gone with the other gold rules; a boundary is a neutral `line` hairline.
   */
  variant?: 'hairline' | 'strong';
  orientation?: 'horizontal' | 'vertical';
}

/**
 * A rule between groups of content, where a boundary is needed (most groups separate by space).
 *
 * @example <Separator variant="strong" />
 */
export function Separator({ variant = 'hairline', orientation = 'horizontal', className, ...rest }: SeparatorProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn('w-px self-stretch', variant === 'strong' ? 'bg-line-strong' : 'bg-line', className)}
        {...rest}
      />
    );
  }
  return <hr className={cn('w-full border-0 border-t', variant === 'strong' ? 'border-line-strong' : 'border-line', className)} {...rest} />;
}
