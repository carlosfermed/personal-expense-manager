import { prisma } from "../../db/prisma.js";
import type { CategoryRecord } from "./category.types.js";

type CreateCategoryInput = {
  userId: string;
  name: string;
};

type UpdateCategoryInput = {
  id: string;
  userId: string;
  name: string;
};

export class CategoryRepository {
  create(input: CreateCategoryInput): Promise<CategoryRecord> {
    return prisma.category.create({
      data: input
    });
  }

  listForUser(userId: string): Promise<CategoryRecord[]> {
    return prisma.category.findMany({
      where: { userId },
      orderBy: { name: "asc" }
    });
  }

  findByIdForUser(id: string, userId: string): Promise<CategoryRecord | null> {
    return prisma.category.findFirst({
      where: { id, userId }
    });
  }

  findByNameForUser(name: string, userId: string): Promise<CategoryRecord | null> {
    return prisma.category.findUnique({
      where: {
        userId_name: {
          userId,
          name
        }
      }
    });
  }

  updateForUser(input: UpdateCategoryInput): Promise<CategoryRecord> {
    return prisma.category.update({
      where: {
        id: input.id,
        userId: input.userId
      },
      data: { name: input.name }
    });
  }

  countExpensesForUser(id: string, userId: string): Promise<number> {
    return prisma.expense.count({
      where: {
        categoryId: id,
        userId
      }
    });
  }

  deleteForUser(id: string, userId: string): Promise<void> {
    return prisma.category.delete({
      where: { id, userId }
    }).then(() => undefined);
  }
}
