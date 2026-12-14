/**
 * `hidden="until-found"` for a reveal group (spec 7.3 `data-reveal-group`; S0's `scripting: none`
 * rule shows it without JavaScript). React 19.3 writes its `hidden` prop as a plain boolean
 * attribute, which would make the group plain `hidden`: Tailwind's preflight then forces it out of
 * sight even with scripting off, and find in page and fragment links could not open it. HTML
 * attribute names are case-insensitive, so the upper-case name reaches the DOM as `hidden` with its
 * value, and React removes it when the prop goes.
 *
 * Round 15 (I1, stream B's request): one shared helper instead of a copy per group.
 *
 * @example <div id="rest" data-reveal-group="" {...untilFound(!revealed)}>…</div>
 */
export function untilFound(hidden: boolean): Record<string, string> {
  return hidden ? { HIDDEN: 'until-found' } : {};
}
