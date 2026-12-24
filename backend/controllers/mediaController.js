import * as mediaService from "../services/mediaService.js";
import { parseUploadMeta } from "../validators/mediaValidator.js";
import AppError from "../utils/AppError.js";

export async function uploadSingle(req, res) {
    if (!req.file) {
        throw new AppError("No file provided. Use form field 'file'.", 400, "FILE_REQUIRED");
    }

    const { folder, altText } = parseUploadMeta(req.body);
    const media = await mediaService.processAndStoreUpload(req.file, {
        folder,
        altText,
        uploadedBy: req.admin.id,
    });

    return res.status(201).json({
        success: true,
        data: media,
    });
}

export async function uploadMultiple(req, res) {
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
        throw new AppError("No files provided. Use form field 'files'.", 400, "FILE_REQUIRED");
    }

    const { folder, altText } = parseUploadMeta(req.body);
    const uploaded = [];
    const failed = [];

    for (const file of files) {
        try {
            const media = await mediaService.processAndStoreUpload(file, {
                folder,
                altText,
                uploadedBy: req.admin.id,
            });
            uploaded.push(media);
        } catch (error) {
            failed.push({
                originalName: file.originalname,
                code: error.code || "UPLOAD_FAILED",
                message: error.message || "Upload failed.",
            });
        }
    }

    const statusCode = uploaded.length > 0 ? 201 : 400;
    return res.status(statusCode).json({
        success: uploaded.length > 0,
        data: uploaded,
        ...(failed.length > 0 ? { failed } : {}),
    });
}

export async function listMedia(req, res) {
    const result = await mediaService.listMedia(req.query);
    return res.status(200).json({ success: true, ...result });
}

export async function getMedia(req, res) {
    const media = await mediaService.getMediaById(req.params.id);
    return res.status(200).json({ success: true, data: media });
}

export async function updateMedia(req, res) {
    const media = await mediaService.updateMediaMetadata(
        req.params.id,
        req.validatedBody
    );
    return res.status(200).json({ success: true, data: media });
}

export async function deleteMedia(req, res) {
    await mediaService.deleteMedia(req.params.id);
    return res.status(200).json({
        success: true,
        message: "Media deleted successfully.",
    });
}

export async function servePublicMedia(req, res) {
    const variant =
        typeof req.query?.variant === "string"
            ? req.query.variant.trim().toLowerCase()
            : "original";

    const { redirectUrl, absolutePath, mimeType, size } =
        await mediaService.resolvePublicMediaFile(req.params.id, variant);

    if (redirectUrl) {
        return res.redirect(302, redirectUrl);
    }

    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Length", String(size));
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");

    return res.sendFile(absolutePath);
}
