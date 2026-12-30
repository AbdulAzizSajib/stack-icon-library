import { Request, Response } from "express";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { userService } from "./user.service";
import status from "http-status";

const createAdmin = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await userService.createAdmin(payload);
  sendResponse(res, {
    httpStatusCode: status.CREATED,
    success: true,
    message: "Admin created successfully",
    data: result,
  });
});

const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.updateProfile(req.user!.userId, req.body, req.file);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Profile updated successfully",
    data: result,
  });
});

const listUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.listUsers(req.query as Record<string, unknown>);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "Users retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getUserStats = catchAsync(async (_req: Request, res: Response) => {
  const result = await userService.getUserStats();

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "User stats retrieved successfully",
    data: result,
  });
});

const changeRole = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.changeRole(
    req.user!.userId,
    req.params.id as string,
    req.body.role,
  );

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "User role updated successfully",
    data: result,
  });
});

const revokeSessions = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.revokeSessions(req.user!.userId, req.params.id as string);

  sendResponse(res, {
    httpStatusCode: status.OK,
    success: true,
    message: "User sessions revoked successfully",
    data: result,
  });
});

export const userController = {
  createAdmin,
  updateProfile,
  listUsers,
  getUserStats,
  changeRole,
  revokeSessions,
};
