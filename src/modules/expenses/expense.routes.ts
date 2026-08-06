import { Router } from "express";

import { requireAuth } from "../../shared/auth/require-auth.js";
import { validateBody, validateParams, validateQuery } from "../../shared/http/validate-request.js";
import { createExpense, deleteExpense, getExpense, listExpenses, updateExpense } from "./expense.controller.js";
import {
  createExpenseBodySchema,
  expenseListQuerySchema,
  expenseParamsSchema,
  updateExpenseBodySchema
} from "./expense.schemas.js";

export const expenseRoutes = Router();

expenseRoutes.use(requireAuth);

expenseRoutes.post("/", validateBody(createExpenseBodySchema), createExpense);
expenseRoutes.get("/", validateQuery(expenseListQuerySchema), listExpenses);
expenseRoutes.get("/:id", validateParams(expenseParamsSchema), getExpense);
expenseRoutes.patch(
  "/:id",
  validateParams(expenseParamsSchema),
  validateBody(updateExpenseBodySchema),
  updateExpense
);
expenseRoutes.delete("/:id", validateParams(expenseParamsSchema), deleteExpense);
