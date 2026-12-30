import z from "zod";
import { RequestStatus } from "../../../generated/prisma/enums";

const createRequestSvgZodSchema = z.object({
  name: z
    .string("Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters"),
});

const listRequestSvgQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  search: z.string().optional(),
  status: z.enum(RequestStatus).optional(),
});

export const RequestSvgValidation = {
  listRequestSvgQuerySchema,
  createRequestSvgZodSchema,
};