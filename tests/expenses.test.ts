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
