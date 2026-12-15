'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconKey } from './icon';

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: IconKey;
  /** Small second line, for example "Door to gate". */
  hint?: string;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  /** Names the group for assistive technology (rendered as the fieldset legend). */
  label: string;
  /** Show the legend visually above the control. */
  showLabel?: boolean;
  options: readonly SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Form field name; generated when omitted. */
  name?: string;
  /** md 44px segments (default), lg 52px. */
  size?: 'md' | 'lg';
  /** Stretch to the container width with equal segments. */
  block?: boolean;
  /** Two columns on phones (a two-by-two grid for four options), one row from `sm` up. */
  stackOnPhone?: boolean;
  className?: string;
}

/**
 * A choice between a few views or modes (Departures or Arrivals; the four journey modes).
 * Built on native radio buttons: one tab stop, arrow keys move the selection, and it works
 * inside a form without JavaScript.
 *
 * @example
 * <SegmentedControl label={t('flights.filters.direction')} value={direction} onValueChange={setDirection}
 *   options={[{ value: 'd', label: t('common.labels.departures'), icon: 'plane-takeoff' }, ...]} />
 */
export function SegmentedControl<T extends string = string>({
  label,
  showLabel = false,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  size = 'md',
  block = false,
  stackOnPhone = false,
  className,
}: SegmentedControlProps<T>) {
  const generated = useId();
  const group = name ?? generated;
  // The checked option is styled from `data-checked` (the controlled value, or the uncontrolled
  // field's own record), not a `has-[:checked]` rule: `:has()` utilities in the shared stylesheet made
  // Chrome restyle most of the document on every DOM insertion (round 15 verify, L-7).
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value !== undefined ? value : uncontrolled;
  return (
    <fieldset className={cn('min-w-0', block && 'w-full', className)}>
      <legend className={cn(showLabel ? 'type-body-sm mb-1.5 font-semibold text-ink' : 'sr-only')}>{label}</legend>
      {/* Round 6 (review-3 9.1 item 8): options share a row while their words fit and wrap to the
          next row when they do not, so a word is never broken inside ("Antarab / angsa" at 360 px
          and 125% text). Each option is as wide as its longest word at least, and they grow
          equally. */}
      <div
        className={cn(
          'flex flex-wrap gap-1 rounded-[1.625rem] bg-fill p-1',
          stackOnPhone && 'sm:grid sm:auto-cols-fr sm:grid-flow-col',
          // Polish (critique-redesign2 item 10a): an even number of options makes a 2 x 2 grid on a
          // phone (four options wrapped 3 + 1, the last alone and centred); at a large text size the
          // columns' minimum (in rem) drops it to one column, so no word ever breaks.
          stackOnPhone && options.length % 2 === 0 && 'max-sm:grid max-sm:grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))]',
          !block && 'inline-flex',
        )}
      >
        {options.map((option) => (
          <label
            key={option.value}
            data-checked={current === option.value ? '' : undefined}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-2 rounded-[1.375rem] px-3.5 text-center font-semibold [overflow-wrap:normal] text-ink-2 transition-[background-color,color,box-shadow] duration-fast select-none',
              size === 'lg' ? 'min-h-13 text-base sm:px-5' : 'min-h-11 text-sm sm:text-base',
              'hover:bg-fill-hover hover:text-ink data-checked:bg-ink data-checked:text-page data-checked:shadow-sm',
              'has-[:focus-visible]:focus-ring',
              option.disabled && 'cursor-not-allowed text-ink-3',
              'forced-colors:data-checked:forced-color-adjust-none forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText]',
            )}
          >
            <input
              type="radio"
              name={group}
              value={option.value}
              disabled={option.disabled}
              className="sr-only"
              {...(value !== undefined
                ? { checked: value === option.value, onChange: () => onValueChange?.(option.value) }
                : {
                    defaultChecked: defaultValue === option.value,
                    onChange: () => {
                      setUncontrolled(option.value);
                      onValueChange?.(option.value);
                    },
                  })}
            />
            {option.icon ? <Icon name={option.icon} size="sm" strokeWidth={1.75} /> : null}
            <span className="flex flex-col leading-tight">
              <span>{option.label}</span>
              {/* Round 14 (integration; round14-b.md, B6 request 2): the hint is text, so it keeps the
                  segment's full colour; at 80 % opacity axe measured it below 4.5:1. */}
              {/* Round 15 (I1, BU-6a): 14 px, not 12 px small print. */}
              {option.hint ? <span className="type-body-sm mt-0.5 font-medium">{option.hint}</span> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
