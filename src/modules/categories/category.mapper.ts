import type { CategoryDto, CategoryRecord } from "./category.types.js";

export const toCategoryDto = (category: CategoryRecord): CategoryDto => ({
  id: category.id,
  name: category.name,
  createdAt: category.createdAt.toISOString(),
  updatedAt: category.updatedAt.toISOString()
});
