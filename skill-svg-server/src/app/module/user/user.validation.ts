import z from "zod";
import { Role } from "../../../generated/prisma/enums";

export const createAdminZodSchema = z.object({
  password: z
    .string("Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
  admin: z.object({
    name: z
      .string("Name is required")
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be at most 50 characters"),
    // Better Auth looks up emails in lower case.
    email: z.email("Invalid email address").toLowerCase(),
    contactNumber: z
      .string()
      .min(11, "Contact number must be at least 11 characters")
      .max(14, "Contact number must be at most 14 characters")
      .optional(),
    profilePhoto: z.url("Profile photo must be a valid URL").optional(),
  }),
});

const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  search: z.string().optional(),
  role: z.enum(Role).optional(),
  verified: z.enum(["true", "false"]).optional(),
});

const changeRoleZodSchema = z.object({
  role: z.enum(Role, "Role must be either ADMIN or USER"),
});

export const updateProfileZodSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters")
    .optional(),
  phone: z
    .string()
    .min(11, "Phone must be at least 11 characters")
    .max(14, "Phone must be at most 14 characters")
    .optional(),
});

export const UserValidation = {
  createAdminZodSchema,
  updateProfileZodSchema,
  listUsersQuerySchema,
  changeRoleZodSchema,
};
