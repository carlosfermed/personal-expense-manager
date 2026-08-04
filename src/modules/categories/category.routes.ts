import { Router } from "express";

import { requireAuth } from "../../shared/auth/require-auth.js";
import { validateBody, validateParams } from "../../shared/http/validate-request.js";
import { createCategory, deleteCategory, listCategories, updateCategory } from "./category.controller.js";
import { categoryBodySchema, categoryParamsSchema } from "./category.schemas.js";

export const categoryRoutes = Router();

categoryRoutes.use(requireAuth);

categoryRoutes.post("/", validateBody(categoryBodySchema), createCategory);
categoryRoutes.get("/", listCategories);
categoryRoutes.patch(
  "/:id",
  validateParams(categoryParamsSchema),
  validateBody(categoryBodySchema),
  updateCategory
);
categoryRoutes.delete("/:id", validateParams(categoryParamsSchema), deleteCategory);
