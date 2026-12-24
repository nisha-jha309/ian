import { z } from "zod";
import { isValidMediaRefOrLegacyUrl } from "../utils/mediaReferences.js";

const safeImageField = z
    .string()
    .trim()
    .min(1, "Banner media cannot be empty.")
    .max(500)
    .refine(
        isValidMediaRefOrLegacyUrl,
        "Must be a selected media item or a valid http(s) URL / relative path."
    );

const resultStatSchema = z
    .object({
        title: z.string().trim().min(1, "Stat title is required.").max(100),
        number: z.string().trim().min(1, "Stat number is required.").max(60),
    })
    .strict();

const descriptionSummaryPointSchema = z
    .object({
        title: z.string().trim().min(1, "Summary point title is required.").max(120),
        contentType: z.literal("description"),
        description: z
            .string()
            .trim()
            .min(1, "Description is required when content type is Description.")
            .max(2000),
    })
    .strict();

const resultStatsSummaryPointSchema = z
    .object({
        title: z.string().trim().min(1, "Summary point title is required.").max(120),
        contentType: z.literal("resultStats"),
        resultStats: z
            .array(resultStatSchema)
            .min(1, "Add at least one stat when content type is Result Stats.")
            .max(3, "A maximum of 3 stats is allowed per Summary Point."),
    })
    .strict();

const summaryPointSchema = z.discriminatedUnion("contentType", [
    descriptionSummaryPointSchema,
    resultStatsSummaryPointSchema,
]);

const displayOrderField = z
    .coerce.number({
        invalid_type_error: "Display order must be a positive integer.",
    })
    .int("Display order must be a positive integer.")
    .min(1, "Display order must be a positive integer (1 or greater).")
    .max(1000000, "Display order is too large.");

export const createEventSchema = z
    .object({
        name: z.string().trim().min(1, "Event name is required.").max(200),
        banners: z
            .array(safeImageField)
            .max(40, "Maximum of 40 banner images allowed.")
            .optional()
            .default([]),
        summaryPoints: z
            .array(summaryPointSchema)
            .max(20, "Maximum of 20 summary points allowed.")
            .optional()
            .default([]),
        displayOrder: displayOrderField,
        isActive: z.boolean().optional().default(true),
    })
    .strict();

export const updateEventSchema = createEventSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });
