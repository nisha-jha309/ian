import { z } from "zod";
import { ALLOWED_MEDIA_FOLDERS } from "../config/mediaConfig.js";
import AppError from "../utils/AppError.js";

export const uploadMetaSchema = z.object({
    folder: z.enum(ALLOWED_MEDIA_FOLDERS).optional().default("general"),
    altText: z.string().trim().max(300).optional().default(""),
});

export const updateMediaSchema = z
    .object({
        altText: z.string().trim().max(300),
    })
    .strict();

export function parseUploadMeta(body) {
    const result = uploadMetaSchema.safeParse({
        folder: body?.folder || "general",
        altText: body?.altText ?? "",
    });
    if (!result.success) {
        const message =
            result.error.issues?.[0]?.message ||
            "Invalid media folder or metadata.";
        throw new AppError(message, 400, "VALIDATION_ERROR");
    }
    return result.data;
}
