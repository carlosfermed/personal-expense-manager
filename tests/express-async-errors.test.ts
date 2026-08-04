import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";

import { AppError } from "../src/shared/errors/app-error.js";
import { errorCodes } from "../src/shared/errors/error-codes.js";
import { errorHandler } from "../src/shared/errors/error-handler.js";

describe("Express 5 async error handling", () => {
  it("forwards rejected route promises to the centralized error handler", async () => {
    const app = express();

    app.get("/async-error", async () => {
      throw new AppError(409, errorCodes.conflict, "Async conflict");
    });

    app.use(errorHandler);

    const response = await request(app).get("/async-error").expect(409);

    expect(response.body).toEqual({
      error: {
        code: "CONFLICT",
        message: "Async conflict"
      }
    });
  });
});
