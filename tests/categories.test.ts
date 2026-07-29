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

const uniqueEmail = () => `user-${crypto.randomUUID()}@example.com`;

const registerUser = async (email = uniqueEmail()): Promise<AuthenticatedUser> => {
  const response = await request(app)
    .post("/api/v1/auth/register")
    .send({ email, password: "secure123" })
    .expect(201);

  return response.body.data as AuthenticatedUser;
};

const createCategory = async (accessToken: string, name: string) => {
  const response = await request(app)
    .post("/api/v1/categories")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({ name })
    .expect(201);

  return response.body.data.category as {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
  };
};

describe("category endpoints", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a category for the authenticated user", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "Food" })
      .expect(201);

    expect(response.body.data.category).toMatchObject({
      id: expect.any(String),
      name: "Food",
      createdAt: expect.any(String),
      updatedAt: expect.any(String)
    });
    expect(response.body.data.category).not.toHaveProperty("userId");

    const storedCategory = await prisma.category.findUniqueOrThrow({
      where: { id: response.body.data.category.id as string }
    });

    expect(storedCategory.userId).toBe(registered.user.id);
    expect(storedCategory.name).toBe("Food");
  });

  it("rejects invalid category creation requests", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "   " })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("normalizes category names on creation", async () => {
    const registered = await registerUser();

    const category = await createCategory(registered.accessToken, "  FAST FOOD  ");

    expect(category.name).toBe("Fast food");
  });

  it("rejects category creation without valid authentication", async () => {
    const response = await request(app).post("/api/v1/categories").send({ name: "Food" }).expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("rejects duplicate category creation for the same user", async () => {
    const registered = await registerUser();
    await createCategory(registered.accessToken, "Food");

    const response = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "Food" })
      .expect(409);

    expect(response.body.error).toMatchObject({
      code: "CONFLICT",
      message: "Category name already exists"
    });
  });

  it("rejects duplicate category creation with case-only variants for the same user", async () => {
    const registered = await registerUser();
    await createCategory(registered.accessToken, "Food");

    const response = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "fOoD" })
      .expect(409);

    expect(response.body.error.code).toBe("CONFLICT");
  });

  it("allows different users to create categories with the same name", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();

    const firstCategory = await createCategory(firstUser.accessToken, "Food");
    const secondCategory = await createCategory(secondUser.accessToken, "Food");

    expect(firstCategory.name).toBe("Food");
    expect(secondCategory.name).toBe("Food");
    expect(firstCategory.id).not.toBe(secondCategory.id);
  });

  it("lists only the authenticated user's categories ordered by normalized name", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    await createCategory(firstUser.accessToken, "transport");
    await createCategory(firstUser.accessToken, "Food");
    await createCategory(firstUser.accessToken, "education");
    await createCategory(secondUser.accessToken, "Rent");

    const response = await request(app)
      .get("/api/v1/categories")
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(200);

    expect(response.body.data.categories.map((category: { name: string }) => category.name)).toEqual([
      "Education",
      "Food",
      "Transport"
    ]);
  });

  it("rejects category listing without valid authentication", async () => {
    const response = await request(app).get("/api/v1/categories").expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("updates the authenticated user's category", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "Groceries" })
      .expect(200);

    expect(response.body.data.category).toMatchObject({
      id: category.id,
      name: "Groceries",
      createdAt: category.createdAt,
      updatedAt: expect.any(String)
    });
  });

  it("rejects invalid category update requests", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "x".repeat(81) })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects category update requests with invalid route params", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .patch("/api/v1/categories/not-a-valid-id")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "Food" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("normalizes category names on update", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "  FAST FOOD  " })
      .expect(200);

    expect(response.body.data.category.name).toBe("Fast food");
  });

  it("rejects category update without valid authentication", async () => {
    const response = await request(app)
      .patch(`/api/v1/categories/${crypto.randomUUID()}`)
      .send({ name: "Food" })
      .expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("returns not found when updating another user's category", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(secondUser.accessToken, "Food");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .send({ name: "Groceries" })
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("rejects category update to a duplicate name for the same user", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");
    await createCategory(registered.accessToken, "Transport");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "Transport" })
      .expect(409);

    expect(response.body.error.code).toBe("CONFLICT");
  });

  it("rejects category update to a case-only duplicate for the same user", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");
    await createCategory(registered.accessToken, "Transport");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .send({ name: "tRaNsPoRt" })
      .expect(409);

    expect(response.body.error.code).toBe("CONFLICT");
  });

  it("allows category update to a name used by a different user", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(firstUser.accessToken, "Food");
    await createCategory(secondUser.accessToken, "Transport");

    const response = await request(app)
      .patch(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .send({ name: "Transport" })
      .expect(200);

    expect(response.body.data.category.name).toBe("Transport");
  });

  it("deletes the authenticated user's unused category", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");

    await request(app)
      .delete(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(204);

    await expect(prisma.category.findUnique({ where: { id: category.id } })).resolves.toBeNull();
  });

  it("rejects category deletion without valid authentication", async () => {
    const response = await request(app).delete(`/api/v1/categories/${crypto.randomUUID()}`).expect(401);

    expect(response.body.error.code).toBe("AUTHENTICATION_ERROR");
  });

  it("rejects category deletion requests with invalid route params", async () => {
    const registered = await registerUser();

    const response = await request(app)
      .delete("/api/v1/categories/not-a-valid-id")
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns not found when deleting another user's category", async () => {
    const firstUser = await registerUser();
    const secondUser = await registerUser();
    const category = await createCategory(secondUser.accessToken, "Food");

    const response = await request(app)
      .delete(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${firstUser.accessToken}`)
      .expect(404);

    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("rejects category deletion for a category used by existing expenses", async () => {
    const registered = await registerUser();
    const category = await createCategory(registered.accessToken, "Food");
    await prisma.expense.create({
      data: {
        userId: registered.user.id,
        categoryId: category.id,
        title: "Lunch",
        amount: "12.50",
        date: new Date("2026-07-10T00:00:00.000Z")
      }
    });

    const response = await request(app)
      .delete(`/api/v1/categories/${category.id}`)
      .set("Authorization", `Bearer ${registered.accessToken}`)
      .expect(409);

    expect(response.body.error).toMatchObject({
      code: "CONFLICT",
      message: "Category cannot be deleted because it is used by existing expenses"
    });
  });
});
