/**
 * The zod schema of a logo manifest record (round 14, spec 8.2 step 4). Kept apart from
 * `src/content/logos.ts` so components that only draw marks do not carry zod; `logos.test.ts`
 * validates the whole manifest with it, and the credits page may parse with it on the server.
 */
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'an ISO date (YYYY-MM-DD)');

export const LogoRecordSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    kind: z.enum(['airline', 'brand']),
    iata: z.string().regex(/^[A-Z0-9]{2}$/).optional(),
    brand: z.string().min(1),
    owner: z.string().min(2),
    src: z.union([z.string().min(1), z.object({ src: z.string().min(1) }).passthrough()]),
    file: z.string().regex(/^(airlines|brands)\/[a-z0-9-]+\.(svg|png)$/),
    bytes: z.number().int().positive(),
    ratio: z.number().positive().finite(),
    width: z.number().positive(),
    height: z.number().positive(),
    commonsTitle: z.string().min(5).regex(/\.(svg|png)$/i),
    commonsUrl: z.string().startsWith('https://commons.wikimedia.org/wiki/File:'),
    licence: z.enum(['PD-textlogo', 'PD-shape']),
    trademarkTemplate: z.boolean(),
    uploaded: isoDate,
    retrieved: isoDate,
    sha1: z.string().regex(/^[0-9a-f]{40}$/),
    rendered: z.enum(['svg', 'png']).optional(),
    wordmarkOnly: z.boolean(),
    current: z.enum(['yes', 'check']),
    mono: z.boolean(),
    hoverColour: z.boolean(),
  })
  .strict()
  .superRefine((logo, ctx) => {
    if (logo.kind === 'airline' && !logo.iata) ctx.addIssue({ code: 'custom', message: 'an airline needs its IATA code' });
    if (logo.kind === 'brand' && logo.iata) ctx.addIssue({ code: 'custom', message: 'a brand has no IATA code' });
    if (logo.kind === 'airline' && logo.mono) ctx.addIssue({ code: 'custom', message: 'airline marks are full colour (decision D-3)' });
    if (logo.hoverColour && !logo.mono) ctx.addIssue({ code: 'custom', message: 'only a one-ink mark cross-fades to colour' });
    const folder = logo.kind === 'airline' ? 'airlines/' : 'brands/';
    if (!logo.file.startsWith(folder)) ctx.addIssue({ code: 'custom', message: `${logo.kind} files live in ${folder}` });
    if (Math.abs(logo.width / logo.height - logo.ratio) / logo.ratio > 0.01) ctx.addIssue({ code: 'custom', message: 'width / height disagrees with ratio' });
    if (logo.rendered && !logo.file.endsWith('.png')) ctx.addIssue({ code: 'custom', message: 'a Commons render ships as PNG' });
  });

export type ValidLogoRecord = z.infer<typeof LogoRecordSchema>;
