import { Request, Response } from "express";
import status from "http-status";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { adminService } from "./admin.service";

const getOverview = catchAsync(async (_req: Request, res: Response) => {
  const result = await adminService.getOverview();

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Overview retrieved successfully",
    data: result,
  });
});

export const adminController = { getOverview };
