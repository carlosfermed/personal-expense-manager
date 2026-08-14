import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/db/prisma.js";
import { resetDatabase } from "./helpers/db.js";

type AuthenticatedUser = {
  user: {
    id: string;
    email: string;
    createdAt: string;
  };
  accessToken: string;
};

type TestCategory = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

type MonthlySummaryResponse = {
  year: number;
  month: number;
  totalAmount: string;
  expenseCount: number;
  byCategory: {
    categoryId: string;
    categoryName: string;
    totalAmount: string;
    expenseCount: number;
  }[];
};

const uniqueEmail = () => `user-${crypto.randomUUID()}@example.com`;

const registerUser = async (email = uniqueEmail()): Promise<AuthenticatedUser> => {
  const response = await request(app)
    .post("/api/v1/auth/register")
    .send({ email, password: "secure123" })
    .expect(201);

  return response.body.data as AuthenticatedUser;
};

const createCategory = async (accessToken: string, name: string): Promise<TestCategory> => {
  const response = await request(app)
    .post("/api/v1/categories")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({ name })
    .expect(201);

  return response.body.data.category as TestCategory;
};

const createExpense = async (
  accessToken: string,
  categoryId: string,
  overrides: Partial<{
    title: string;
    amount: string | number;
    date: string;
    description: string | null;
  }>
) => {
  await request(app)
    .post("/api/v1/expenses")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      title: "Expense",
      amount: "10.00",
      date: "2026-08-10",
      categoryId,
      ...overrides
    })
    .expect(201);
};

const getMonthlySummary = async (accessToken: string, query: string) => {
  const response = await request(app)
    .get(`/api/v1/reports/monthly-summary${query}`)
    .set("Authorization", `Bearer ${accessToken}`)
    .expect(200);

  return response.body.data as MonthlySummaryResponse;
};

describe("report endpoints", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("returns a monthly summary for the authenticated user's selected month", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const food = await createCategory(firstUser.accessToken, "Food");
    const transport = await createCategory(firstUser.accessToken, "Transport");
    const books = await createCategory(firstUser.accessToken, "Books");
    const otherUserCategory = await createCategory(secondUser.accessToken, "Food");

    await createExpense(firstUser.accessToken, food.id, { title: "Before", amount: "999.99", date: "2026-07-31" });
    await createExpense(firstUser.accessToken, food.id, { title: "First day", amount: "10.10", date: "2026-08-01" });
    await createExpense(firstUser.accessToken, food.id, { title: "Lunch", amount: "20.20", date: "2026-08-10" });
    await createExpense(firstUser.accessToken, transport.id, { title: "Train", amount: "30.30", date: "2026-08-15" });
    await createExpense(firstUser.accessToken, books.id, { title: "Novel", amount: "30.30", date: "2026-08-20" });
    await createExpense(firstUser.accessToken, food.id, { title: "Last day", amount: "5.05", date: "2026-08-31" });
    await createExpense(firstUser.accessToken, food.id, { title: "After", amount: "999.99", date: "2026-09-01" });
    await createExpense(secondUser.accessToken, otherUserCategory.id, {
      title: "Other user",
      amount: "500.00",
      date: "2026-08-10"
    });

    const summary = await getMonthlySummary(firstUser.accessToken, "?year=2026&month=8");

    expect(summary).toEqual({
      year: 2026,
      month: 8,
      totalAmount: "95.95",
      expenseCount: 5,
      byCategory: [
        {
          categoryId: food.id,
          categoryName: "Food",
          totalAmount: "35.35",
          expenseCount: 3
        },
        {
          categoryId: books.id,
          categoryName: "Books",
          totalAmount: "30.30",
          expenseCount: 1
        },
        {
          categoryId: transport.id,
          categoryName: "Transport",
          totalAmount: "30.30",
          expenseCount: 1
        }
      ]
    });
  });

  it("returns zero totals and no category groups for an empty month", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");
    await createExpense(registered.accessToken, category.id, { amount: "10.00", date: "2026-07-31" });

    const summary = await getMonthlySummary(registered.accessToken, "?year=2026&month=8");

    expect(summary).toEqual({
      year: 2026,
      month: 8,
      totalAmount: "0.00",
      expenseCount: 0,
      byCategory: []
    });
  });

  it("rejects missing monthly summary query parameters", async () => {
    const registered = await registerUser();

    const missingYearResponse = await request(app)
      .get("/api/v1/reports/monthly-summary?month=8")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(400);

    const missingMonthResponse = await request(app)
      .get("/api/v1/reports/monthly-summary?year=2026")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(400);

    expect(missingYearResponse.body.error.code).toBe("VALIDATION_ERROR");
    expect(missingMonthResponse.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects invalid monthly summary year values", async () => {
    const registered = await registerUser();

    for (const year of ["1969", "10000", "2026.5", "not-a-year"]) {
      const response = await request(app)
        .get(`/api/v1/reports/monthly-summary?year=${year}&month=8`)
        .set("Authorization", `Bearer ${registered.accessToken}`)
        .expect(400);

      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("rejects invalid monthly summary month values", async () => {
    const registered = await registerUser();

    for (const month of ["0", "13", "8.5", "not-a-month"]) {
      const response = await request(app)
        .get(`/api/v1/reports/monthly-summary?year=2026&month=${month}`)
        .set("Authorization", `Bearer ${registered.accessToken}`)
        .expect(400);

      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("rejects unknown monthly summary query parameters", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .get("/api/v1/reports/monthly-summary?year=2026&month=8&categoryId=extra")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects monthly summary requests without valid authentication", async () => {
    const response = await request(app).get("/api/v1/reports/monthly-summary?year=2026&month=8").expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });
});
