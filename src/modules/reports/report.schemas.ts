import { z } from "zod";

export const monthlySummaryQuerySchema = z
  .object({
    year: z.coerce.number().int().min(1970).max(9999),
    month: z.coerce.number().int().min(1).max(12)
  })
  .strict();

export type MonthlySummaryQueryInput = z.infer<typeof monthlySummaryQuerySchema>;
