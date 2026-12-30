import { z } from "zod";

import { SVG_BULK_MAX_ITEMS, SVG_MAX_BYTES } from "@/config/constants";

const visibilityEnum = z.enum(["PUBLIC", "PRIVATE", "UNLISTED"]);

export const uploadSvgZodSchema = z.object({
    svg: z
        .instanceof(File, { message: "SVG file is required" })
        .refine((f) => f.type === "image/svg+xml", "File must be an SVG (image/svg+xml)")
        .refine((f) => f.size <= SVG_MAX_BYTES, "File must be 2 MB or smaller"),
    title: z.string().max(120).optional(),
    visibility: visibilityEnum.optional(),
});
export type IUploadSvgPayload = z.infer<typeof uploadSvgZodSchema>;

export const pasteBulkItemZodSchema = z.object({
    svgContent: z
        .string()
        .min(1, "SVG content is required")
        .refine((v) => v.trim().startsWith("<svg"), "Content must start with <svg ...>"),
    title: z.string().max(120).optional(),
    visibility: visibilityEnum.optional(),
});

export const pasteBulkZodSchema = z.object({
    items: z.array(pasteBulkItemZodSchema).min(1, "At least one item is required").max(SVG_BULK_MAX_ITEMS, `At most ${SVG_BULK_MAX_ITEMS} items are allowed`),
});
export type IPasteBulkPayload = z.infer<typeof pasteBulkZodSchema>;

export const updateSvgZodSchema = z
    .object({
        title: z.string().max(120).optional(),
        visibility: visibilityEnum.optional(),
        // Files often start with an XML declaration, so <svg may come later.
        svgContent: z
            .string()
            .refine((v) => /<svg[\s>]/i.test(v), "This is not an SVG")
            .refine((v) => new Blob([v]).size <= SVG_MAX_BYTES, "The SVG must be 2 MB or smaller")
            .optional(),
    })
    .refine((v) => Object.values(v).some((x) => x !== undefined), {
        message: "At least one field is required",
    });
export type IUpdateSvgPayload = z.infer<typeof updateSvgZodSchema>;

export const trackSvgZodSchema = z.object({
    type: z.enum(["link", "embed", "external_embed"]),
});
export type ITrackSvgPayload = z.infer<typeof trackSvgZodSchema>;
