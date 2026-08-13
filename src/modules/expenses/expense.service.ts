import { AppError } from "../../shared/errors/app-error.js";
import { errorCodes } from "../../shared/errors/error-codes.js";
import { CategoryRepository } from "../categories/category.repository.js";
import { toExpenseDto } from "./expense.mapper.js";
import { ExpenseRepository } from "./expense.repository.js";
import type { CreateExpenseBodyInput, ExpenseListQueryInput, UpdateExpenseBodyInput } from "./expense.schemas.js";
import type { ExpenseDto, PaginationDto } from "./expense.types.js";

type ExpenseListResult = {
  expenses: ExpenseDto[];
  pagination: PaginationDto;
};

const toDateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);

const normalizeDescriptionForCreate = (description: string | null | undefined) => description ?? null;

const notFoundError = (message: string) => new AppError(404, errorCodes.notFound, message);

export class ExpenseService {
  constructor(
    private readonly expenseRepository = new ExpenseRepository(),
    private readonly categoryRepository = new CategoryRepository()
  ) {}

  async create(userId: string, input: CreateExpenseBodyInput): Promise<ExpenseDto> {
    await this.ensureCategoryBelongsToUser(input.categoryId, userId);

    const expense = await this.expenseRepository.create({
      userId,
      categoryId: input.categoryId,
      title: input.title,
      amount: input.amount,
      date: toDateOnly(input.date),
      description: normalizeDescriptionForCreate(input.description)
    });

    return toExpenseDto(expense);
  }

  async list(userId: string, input: ExpenseListQueryInput): Promise<ExpenseListResult> {
    const { expenses, totalItems } = await this.expenseRepository.listForUser({
      userId,
      page: input.page,
      limit: input.limit,
      ...(input.startDate === undefined ? {} : { startDate: toDateOnly(input.startDate) }),
      ...(input.endDate === undefined ? {} : { endDate: toDateOnly(input.endDate) }),
      ...(input.categoryId === undefined ? {} : { categoryId: input.categoryId }),
      ...(input.minAmount === undefined ? {} : { minAmount: input.minAmount }),
      ...(input.maxAmount === undefined ? {} : { maxAmount: input.maxAmount })
    });

    return {
      expenses: expenses.map(toExpenseDto),
      pagination: {
        page: input.page,
        limit: input.limit,
        totalItems,
        totalPages: Math.ceil(totalItems / input.limit)
      }
    };
  }

  async findById(userId: string, expenseId: string): Promise<ExpenseDto> {
    const expense = await this.expenseRepository.findByIdForUser(expenseId, userId);

    if (!expense) {
      throw notFoundError("Expense not found");
    }

    return toExpenseDto(expense);
  }

  async update(userId: string, expenseId: string, input: UpdateExpenseBodyInput): Promise<ExpenseDto> {
    const expense = await this.expenseRepository.findByIdForUser(expenseId, userId);

    if (!expense) {
      throw notFoundError("Expense not found");
    }

    if (input.categoryId !== undefined) {
      await this.ensureCategoryBelongsToUser(input.categoryId, userId);
    }

    const updatedExpense = await this.expenseRepository.updateForUser({
      id: expenseId,
      userId,
      data: {
        ...(input.title === undefined ? {} : { title: input.title }),
        ...(input.amount === undefined ? {} : { amount: input.amount }),
        ...(input.date === undefined ? {} : { date: toDateOnly(input.date) }),
        ...(input.categoryId === undefined ? {} : { categoryId: input.categoryId }),
        ...(input.description === undefined ? {} : { description: input.description })
      }
    });

    return toExpenseDto(updatedExpense);
  }

  async delete(userId: string, expenseId: string): Promise<void> {
    const expense = await this.expenseRepository.findByIdForUser(expenseId, userId);

    if (!expense) {
      throw notFoundError("Expense not found");
    }

    await this.expenseRepository.deleteForUser(expenseId, userId);
  }

  private async ensureCategoryBelongsToUser(categoryId: string, userId: string): Promise<void> {
    const category = await this.categoryRepository.findByIdForUser(categoryId, userId);

    if (!category) {
      throw notFoundError("Category not found");
    }
  }
}
