import { AppError } from "../../shared/errors/app-error.js";
import { errorCodes } from "../../shared/errors/error-codes.js";
import { toCategoryDto } from "./category.mapper.js";
import { CategoryRepository } from "./category.repository.js";
import type { CategoryBodyInput } from "./category.schemas.js";
import type { CategoryDto } from "./category.types.js";

const normalizeCategoryName = (name: string) => {
  const trimmed = name.trim().toLowerCase();

  if (trimmed.length === 0) {
    return trimmed;
  }

  return `${trimmed[0]?.toUpperCase()}${trimmed.slice(1)}`;
};

export class CategoryService {
  constructor(private readonly categoryRepository = new CategoryRepository()) {}

  async create(userId: string, input: CategoryBodyInput): Promise<CategoryDto> {
    const name = normalizeCategoryName(input.name);
    const existingCategory = await this.categoryRepository.findByNameForUser(name, userId);

    if (existingCategory) {
      throw new AppError(409, errorCodes.conflict, "Category name already exists");
    }

    const category = await this.categoryRepository.create({ userId, name });

    return toCategoryDto(category);
  }

  async list(userId: string): Promise<CategoryDto[]> {
    const categories = await this.categoryRepository.listForUser(userId);

    return categories.map(toCategoryDto);
  }

  async update(userId: string, categoryId: string, input: CategoryBodyInput): Promise<CategoryDto> {
    const category = await this.categoryRepository.findByIdForUser(categoryId, userId);

    if (!category) {
      throw new AppError(404, errorCodes.notFound, "Category not found");
    }

    const name = normalizeCategoryName(input.name);
    const existingCategory = await this.categoryRepository.findByNameForUser(name, userId);

    if (existingCategory && existingCategory.id !== categoryId) {
      throw new AppError(409, errorCodes.conflict, "Category name already exists");
    }

    const updatedCategory = await this.categoryRepository.updateForUser({ id: categoryId, userId, name });

    return toCategoryDto(updatedCategory);
  }

  async delete(userId: string, categoryId: string): Promise<void> {
    const category = await this.categoryRepository.findByIdForUser(categoryId, userId);

    if (!category) {
      throw new AppError(404, errorCodes.notFound, "Category not found");
    }

    const expenseCount = await this.categoryRepository.countExpensesForUser(categoryId, userId);

    if (expenseCount > 0) {
      throw new AppError(409, errorCodes.conflict, "Category cannot be deleted because it is used by existing expenses");
    }

    await this.categoryRepository.deleteForUser(categoryId, userId);
  }
}
