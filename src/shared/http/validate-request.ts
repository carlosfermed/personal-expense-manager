import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export const validateBody =
  (schema: ZodType) => (request: Request, _response: Response, next: NextFunction) => {
    request.body = schema.parse(request.body);
    next();
  };

export const validateParams =
  (schema: ZodType) => (request: Request, _response: Response, next: NextFunction) => {
    request.params = schema.parse(request.params) as Request["params"];
    next();
  };

export const validateQuery =
  (schema: ZodType) => (request: Request, response: Response, next: NextFunction) => {
    response.locals.validatedQuery = schema.parse(request.query);
    next();
  };
