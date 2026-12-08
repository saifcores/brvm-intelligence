import { z } from 'zod';

const sessionDateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}$/,
    'session_date doit être au format AAAA-MM-JJ',
  )
  .refine((value) => {
    const [year, month, day] = value.split('-').map(Number);
    if (year === undefined || month === undefined || day === undefined) {
      return false;
    }
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "session_date n'est pas une date calendaire valide");

const closeSchema = z
  .string()
  .trim()
  .regex(
    /^\d+(\.\d+)?$/,
    'close doit être un nombre décimal positif ou nul',
  )
  .refine((value) => Number(value) >= 0, 'close doit être ≥ 0');

const volumeSchema = z
  .string()
  .trim()
  .regex(/^\d+$/, 'volume doit être un entier positif ou nul')
  .transform((value) => BigInt(value));

export const csvEodRowSchema = z.object({
  symbol: z
    .string()
    .trim()
    .min(1, 'symbol est obligatoire')
    .max(32, 'symbol est trop long')
    .transform((value) => value.toUpperCase()),
  session_date: sessionDateSchema,
  close: closeSchema,
  volume: z
    .string()
    .trim()
    .optional()
    .transform((value, ctx) => {
      if (value === undefined || value === '') {
        return null;
      }
      const parsed = volumeSchema.safeParse(value);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          ctx.addIssue({
            code: 'custom',
            message: issue.message,
          });
        }
        return z.NEVER;
      }
      return parsed.data;
    }),
  currency: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      if (value === undefined || value === '') {
        return 'XOF';
      }
      return value.toUpperCase();
    })
    .pipe(
      z
        .string()
        .regex(/^[A-Z]{3}$/, 'currency doit être un code à 3 lettres'),
    ),
  name: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      if (value === undefined || value === '') {
        return undefined;
      }
      return value;
    }),
});

export type CsvEodRowInput = z.input<typeof csvEodRowSchema>;
export type CsvEodRow = z.output<typeof csvEodRowSchema>;
