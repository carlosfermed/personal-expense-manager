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

type TestExpense = {
  id: string;
  title: string;
  amount: string;
  date: string;
  description: string | null;
  category: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
};

const uniqueEmail = () => `user-${crypto.randomUUID()}@example.com`;

const registerUser = async (email = uniqueEmail()): Promise<AuthenticatedUser> => {
  const response = await request(app)
    .post("/api/v1/auth/register")
    .send({ email, password: "secure123" })
    .expect(201);

  return response.body.data as AuthenticatedUser;
};

const createCategory = async (accessToken: string, name = "Food"): Promise<TestCategory> => {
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
  }> = {}
): Promise<TestExpense> => {
  const response = await request(app)
    .post("/api/v1/expenses")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({
      title: "Lunch",
      amount: "12.50",
      date: "2026-07-10",
      categoryId,
      description: "Team lunch",
      ...overrides
    })
    .expect(201);

  return response.body.data.expense as TestExpense;
};

describe("expense endpoints", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates an expense for the authenticated user", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");

    const response = await request(app)
      .post("/api/v1/expenses")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({
        title: "Lunch",
        amount: "12.50",
        date: "2026-07-10",
        categoryId: category.id,
        description: "Team lunch"
      })
      .expect(201);

    expect(response.body.data.expense).toMatchObject({
      id: expect.any(String),
      title: "Lunch",
      amount: "12.50",
      date: "2026-07-10",
      description: "Team lunch",
      category: {
        id: category.id,
        name: "Food"
      },
      createdAt: expect.any(String),
      updatedAt: expect.any(String)
    });
    expect(response.body.data.expense).not.toHaveProperty("userId");
    expect(response.body.data.expense).not.toHaveProperty("categoryId");

    const storedExpense = await prisma.expense.findUniqueOrThrow({
      where: { id: response.body.data.expense.id as string }
    });

    expect(storedExpense.userId).toBe(registered.user.id);
    expect(storedExpense.categoryId).toBe(category.id);
  });

  it("rejects invalid expense creation requests", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);

    const response = await request(app)
      .post("/api/v1/expenses")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({
        title: "   ",
        amount: "0",
        date: "2026-02-31",
        categoryId: category.id,
        description: "x".repeat(501)
      })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects expense creation without valid authentication", async () => {
    const response = await request(app)
      .post("/api/v1/expenses")
      .send({
        title: "Lunch",
        amount: "12.50",
        date: "2026-07-10",
        categoryId: crypto.randomUUID()
      })
      .expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("returns not found when creating an expense with a missing category", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .post("/api/v1/expenses")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({
        title: "Lunch",
        amount: "12.50",
        date: "2026-07-10",
        categoryId: crypto.randomUUID()
      })
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("returns not found when creating an expense with another user's category", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(secondUser.accessToken);

    const response = await request(app)
      .post("/api/v1/expenses")
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .send({
        title: "Lunch",
        amount: "12.50",
        date: "2026-07-10",
        categoryId: category.id
      })
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("trims title and description and normalizes empty descriptions to null", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);

    const expense = await createExpense(registered.accessToken, category.id, {
      title: "  Lunch  ",
      description: "   "
    });

    expect(expense.title).toBe("Lunch");
    expect(expense.description).toBeNull();

    const describedExpense = await createExpense(registered.accessToken, category.id, {
      title: "Dinner",
      description: "  Client dinner  "
    });

    expect(describedExpense.description).toBe("Client dinner");
  });

  it("formats response amounts and dates", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);

    const expense = await createExpense(registered.accessToken, category.id, {
      amount: 12.5,
      date: "2026-07-09"
    });

    expect(expense.amount).toBe("12.50");
    expect(expense.date).toBe("2026-07-09");
  });

  it("lists only the authenticated user's expenses ordered by date descending", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const firstCategory = await createCategory(firstUser.accessToken);
    const secondCategory = await createCategory(secondUser.accessToken);
    await createExpense(firstUser.accessToken, firstCategory.id, { title: "Old", date: "2026-07-01" });
    await createExpense(firstUser.accessToken, firstCategory.id, { title: "New", date: "2026-07-10" });
    await createExpense(secondUser.accessToken, secondCategory.id, { title: "Other", date: "2026-07-15" });

    const response = await request(app)
      .get("/api/v1/expenses")
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["New", "Old"]);
    expect(response.body.pagination).toEqual({
      page: 1,
      limit: 20,
      totalItems: 2,
      totalPages: 1
    });
  });

  it("uses default and custom pagination for expense listing", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id, { title: "First", date: "2026-07-01" });
    await createExpense(registered.accessToken, category.id, { title: "Second", date: "2026-07-02" });
    await createExpense(registered.accessToken, category.id, { title: "Third", date: "2026-07-03" });

    const defaultResponse = await request(app)
      .get("/api/v1/expenses")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(defaultResponse.body.pagination).toEqual({
      page: 1,
      limit: 20,
      totalItems: 3,
      totalPages: 1
    });

    const customResponse = await request(app)
      .get("/api/v1/expenses?page=2&limit=2")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(customResponse.body.data.map((expense: TestExpense) => expense.title)).toEqual(["First"]);
    expect(customResponse.body.pagination).toEqual({
      page: 2,
      limit: 2,
      totalItems: 3,
      totalPages: 2
    });
  });

  it("rejects invalid expense listing pagination values", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .get("/api/v1/expenses?page=0&limit=101")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("filters expenses by startDate", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id, { title: "Before", date: "2026-08-01" });
    await createExpense(registered.accessToken, category.id, { title: "On start", date: "2026-08-10" });
    await createExpense(registered.accessToken, category.id, { title: "After", date: "2026-08-15" });

    const response = await request(app)
      .get("/api/v1/expenses?startDate=2026-08-10")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["After", "On start"]);
    expect(response.body.pagination).toMatchObject({ page: 1, limit: 20, totalItems: 2, totalPages: 1 });
  });

  it("filters expenses by endDate", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id, { title: "Before", date: "2026-08-01" });
    await createExpense(registered.accessToken, category.id, { title: "On end", date: "2026-08-10" });
    await createExpense(registered.accessToken, category.id, { title: "After", date: "2026-08-15" });

    const response = await request(app)
      .get("/api/v1/expenses?endDate=2026-08-10")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["On end", "Before"]);
    expect(response.body.pagination).toMatchObject({ page: 1, limit: 20, totalItems: 2, totalPages: 1 });
  });

  it("filters expenses by combined date range", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id, { title: "Too old", date: "2026-07-31" });
    await createExpense(registered.accessToken, category.id, { title: "Middle", date: "2026-08-10" });
    await createExpense(registered.accessToken, category.id, { title: "Too new", date: "2026-09-01" });

    const response = await request(app)
      .get("/api/v1/expenses?startDate=2026-08-01&endDate=2026-08-31")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["Middle"]);
    expect(response.body.pagination).toMatchObject({ totalItems: 1, totalPages: 1 });
  });

  it("filters expenses by categoryId", async () => {
    const registered = await registerUser();
    const food = await createCategory(registered.accessToken, "Food");
    const transport = await createCategory(registered.accessToken, "Transport");
    await createExpense(registered.accessToken, food.id, { title: "Lunch", date: "2026-08-10" });
    await createExpense(registered.accessToken, transport.id, { title: "Train", date: "2026-08-11" });

    const response = await request(app)
      .get(`/api/v1/expenses?categoryId=${transport.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["Train"]);
    expect(response.body.pagination).toMatchObject({ totalItems: 1, totalPages: 1 });
  });

  it("filters expenses by minAmount", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id, { title: "Small", amount: "9.99", date: "2026-08-09" });
    await createExpense(registered.accessToken, category.id, { title: "Exact", amount: "10.00", date: "2026-08-10" });
    await createExpense(registered.accessToken, category.id, { title: "Large", amount: "15.50", date: "2026-08-11" });

    const response = await request(app)
      .get("/api/v1/expenses?minAmount=10")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["Large", "Exact"]);
    expect(response.body.pagination).toMatchObject({ totalItems: 2, totalPages: 1 });
  });

  it("filters expenses by maxAmount", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id, { title: "Small", amount: "9.99", date: "2026-08-09" });
    await createExpense(registered.accessToken, category.id, { title: "Exact", amount: "10.00", date: "2026-08-10" });
    await createExpense(registered.accessToken, category.id, { title: "Large", amount: "15.50", date: "2026-08-11" });

    const response = await request(app)
      .get("/api/v1/expenses?maxAmount=10")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["Exact", "Small"]);
    expect(response.body.pagination).toMatchObject({ totalItems: 2, totalPages: 1 });
  });

  it("combines filters with pagination and keeps the existing expense response shape", async () => {
    const registered = await registerUser();
    const food = await createCategory(registered.accessToken, "Food");
    const transport = await createCategory(registered.accessToken, "Transport");
    await createExpense(registered.accessToken, food.id, {
      title: "Old food",
      amount: "12.00",
      date: "2026-07-31"
    });
    await createExpense(registered.accessToken, food.id, {
      title: "Cheap food",
      amount: "8.00",
      date: "2026-08-09"
    });
    await createExpense(registered.accessToken, food.id, {
      title: "Matching first page",
      amount: "12.00",
      date: "2026-08-11"
    });
    await createExpense(registered.accessToken, food.id, {
      title: "Matching second page",
      amount: "15.00",
      date: "2026-08-10"
    });
    await createExpense(registered.accessToken, transport.id, {
      title: "Wrong category",
      amount: "12.00",
      date: "2026-08-12"
    });

    const response = await request(app)
      .get(
        `/api/v1/expenses?categoryId=${food.id}&startDate=2026-08-01&endDate=2026-08-31&minAmount=10&maxAmount=20&page=2&limit=1`
      )
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      id: expect.any(String),
      title: "Matching second page",
      amount: "15.00",
      date: "2026-08-10",
      description: "Team lunch",
      category: {
        id: food.id,
        name: "Food"
      },
      createdAt: expect.any(String),
      updatedAt: expect.any(String)
    });
    expect(response.body.data[0]).not.toHaveProperty("userId");
    expect(response.body.data[0]).not.toHaveProperty("categoryId");
    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 1,
      totalItems: 2,
      totalPages: 2
    });
  });

  it("filters only the authenticated user's expenses", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const firstCategory = await createCategory(firstUser.accessToken, "Food");
    const secondCategory = await createCategory(secondUser.accessToken, "Food");
    await createExpense(firstUser.accessToken, firstCategory.id, { title: "Mine", date: "2026-08-10" });
    await createExpense(secondUser.accessToken, secondCategory.id, { title: "Other", date: "2026-08-11" });

    const response = await request(app)
      .get("/api/v1/expenses?startDate=2026-08-01&endDate=2026-08-31")
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(200);

    expect(response.body.data.map((expense: TestExpense) => expense.title)).toEqual(["Mine"]);
    expect(response.body.pagination).toMatchObject({ totalItems: 1, totalPages: 1 });
  });

  it("returns an empty list when filtering by another user's category", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const firstCategory = await createCategory(firstUser.accessToken, "Food");
    const secondCategory = await createCategory(secondUser.accessToken, "Food");
    await createExpense(firstUser.accessToken, firstCategory.id, { title: "Mine" });
    await createExpense(secondUser.accessToken, secondCategory.id, { title: "Other" });

    const response = await request(app)
      .get(`/api/v1/expenses?categoryId=${secondCategory.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(200);

    expect(response.body.data).toEqual([]);
    expect(response.body.pagination).toEqual({
      page: 1,
      limit: 20,
      totalItems: 0,
      totalPages: 0
    });
  });

  it("returns an empty list when filtering by a missing category", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    await createExpense(registered.accessToken, category.id);

    const response = await request(app)
      .get(`/api/v1/expenses?categoryId=${crypto.randomUUID()}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data).toEqual([]);
    expect(response.body.pagination).toEqual({
      page: 1,
      limit: 20,
      totalItems: 0,
      totalPages: 0
    });
  });

  it("rejects invalid expense filter values", async () => {
    const registered = await registerUser();
    const invalidQueries = [
      "startDate=2026-02-31",
      "endDate=2026-13-01",
      "categoryId=not-a-uuid",
      "minAmount=0",
      "maxAmount=12.345",
      "startDate=2026-08-31&endDate=2026-08-01",
      "minAmount=20&maxAmount=10",
      "unknown=value"
    ];

    for (const query of invalidQueries) {
      const response = await request(app)
        .get(`/api/v1/expenses?${query}`)
        .set("Authorization", `Bearer ${registered.accessToken}`)
        .expect(400);

      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("rejects expense listing without valid authentication", async () => {
    const response = await request(app).get("/api/v1/expenses").expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("retrieves the authenticated user's expense by ID", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    const expense = await createExpense(registered.accessToken, category.id);

    const response = await request(app)
      .get(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(200);

    expect(response.body.data.expense).toEqual(expense);
  });

  it("rejects expense retrieval without valid authentication", async () => {
    const response = await request(app).get(`/api/v1/expenses/${crypto.randomUUID()}`).expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("returns not found when retrieving another user's expense", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(secondUser.accessToken);
    const expense = await createExpense(secondUser.accessToken, category.id);

    const response = await request(app)
      .get(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("returns not found when retrieving a missing expense", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .get(`/api/v1/expenses/${crypto.randomUUID()}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("updates the authenticated user's expense", async () => {
    const registered = await registerUser();
    const food = await createCategory(registered.accessToken, "Food");
    const transport = await createCategory(registered.accessToken, "Transport");
    const expense = await createExpense(registered.accessToken, food.id);

    const response = await request(app)
      .patch(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({
        title: "  Train  ",
        amount: "3.40",
        date: "2026-07-11",
        categoryId: transport.id,
        description: null
      })
      .expect(200);

    expect(response.body.data.expense).toMatchObject({
      id: expense.id,
      title: "Train",
      amount: "3.40",
      date: "2026-07-11",
      description: null,
      category: {
        id: transport.id,
        name: "Transport"
      },
      createdAt: expense.createdAt,
      updatedAt: expect.any(String)
    });
  });

  it("rejects invalid expense update requests", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    const expense = await createExpense(registered.accessToken, category.id);

    const response = await request(app)
      .patch(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({
        title: "x".repeat(121),
        amount: "12.345",
        date: "2026-13-01"
      })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects expense update requests with no supported fields", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    const expense = await createExpense(registered.accessToken, category.id);

    const response = await request(app)
      .patch(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({})
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects expense update without valid authentication", async () => {
    const response = await request(app)
      .patch(`/api/v1/expenses/${crypto.randomUUID()}`)
      .send({ title: "Lunch" })
      .expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("returns not found when updating another user's expense", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(secondUser.accessToken);
    const expense = await createExpense(secondUser.accessToken, category.id);

    const response = await request(app)
      .patch(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .send({ title: "Updated" })
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("returns not found when updating an expense to another user's category", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const firstCategory = await createCategory(firstUser.accessToken);
    const secondCategory = await createCategory(secondUser.accessToken);
    const expense = await createExpense(firstUser.accessToken, firstCategory.id);

    const response = await request(app)
      .patch(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .send({ categoryId: secondCategory.id })
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("deletes the authenticated user's expense", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken);
    const expense = await createExpense(registered.accessToken, category.id);

    await request(app)
      .delete(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(204);

    await expect(prisma.expense.findUnique({ where: { id: expense.id } })).resolves.toBeNull();
  });

  it("rejects expense deletion without valid authentication", async () => {
    const response = await request(app).delete(`/api/v1/expenses/${crypto.randomUUID()}`).expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("returns not found when deleting another user's expense", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(secondUser.accessToken);
    const expense = await createExpense(secondUser.accessToken, category.id);

    const response = await request(app)
      .delete(`/api/v1/expenses/${expense.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("returns not found when deleting a missing expense", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .delete(`/api/v1/expenses/${crypto.randomUUID()}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
