import type { Request, Response } from "express";

import type { MonthlySummaryQueryInput } from "./report.schemas.js";
import { ReportService } from "./report.service.js";

const reportService = new ReportService();

export const getMonthlySummary = async (request: Request, response: Response) => {
  const query = response.locals.validatedQuery as MonthlySummaryQueryInput;
  const monthlySummary = await reportService.getMonthlySummary(request.auth.userId, query);

  response.status(200).json({ data: monthlySummary });
};
