import type { ExpenseDto, ExpenseRecord } from "./expense.types.js";

const toDateOnlyString = (date: Date) => date.toISOString().slice(0, 10);

export const toExpenseDto = (expense: ExpenseRecord): ExpenseDto => ({
  id: expense.id,
  title: expense.title,
  amount: expense.amount.toFixed(2),
  date: toDateOnlyString(expense.date),
  description: expense.description,
  category: {
    id: expense.category.id,
    name: expense.category.name
  },
  createdAt: expense.createdAt.toISOString(),
  updatedAt: expense.updatedAt.toISOString()
});
