import type { Request, Response } from "express";

import type { ExpenseListQueryInput } from "./expense.schemas.js";
import { ExpenseService } from "./expense.service.js";

const expenseService = new ExpenseService();

export const createExpense = async (request: Request, response: Response) => {
  const expense = await expenseService.create(request.auth.userId, request.body);

  response.status(201).json({ data: { expense } });
};

export const listExpenses = async (request: Request, response: Response) => {
  const query = response.locals.validatedQuery as ExpenseListQueryInput;
  const { expenses, pagination } = await expenseService.list(request.auth.userId, query);

  response.status(200).json({ data: expenses, pagination });
};

export const getExpense = async (request: Request, response: Response) => {
  const { id } = request.params as { id: string };
  const expense = await expenseService.findById(request.auth.userId, id);

  response.status(200).json({ data: { expense } });
};

export const updateExpense = async (request: Request, response: Response) => {
  const { id } = request.params as { id: string };
  const expense = await expenseService.update(request.auth.userId, id, request.body);

  response.status(200).json({ data: { expense } });
};

export const deleteExpense = async (request: Request, response: Response) => {
  const { id } = request.params as { id: string };
  await expenseService.delete(request.auth.userId, id);

  response.status(204).send();
};
