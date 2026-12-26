import { z } from "zod";
import { WORK_CATEGORIES } from "../models/Work.js";
import { isValidMediaRefOrLegacyUrl } from "../utils/mediaReferences.js";

const safeMediaField = z
    .string()
    .trim()
    .max(500)
    .refine(
        isValidMediaRefOrLegacyUrl,
        "Must be a selected media item or a valid http(s) URL / relative path."
    );

const optionalSafeMediaField = z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine(
        isValidMediaRefOrLegacyUrl,
        "Must be a selected media item or a valid http(s) URL / relative path."
    );

const mediaUrlArrayField = z
    .array(safeMediaField.min(1, "Image URL or path cannot be empty."))
    .max(40, "Maximum of 40 images allowed.")
    .optional()
    .default([]);

const displayOrderField = z
    .coerce.number({
        invalid_type_error: "Display order must be a positive integer.",
    })
    .int("Display order must be a positive integer.")
    .min(1, "Display order must be a positive integer (1 or greater).")
    .max(1000000, "Display order is too large.");

const optionalSlugField = z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug may only contain lowercase letters, numbers, and hyphens."
    )
    .optional();

const highlightEntrySchema = z
    .object({
        icon: z.string().trim().min(1, "Highlight icon is required.").max(120),
        title: z.string().trim().min(1, "Highlight title is required.").max(120),
        description: z
            .string()
            .trim()
            .min(1, "Highlight description is required.")
            .max(600),
    })
    .strict();

const summaryPointEntrySchema = z
    .object({
        title: z.string().trim().min(1, "Summary point title is required.").max(120),
        description: z
            .string()
            .trim()
            .min(1, "Summary point description is required.")
            .max(1000),
    })
    .strict();

export const createWorkSchema = z
    .object({
        title: z.string().trim().min(2, "Title is required.").max(180),
        description: z.string().trim().min(1, "Description is required.").max(5000),
        slug: optionalSlugField,
        category: z.enum(WORK_CATEGORIES),
        industry: z.string().trim().max(120).optional().default(""),
        isKeyProject: z.boolean().optional().default(false),
        displayOrder: displayOrderField.optional(),
        isActive: z.boolean().optional().default(true),
        video: optionalSafeMediaField,
        image: safeMediaField.min(1, "Image URL or path is required."),
        featuredVisual: optionalSafeMediaField,
        posters: mediaUrlArrayField,
        eventBanners: mediaUrlArrayField,
        result: z.string().trim().max(3000).optional().default(""),
        testimonial: z.string().trim().max(3000).optional().default(""),
        highlights: z.array(highlightEntrySchema).max(20).optional().default([]),
        summaryPoints: z.array(summaryPointEntrySchema).max(20).optional().default([]),
    })
    .strict();

export const updateWorkSchema = createWorkSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });
