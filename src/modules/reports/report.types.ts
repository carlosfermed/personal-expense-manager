export type ReportAmount = {
  toFixed(decimalPlaces: number): string;
};

export type MonthlySummaryExpenseRecord = {
  amount: ReportAmount;
  category: {
    id: string;
    name: string;
  };
};

export type MonthlySummaryCategoryDto = {
  categoryId: string;
  categoryName: string;
  totalAmount: string;
  expenseCount: number;
};

export type MonthlySummaryDto = {
  year: number;
  month: number;
  totalAmount: string;
  expenseCount: number;
  byCategory: MonthlySummaryCategoryDto[];
};
