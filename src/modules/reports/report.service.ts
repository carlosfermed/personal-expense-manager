import { toMonthlySummaryDto } from "./report.mapper.js";
import { ReportRepository } from "./report.repository.js";
import type { MonthlySummaryQueryInput } from "./report.schemas.js";
import type { MonthlySummaryDto } from "./report.types.js";

type MutableCategorySummary = {
  categoryId: string;
  categoryName: string;
  totalAmountCents: number;
  expenseCount: number;
};

const toMonthStart = (year: number, month: number) => new Date(Date.UTC(year, month - 1, 1));

const toMonthEnd = (year: number, month: number) => new Date(Date.UTC(year, month, 0));

const toAmountCents = (amount: string) => {
  const [whole, cents = "00"] = amount.split(".");

  return Number(whole) * 100 + Number(cents.padEnd(2, "0"));
};

export class ReportService {
  constructor(private readonly reportRepository = new ReportRepository()) {}

  async getMonthlySummary(userId: string, input: MonthlySummaryQueryInput): Promise<MonthlySummaryDto> {
    const expenses = await this.reportRepository.listMonthlySummaryExpenses({
      userId,
      startDate: toMonthStart(input.year, input.month),
      endDate: toMonthEnd(input.year, input.month)
    });
    const categorySummaries = new Map<string, MutableCategorySummary>();

    let totalAmountCents = 0;

    for (const expense of expenses) {
      const amountCents = toAmountCents(expense.amount.toFixed(2));
      totalAmountCents += amountCents;

      const current = categorySummaries.get(expense.category.id) ?? {
        categoryId: expense.category.id,
        categoryName: expense.category.name,
        totalAmountCents: 0,
        expenseCount: 0
      };

      current.totalAmountCents += amountCents;
      current.expenseCount += 1;
      categorySummaries.set(expense.category.id, current);
    }

    const byCategory = Array.from(categorySummaries.values()).sort((first, second) => {
      if (second.totalAmountCents !== first.totalAmountCents) {
        return second.totalAmountCents - first.totalAmountCents;
      }

      return first.categoryName.localeCompare(second.categoryName);
    });

    return toMonthlySummaryDto({
      year: input.year,
      month: input.month,
      totalAmountCents,
      expenseCount: expenses.length,
      byCategory
    });
  }
}
