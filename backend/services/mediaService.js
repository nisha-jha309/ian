import fs from "fs/promises";
import mongoose from "mongoose";
import sharp from "sharp";

import Media from "../models/Media.js";
import Client from "../models/Client.js";
import Work from "../models/Work.js";
import Insight from "../models/Insight.js";
import Event from "../models/Event.js";
import {
    ALLOWED_MEDIA_FOLDERS,
    ALLOWED_VARIANT_NAMES,
    getMediaConfig,
} from "../config/mediaConfig.js";
import {
    ensureStorageDirectories,
    generateSafeFilename,
    sanitizeOriginalName,
    sniffFileSignature,
    saveBufferToStorage,
    deleteStoredFileSafe,
    cleanupStoredFiles,
    resolveSafeStoragePath,
} from "../utils/mediaStorage.js";
import {
    escapeRegex,
    assertValidObjectId,
    parseListQuery,
    buildPaginatedResponse,
} from "../utils/cmsHelpers.js";
import AppError from "../utils/AppError.js";

const PUBLIC_MEDIA_PROJECTION =
    "originalName filename url mimeType format resourceType size width height hasAlpha altText folder variants createdAt updatedAt";

function buildPublicUrl(mediaId, variantName = null) {
    const { publicBasePath } = getMediaConfig();
    const base = `${publicBasePath}/${mediaId}`;
    return variantName && variantName !== "original"
        ? `${base}?variant=${variantName}`
        : base;
}

function serializeMedia(doc) {
    if (!doc) return null;
    return {
        id: String(doc._id),
        originalName: doc.originalName,
        filename: doc.filename,
        storageKey: doc.storageKey,
        url: doc.url,
        mimeType: doc.mimeType,
        format: doc.format,
        resourceType: doc.resourceType,
        size: doc.size,
        width: doc.width ?? null,
        height: doc.height ?? null,
        hasAlpha: Boolean(doc.hasAlpha),
        altText: doc.altText || "",
        folder: doc.folder,
        variants: doc.variants || undefined,
        uploadedBy: doc.uploadedBy ? String(doc.uploadedBy) : undefined,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

async function generateImageVariants({
    sourceBuffer,
    baseName,
    folder,
    mediaId,
    hasAlpha,
}) {
    const { variants: variantCfg, limits } = getMediaConfig();
    const specs = [
        { name: "thumbnail", maxWidth: variantCfg.thumbnail },
        { name: "card", maxWidth: variantCfg.card },
        { name: "large", maxWidth: variantCfg.large },
    ];

    const writtenKeys = [];
    const variantsMeta = {};

    for (const spec of specs) {
        const variantFilename = `${baseName}-${spec.name}.webp`;
        const variantKey = `${folder}/variants/${variantFilename}`;

        const output = await sharp(sourceBuffer, {
            limitInputPixels: limits.maxImagePixels,
        })
            .rotate()
            .resize({
                width: spec.maxWidth,
                fit: "inside",
                withoutEnlargement: true,
            })
            .webp({
                quality: variantCfg.webpQuality,
                ...(hasAlpha ? { alphaQuality: 100 } : {}),
            })
            .toBuffer({ resolveWithObject: true });

        await saveBufferToStorage(variantKey, output.data);
        writtenKeys.push(variantKey);

        variantsMeta[spec.name] = {
            storageKey: variantKey,
            url: buildPublicUrl(mediaId, spec.name),
            width: output.info.width,
            height: output.info.height,
            size: output.info.size,
            format: "webp",
            mimeType: "image/webp",
        };
    }

    return { variantsMeta, writtenKeys };
}

export async function processAndStoreUpload(file, { folder, altText, uploadedBy }) {
    if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
        throw new AppError("Uploaded file is empty.", 400, "EMPTY_FILE");
    }

    const detected = sniffFileSignature(file.buffer);
    if (!detected) {
        throw new AppError(
            "Invalid or unsupported file content. Allowed formats: JPEG, PNG, WebP, MP4, WebM. SVG is disabled.",
            400,
            "INVALID_FILE_CONTENT"
        );
    }

    const { limits } = getMediaConfig();
    const maxBytes =
        detected.resourceType === "image"
            ? limits.maxImageBytes
            : limits.maxVideoBytes;

    if (file.buffer.length > maxBytes) {
        throw new AppError(
            `File exceeds the maximum allowed ${detected.resourceType} size.`,
            413,
            "FILE_TOO_LARGE"
        );
    }

    await ensureStorageDirectories();

    const mediaId = new mongoose.Types.ObjectId();
    const filename = generateSafeFilename(detected.ext);
    const baseName = filename.replace(/\.[^.]+$/, "");
    const storageKey = `${folder}/${filename}`;
    const originalName = sanitizeOriginalName(file.originalname);

    const writtenKeys = [];

    try {
        let width = null;
        let height = null;
        let hasAlpha = false;
        let variantsMeta = undefined;

        if (detected.resourceType === "image") {
            let metadata;
            try {
                metadata = await sharp(file.buffer, {
                    limitInputPixels: limits.maxImagePixels,
                }).metadata();
            } catch {
                throw new AppError(
                    "Image file is corrupted or unreadable.",
                    400,
                    "CORRUPTED_IMAGE"
                );
            }

            if (!metadata.width || !metadata.height) {
                throw new AppError(
                    "Could not determine image dimensions.",
                    400,
                    "INVALID_IMAGE"
                );
            }

            if (
                metadata.width > limits.maxImageDimension ||
                metadata.height > limits.maxImageDimension ||
                metadata.width * metadata.height > limits.maxImagePixels
            ) {
                throw new AppError(
                    "Image dimensions exceed the maximum allowed limit.",
                    400,
                    "IMAGE_DIMENSIONS_EXCEEDED"
                );
            }

            width = metadata.width;
            height = metadata.height;
            hasAlpha = Boolean(metadata.hasAlpha);

            await saveBufferToStorage(storageKey, file.buffer);
            writtenKeys.push(storageKey);

            const generated = await generateImageVariants({
                sourceBuffer: file.buffer,
                baseName,
                folder,
                mediaId: String(mediaId),
                hasAlpha,
            });
            variantsMeta = generated.variantsMeta;
            writtenKeys.push(...generated.writtenKeys);
        } else {
            // Video upload: store original without image processing.
            await saveBufferToStorage(storageKey, file.buffer);
            writtenKeys.push(storageKey);
        }

        const doc = await Media.create({
            _id: mediaId,
            originalName,
            filename,
            storageKey,
            url: buildPublicUrl(String(mediaId)),
            mimeType: detected.mimeType,
            format: detected.format,
            resourceType: detected.resourceType,
            size: file.buffer.length,
            width,
            height,
            hasAlpha,
            altText: altText || "",
            folder,
            variants: variantsMeta,
            uploadedBy,
        });

        return serializeMedia(doc);
    } catch (error) {
        // Guarantee cleanup of any partially written files on error.
        await cleanupStoredFiles(writtenKeys);
        throw error;
    }
}

export async function listMedia(query) {
    const { page, limit, skip, search, sort } = parseListQuery(query, {
        allowedSortFields: ["createdAt", "updatedAt", "size", "originalName"],
        defaultSortBy: "createdAt",
        defaultSortOrder: "desc",
        maxLimit: 50,
        defaultLimit: 20,
    });

    const filter = {};
    if (
        typeof query?.folder === "string" &&
        ALLOWED_MEDIA_FOLDERS.includes(query.folder)
    ) {
        filter.folder = query.folder;
    }

    if (query?.resourceType === "image" || query?.resourceType === "video") {
        filter.resourceType = query.resourceType;
    }

    if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.$or = [{ originalName: regex }, { altText: regex }];
    }

    const [items, total] = await Promise.all([
        Media.find(filter, PUBLIC_MEDIA_PROJECTION)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Media.countDocuments(filter),
    ]);

    return buildPaginatedResponse(items.map(serializeMedia), total, page, limit);
}

export async function findMediaReferences(mediaDoc) {
    const idStr = String(mediaDoc._id);
    const idRegex = new RegExp(escapeRegex(`/api/media/${idStr}`), "i");
    const filenameRegex = new RegExp(escapeRegex(mediaDoc.filename), "i");
    const urlRegex = new RegExp(escapeRegex(mediaDoc.url), "i");

    // Match exact stored Media IDs as well as resolved URLs and legacy filenames.
    const candidates = [idStr, idRegex, urlRegex, filenameRegex];

    const [clients, works, insights, events] = await Promise.all([
        Client.countDocuments({
            $or: candidates.map((rx) => ({ logo: rx })),
        }),
        Work.countDocuments({
            $or: candidates.flatMap((rx) => [
                { image: rx },
                { video: rx },
                { featuredVisual: rx },
                { posters: rx },
                { eventBanners: rx },
            ]),
        }),
        Insight.countDocuments({
            $or: candidates.map((rx) => ({ coverImage: rx })),
        }),
        Event.countDocuments({
            $or: candidates.map((rx) => ({ banners: rx })),
        }),
    ]);

    const references = { clients, works, insights, events };
    const total = clients + works + insights + events;
    return { total, references };
}

export async function getMediaById(id) {
    assertValidObjectId(id, "media ID");
    const doc = await Media.findById(id).lean();
    if (!doc) {
        throw new AppError("Media item not found.", 404, "NOT_FOUND");
    }

    const usage = await findMediaReferences(doc);
    return {
        ...serializeMedia(doc),
        usage,
    };
}

export async function updateMediaMetadata(id, { altText }) {
    assertValidObjectId(id, "media ID");
    const updated = await Media.findByIdAndUpdate(
        id,
        { $set: { altText } },
        { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) {
        throw new AppError("Media item not found.", 404, "NOT_FOUND");
    }

    return serializeMedia(updated);
}

export async function deleteMedia(id) {
    assertValidObjectId(id, "media ID");
    const doc = await Media.findById(id).lean();
    if (!doc) {
        throw new AppError("Media item not found.", 404, "NOT_FOUND");
    }

    // Strict reference protection: never delete media currently in use.
    const usage = await findMediaReferences(doc);
    if (usage.total > 0) {
        const usedIn = Object.entries(usage.references)
            .filter(([, count]) => count > 0)
            .map(([name, count]) => `${name} (${count})`)
            .join(", ");

        throw new AppError(
            `Cannot delete media because it is currently referenced by: ${usedIn}.`,
            409,
            "MEDIA_IN_USE"
        );
    }

    // Collect all physical files to remove (original + variants).
    const keysToDelete = [doc.storageKey];
    if (doc.variants) {
        for (const variantName of ["thumbnail", "card", "large"]) {
            if (doc.variants[variantName]?.storageKey) {
                keysToDelete.push(doc.variants[variantName].storageKey);
            }
        }
    }

    const deletionFailures = [];
    for (const key of keysToDelete) {
        try {
            await deleteStoredFileSafe(key);
        } catch {
            deletionFailures.push(key);
        }
    }

    if (deletionFailures.length > 0) {
        console.error(
            `[MEDIA] Partial file deletion failure for media ${id}: ${deletionFailures.length} file(s) could not be removed.`
        );
        throw new AppError(
            "Unable to delete all stored media files. Database record was preserved.",
            500,
            "MEDIA_DELETE_PARTIAL_FAILURE"
        );
    }

    await Media.findByIdAndDelete(id);
    return { deletedId: String(id) };
}

export async function resolvePublicMediaFile(id, requestedVariant = "original") {
    assertValidObjectId(id, "media ID");

    const variant = ALLOWED_VARIANT_NAMES.includes(requestedVariant)
        ? requestedVariant
        : "original";

    const doc = await Media.findById(id)
        .select("storageKey mimeType format size resourceType variants")
        .lean();

    if (!doc) {
        throw new AppError("Media not found.", 404, "NOT_FOUND");
    }

    let target = {
        storageKey: doc.storageKey,
        mimeType: doc.mimeType,
        size: doc.size,
    };

    if (
        variant !== "original" &&
        doc.resourceType === "image" &&
        doc.variants?.[variant]?.storageKey
    ) {
        target = {
            storageKey: doc.variants[variant].storageKey,
            mimeType: doc.variants[variant].mimeType,
            size: doc.variants[variant].size,
        };
    }

    const absolutePath = resolveSafeStoragePath(target.storageKey);

    try {
        await fs.access(absolutePath);
    } catch {
        throw new AppError("Media file not found.", 404, "NOT_FOUND");
    }

    return {
        absolutePath,
        mimeType: target.mimeType,
        size: target.size,
    };
}
