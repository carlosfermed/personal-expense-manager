import { Router } from "express";

import { requireAuth } from "../../shared/auth/require-auth.js";
import { asyncHandler } from "../../shared/http/async-handler.js";
import { validateBody, validateParams } from "../../shared/http/validate-request.js";
import { createCategory, deleteCategory, listCategories, updateCategory } from "./category.controller.js";
import { categoryBodySchema, categoryParamsSchema } from "./category.schemas.js";

export const categoryRoutes = Router();

categoryRoutes.use(requireAuth);

categoryRoutes.post("/", validateBody(categoryBodySchema), asyncHandler(createCategory));
categoryRoutes.get("/", asyncHandler(listCategories));
categoryRoutes.patch(
  "/:id",
  validateParams(categoryParamsSchema),
  validateBody(categoryBodySchema),
  asyncHandler(updateCategory)
);
categoryRoutes.delete("/:id", validateParams(categoryParamsSchema), asyncHandler(deleteCategory));
