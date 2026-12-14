/**
 * The `<html>` attributes the first-paint head script (`first-paint-script.ts`) writes for the header's
 * airport button, which the button clears once hydrated. Its own module, so the client bundle does not
 * take in the script's text and its airport names.
 */
export const FIRST_PAINT_AIRPORT_ATTRIBUTES = ['data-airport-path', 'data-chosen-airport'] as const;
