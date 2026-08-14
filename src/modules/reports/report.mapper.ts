import type { MonthlySummaryCategoryDto, MonthlySummaryDto } from "./report.types.js";

type MonthlySummaryCategory = {
  categoryId: string;
  categoryName: string;
  totalAmountCents: number;
  expenseCount: number;
};

type MonthlySummary = {
  year: number;
  month: number;
  totalAmountCents: number;
  expenseCount: number;
  byCategory: MonthlySummaryCategory[];
};

const formatAmount = (amountCents: number) => (amountCents / 100).toFixed(2);

const toMonthlySummaryCategoryDto = (category: MonthlySummaryCategory): MonthlySummaryCategoryDto => ({
  categoryId: category.categoryId,
  categoryName: category.categoryName,
  totalAmount: formatAmount(category.totalAmountCents),
  expenseCount: category.expenseCount
});

export const toMonthlySummaryDto = (summary: MonthlySummary): MonthlySummaryDto => ({
  year: summary.year,
  month: summary.month,
  totalAmount: formatAmount(summary.totalAmountCents),
  expenseCount: summary.expenseCount,
  byCategory: summary.byCategory.map(toMonthlySummaryCategoryDto)
});
