import { Router } from "express";

import { requireAuth } from "../../shared/auth/require-auth.js";
import { validateBody } from "../../shared/http/validate-request.js";
import { login, me, register } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.schemas.js";

export const authRoutes = Router();

authRoutes.post("/register", validateBody(registerSchema), register);
authRoutes.post("/login", validateBody(loginSchema), login);
authRoutes.get("/me", requireAuth, me);
