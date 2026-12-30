import { z } from "zod";

export const createAdminZodSchema = z.object({
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(128, "Password must be at most 128 characters"),
    admin: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters")
            .max(50, "Name must be at most 50 characters"),
        email: z.email("Invalid email address"),
        contactNumber: z
            .string()
            .min(11, "Contact number must be at least 11 characters")
            .max(14, "Contact number must be at most 14 characters")
            .optional(),
        profilePhoto: z.string().optional(),
    }),
});
export type ICreateAdminPayload = z.infer<typeof createAdminZodSchema>;

export const updateProfileZodSchema = z.object({
    name: z.string().min(1).optional(),
    phone: z.string().min(7).optional(),
});
export type IUpdateProfilePayload = z.infer<typeof updateProfileZodSchema>;
