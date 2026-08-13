import { z } from "zod";

const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;
const decimalPattern = /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/;

const isRealDateOnly = (value: string) => {
  if (!dateOnlyPattern.test(value)) {
    return false;
  }

  const [yearText, monthText, dayText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const amountSchema = z.union([z.string(), z.number()]).transform((value, context) => {
  const amount = typeof value === "number" ? String(value) : value.trim();

  if (!decimalPattern.test(amount) || Number(amount) <= 0) {
    context.addIssue({
      code: "custom",
      message: "Amount must be greater than zero and have at most two decimal places"
    });
    return z.NEVER;
  }

  return Number(amount).toFixed(2);
});

const dateOnlySchema = z.string().refine(isRealDateOnly, {
  message: "Date must be a real date in YYYY-MM-DD format"
});

const titleSchema = z.string().trim().min(1).max(120);
const categoryIdSchema = z.uuid();
const descriptionSchema = z
  .union([z.string().trim().max(500), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    if (value === null || value.length === 0) {
      return null;
    }

    return value;
  });

export const createExpenseBodySchema = z
  .object({
    title: titleSchema,
    amount: amountSchema,
    date: dateOnlySchema,
    categoryId: categoryIdSchema,
    description: descriptionSchema
  })
  .strict();

export const updateExpenseBodySchema = z
  .object({
    title: titleSchema.optional(),
    amount: amountSchema.optional(),
    date: dateOnlySchema.optional(),
    categoryId: categoryIdSchema.optional(),
    description: descriptionSchema
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one supported field is required"
  });

export const expenseParamsSchema = z.object({
  id: z.uuid()
});

export const expenseListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    startDate: dateOnlySchema.optional(),
    endDate: dateOnlySchema.optional(),
    categoryId: categoryIdSchema.optional(),
    minAmount: amountSchema.optional(),
    maxAmount: amountSchema.optional()
  })
  .strict()
  .refine(
    (value) => value.startDate === undefined || value.endDate === undefined || value.startDate <= value.endDate,
    {
      message: "startDate must be less than or equal to endDate"
    }
  )
  .refine(
    (value) => value.minAmount === undefined || value.maxAmount === undefined || Number(value.minAmount) <= Number(value.maxAmount),
    {
      message: "minAmount must be less than or equal to maxAmount"
    }
  );

export type CreateExpenseBodyInput = z.infer<typeof createExpenseBodySchema>;
export type UpdateExpenseBodyInput = z.infer<typeof updateExpenseBodySchema>;
export type ExpenseParamsInput = z.infer<typeof expenseParamsSchema>;
export type ExpenseListQueryInput = z.infer<typeof expenseListQuerySchema>;
