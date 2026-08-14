import { prisma } from "../../db/prisma.js";
import type { MonthlySummaryExpenseRecord } from "./report.types.js";

type ListMonthlySummaryExpensesInput = {
  userId: string;
  startDate: Date;
  endDate: Date;
};

export class ReportRepository {
  listMonthlySummaryExpenses(input: ListMonthlySummaryExpensesInput): Promise<MonthlySummaryExpenseRecord[]> {
    return prisma.expense.findMany({
      where: {
        userId: input.userId,
        date: {
          gte: input.startDate,
          lte: input.endDate
        }
      },
      select: {
        amount: true,
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }
}
