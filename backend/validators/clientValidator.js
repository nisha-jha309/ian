import { z } from "zod";
import { isSafeUrlOrPath } from "../utils/cmsHelpers.js";

const safeImageField = z
    .string()
    .trim()
    .max(500)
    .refine(isSafeUrlOrPath, "Logo must be a valid http(s) URL or relative /path.");

const displayOrderField = z
    .coerce.number({
        invalid_type_error: "Display order must be a positive integer.",
    })
    .int("Display order must be a positive integer.")
    .min(1, "Display order must be a positive integer (1 or greater).")
    .max(1000000, "Display order is too large.");

export const createClientSchema = z
    .object({
        name: z.string().trim().min(1, "Client name is required.").max(120),
        logo: safeImageField.min(1, "Client logo URL or path is required."),
        displayOrder: displayOrderField,
        isActive: z.boolean().default(true),
    })
    .strict();

export const updateClientSchema = z
    .object({
        name: z.string().trim().min(1, "Client name is required.").max(120).optional(),
        logo: safeImageField.min(1, "Client logo URL or path is required.").optional(),
        displayOrder: displayOrderField.optional(),
        isActive: z.boolean().optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });
