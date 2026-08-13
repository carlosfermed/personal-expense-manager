import { prisma } from "../../db/prisma.js";
import type { ExpenseRecord } from "./expense.types.js";

const expenseInclude = {
  category: {
    select: {
      id: true,
      name: true
    }
  }
};

type CreateExpenseInput = {
  userId: string;
  categoryId: string;
  title: string;
  amount: string;
  date: Date;
  description: string | null;
};

type UpdateExpenseInput = {
  id: string;
  userId: string;
  data: Partial<{
    categoryId: string;
    title: string;
    amount: string;
    date: Date;
    description: string | null;
  }>;
};

type ListExpensesInput = {
  userId: string;
  page: number;
  limit: number;
  startDate?: Date;
  endDate?: Date;
  categoryId?: string;
  minAmount?: string;
  maxAmount?: string;
};

export class ExpenseRepository {
  create(input: CreateExpenseInput): Promise<ExpenseRecord> {
    return prisma.expense.create({
      data: input,
      include: expenseInclude
    });
  }

  async listForUser(input: ListExpensesInput): Promise<{ expenses: ExpenseRecord[]; totalItems: number }> {
    const where = {
      userId: input.userId,
      ...(input.categoryId === undefined ? {} : { categoryId: input.categoryId }),
      ...(input.startDate === undefined && input.endDate === undefined
        ? {}
        : {
            date: {
              ...(input.startDate === undefined ? {} : { gte: input.startDate }),
              ...(input.endDate === undefined ? {} : { lte: input.endDate })
            }
          }),
      ...(input.minAmount === undefined && input.maxAmount === undefined
        ? {}
        : {
            amount: {
              ...(input.minAmount === undefined ? {} : { gte: input.minAmount }),
              ...(input.maxAmount === undefined ? {} : { lte: input.maxAmount })
            }
          })
    };
    const skip = (input.page - 1) * input.limit;

    const [expenses, totalItems] = await prisma.$transaction([
      prisma.expense.findMany({
        where,
        include: expenseInclude,
        orderBy: { date: "desc" },
        skip,
        take: input.limit
      }),
      prisma.expense.count({ where })
    ]);

    return { expenses, totalItems };
  }

  findByIdForUser(id: string, userId: string): Promise<ExpenseRecord | null> {
    return prisma.expense.findFirst({
      where: { id, userId },
      include: expenseInclude
    });
  }

  updateForUser(input: UpdateExpenseInput): Promise<ExpenseRecord> {
    return prisma.expense.update({
      where: {
        id: input.id,
        userId: input.userId
      },
      data: input.data,
      include: expenseInclude
    });
  }

  deleteForUser(id: string, userId: string): Promise<void> {
    return prisma.expense.delete({
      where: { id, userId }
    }).then(() => undefined);
  }
}
