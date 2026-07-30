import { z } from "zod";

const categoryNameSchema = z.string().trim().min(1).max(80);

export const categoryBodySchema = z
  .object({
    name: categoryNameSchema
  })
  .strict();

export const categoryParamsSchema = z.object({
  id: z.uuid()
});

export type CategoryBodyInput = z.infer<typeof categoryBodySchema>;
export type CategoryParamsInput = z.infer<typeof categoryParamsSchema>;
