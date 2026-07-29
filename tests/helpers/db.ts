import { prisma } from "../../src/db/prisma.js";

export const resetDatabase = async () => {
  await prisma.expense.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
};
