import { randomUUID } from "node:crypto";
import status from "http-status";
import { Prisma, User } from "../../../generated/prisma/client";
import { Role } from "../../../generated/prisma/enums";
import AppError from "../../errorHelpers/AppError";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { buildMeta, buildQuery } from "../../utils/queryBuilder";
import {
  deleteFileFromCloudinary,
  uploadFileToCloudinary,
} from "../../config/cloudinary.config";
import { ICreateAdmin } from "./user.interface";

// Never select credentials here: these fields are sent to the client.
const userSelect = {
  id: true,
  name: true,
  email: true,
  emailVerified: true,
  image: true,
  phone: true,
  role: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

const createAdmin = async (payload: ICreateAdmin) => {
  const { admin, password } = payload;

  const userExists = await prisma.user.findUnique({
    where: { email: admin.email },
  });

  if (userExists) {
    throw new AppError(status.CONFLICT, "User with this email already exists");
  }

  // Public sign-up cannot assign a role, so create the records Better Auth
  // expects directly. The creating admin vouches for the email address.
  const { password: hasher } = await auth.$context;
  const passwordHash = await hasher.hash(password);
  const id = randomUUID();

  return prisma.user.create({
    data: {
      id,
      name: admin.name,
      email: admin.email,
      emailVerified: true,
      role: Role.ADMIN,
      phone: admin.contactNumber ?? null,
      image: admin.profilePhoto ?? null,
      accounts: {
        create: { accountId: id, providerId: "credential", password: passwordHash },
      },
    },
    select: userSelect,
  });
};

const listUsers = async (query: Record<string, unknown>) => {
  const { verified, ...rest } = query;
  const { where, orderBy, skip, take, page, limit } = buildQuery(
    {
      ...rest,
      ...(verified === undefined ? {} : { emailVerified: verified === "true" }),
    },
    {
      searchFields: ["name", "email"],
      filterableFields: ["role", "emailVerified"],
      defaultSortBy: "createdAt",
      maxLimit: 100,
    },
  );

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take,
      select: {
        ...userSelect,
        sessions: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data: users.map(({ sessions, ...user }) => ({
      ...user,
      lastActiveAt: sessions[0]?.updatedAt ?? null,
    })),
    meta: buildMeta(total, page, limit),
  };
};

const getUserStats = async () => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [total, admins, verified, joinedLast30Days] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: Role.ADMIN } }),
    prisma.user.count({ where: { emailVerified: true } }),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
  ]);

  return { total, admins, verified, joinedLast30Days };
};

const findOtherUser = async (actorId: string, id: string, action: string) => {
  // Also guarantees that at least one administrator always remains.
  if (actorId === id) {
    throw new AppError(status.BAD_REQUEST, `You cannot ${action}`);
  }

  const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
  if (!user) throw new AppError(status.NOT_FOUND, "User not found");
  return user;
};

const changeRole = async (actorId: string, id: string, role: Role) => {
  const user = await findOtherUser(actorId, id, "change your own role");
  if (user.role === role) return user;

  // Ending the sessions stops the old role from being reissued on refresh.
  const [updated] = await prisma.$transaction([
    prisma.user.update({ where: { id }, data: { role }, select: userSelect }),
    prisma.session.deleteMany({ where: { userId: id } }),
  ]);

  return updated;
};

const revokeSessions = async (actorId: string, id: string) => {
  await findOtherUser(actorId, id, "revoke your own sessions here");
  const { count } = await prisma.session.deleteMany({ where: { userId: id } });
  return { revoked: count };
};

const updateProfile = async (
  userId: string,
  payload: { name?: string; phone?: string },
  file?: Express.Multer.File,
): Promise<User> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(status.NOT_FOUND, "User not found");
  }

  const updateData: { name?: string; phone?: string; image?: string } = {
    ...payload,
  };

  if (file) {
    // Delete old image if exists
    if (user.image) {
      await deleteFileFromCloudinary(user.image);
    }
    const uploaded = await uploadFileToCloudinary(file.buffer, file.originalname);
    updateData.image = uploaded.secure_url;
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
  });

  return updatedUser;
};


export const userService = {
  createAdmin,
  updateProfile,
  listUsers,
  getUserStats,
  changeRole,
  revokeSessions,
};
