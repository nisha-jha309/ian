import { z } from "zod";
import { INSIGHT_STATUSES } from "../models/Insight.js";
import { isValidMediaRefOrLegacyUrl } from "../utils/mediaReferences.js";

const optionalSlugField = z
    .string()
    .trim()
    .toLowerCase()
    .max(240)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens.")
    .optional();

const safeImageField = z
    .string()
    .trim()
    .max(500)
    .refine(
        isValidMediaRefOrLegacyUrl,
        "Must be a selected media item or a valid http(s) URL / relative path."
    );

const optionalDateField = z
    .union([z.string().trim(), z.null()])
    .optional()
    .transform((val) => {
        if (!val) return null;
        const parsed = new Date(val);
        return Number.isNaN(parsed.getTime()) ? "INVALID_DATE" : parsed;
    })
    .refine((val) => val !== "INVALID_DATE", "Invalid published date.");

const seoSchema = z
    .object({
        metaTitle: z.string().trim().max(160).optional().default(""),
        metaDescription: z.string().trim().max(320).optional().default(""),
    })
    .strict();

export const createInsightSchema = z
    .object({
        title: z.string().trim().min(2, "Title is required.").max(240),
        slug: optionalSlugField,
        content: z
            .array(z.string().trim().min(1).max(8000))
            .min(1, "At least one article paragraph is required.")
            .max(100),
        coverImage: safeImageField.min(1, "Cover image URL or path is required."),
        author: z.string().trim().min(1, "Author is required.").max(120),
        category: z.string().trim().min(1, "Category is required.").max(120),
        tags: z.array(z.string().trim().min(1).max(50)).max(20).optional().default([]),
        readTime: z.string().trim().max(40).optional().default(""),
        status: z.enum(INSIGHT_STATUSES).optional().default("draft"),
        publishedAt: optionalDateField,
        seo: seoSchema.optional().default({}),
    })
    .strict();

export const updateInsightSchema = createInsightSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });
