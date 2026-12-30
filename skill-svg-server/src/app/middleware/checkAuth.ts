/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import { Role } from "../../generated/prisma/enums";
import { CookieUtils } from "../utils/cookie";
import AppError from "../errorHelpers/AppError";
import status from "http-status";
import { prisma } from "../lib/prisma";

/** Returns the session with its user, or null when it is unknown or expired. */
const findValidSession = async (sessionToken: string) => {
  const session = await prisma.session.findUnique({
    where: { token: sessionToken },
    include: { user: true },
  });

  return session && session.expiresAt > new Date() ? session : null;
};

/**
 * Sets req.user when the caller has a valid session and otherwise continues
 * anonymously. A database failure is still an error, not an anonymous caller.
 */
export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const sessionToken = CookieUtils.getCookie(req, "better-auth.session_token");
    const session = sessionToken ? await findValidSession(sessionToken) : null;

    if (session) {
      req.user = {
        userId: session.user.id,
        email: session.user.email,
        role: session.user.role,
      };
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

export const checkAuth =
  (...authRoles: Role[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sessionToken = CookieUtils.getCookie(req, "better-auth.session_token");

      if (!sessionToken) {
        throw new AppError(
          status.UNAUTHORIZED,
          "Unauthorized access! No session token provided.",
        );
      }

      const session = await findValidSession(sessionToken);

      if (!session) {
        throw new AppError(
          status.UNAUTHORIZED,
          "Unauthorized access! Invalid or expired session.",
        );
      }

      const userRole = session.user.role as Role;

      if (authRoles.length > 0 && !authRoles.includes(userRole)) {
        throw new AppError(
          status.FORBIDDEN,
          "Forbidden access! You do not have permission to access this resource.",
        );
      }

      req.user = {
        userId: session.user.id,
        email: session.user.email,
        role: userRole,
      };

      return next();
    } catch (error: any) {
      next(error);
    }
  };
