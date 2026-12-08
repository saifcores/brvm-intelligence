import { z } from 'zod';

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'doit être au format AAAA-MM-JJ');

export const listImportsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type ListImportsQuery = z.infer<typeof listImportsQuerySchema>;

export const instrumentIdParamSchema = z.string().min(1);

export const listPricesQuerySchema = z
  .object({
    from: isoDate.optional(),
    to: isoDate.optional(),
  })
  .refine(
    (value) =>
      value.from === undefined ||
      value.to === undefined ||
      value.from <= value.to,
    { message: '`from` doit être ≤ `to`', path: ['from'] },
  );

export type ListPricesQuery = z.infer<typeof listPricesQuerySchema>;
