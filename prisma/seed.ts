import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

import { hashPassword } from "../src/shared/auth/password.js";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

if (process.env["NODE_ENV"] === "production") {
  throw new Error("Refusing to seed the database when NODE_ENV is production");
}

const databaseUrl = process.env["DATABASE_URL"];

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl })
});

const demoPassword = "Password123!";

const demoUsers = [
  {
    email: "demo.alba@example.com",
    categories: ["Food", "Transport", "Rent"]
  },
  {
    email: "demo.bruno@example.com",
    categories: ["Food", "Health", "Education"]
  },
  {
    email: "demo.carla@example.com",
    categories: ["Groceries", "Entertainment", "Utilities"]
  }
] as const;

const seed = async () => {
  const passwordHash = await hashPassword(demoPassword);

  for (const demoUser of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: demoUser.email },
      update: { passwordHash },
      create: {
        email: demoUser.email,
        passwordHash
      }
    });

    for (const categoryName of demoUser.categories) {
      await prisma.category.upsert({
        where: {
          userId_name: {
            userId: user.id,
            name: categoryName
          }
        },
        update: {},
        create: {
          userId: user.id,
          name: categoryName
        }
      });
    }
  }

  console.log(`Seeded ${demoUsers.length} demo users. Password: ${demoPassword}`);
};

try {
  await seed();
} finally {
  await prisma.$disconnect();
}
