export type ExpenseCategorySummary = {
  id: string;
  name: string;
};

export type ExpenseAmount = {
  toFixed(decimalPlaces: number): string;
};

export type ExpenseRecord = {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  amount: ExpenseAmount;
  date: Date;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: ExpenseCategorySummary;
};

export type ExpenseDto = {
  id: string;
  title: string;
  amount: string;
  date: string;
  description: string | null;
  category: ExpenseCategorySummary;
  createdAt: string;
  updatedAt: string;
};

export type PaginationDto = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};
