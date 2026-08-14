import { Router } from "express";

import { requireAuth } from "../../shared/auth/require-auth.js";
import { validateQuery } from "../../shared/http/validate-request.js";
import { getMonthlySummary } from "./report.controller.js";
import { monthlySummaryQuerySchema } from "./report.schemas.js";

export const reportRoutes = Router();

reportRoutes.use(requireAuth);

reportRoutes.get("/monthly-summary", validateQuery(monthlySummaryQuerySchema), getMonthlySummary);
