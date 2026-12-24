import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import {
    ALLOWED_MEDIA_FOLDERS,
    SUPPORTED_IMAGE_FORMATS,
    SUPPORTED_VIDEO_FORMATS,
    getMediaConfig,
} from "../config/mediaConfig.js";
import AppError from "./AppError.js";

/**
 * Ensures required storage subdirectories exist safely.
 */
export async function ensureStorageDirectories() {
    const { storageRoot, backupsRoot } = getMediaConfig();
    await fs.mkdir(storageRoot, { recursive: true });
    await fs.mkdir(backupsRoot, { recursive: true });

    await Promise.all(
        ALLOWED_MEDIA_FOLDERS.flatMap((folder) => [
            fs.mkdir(path.join(storageRoot, folder), { recursive: true }),
            fs.mkdir(path.join(storageRoot, folder, "variants"), { recursive: true }),
        ])
    );
}

/**
 * Strictly validates and resolves a relative storageKey to an absolute path
 * inside the configured storageRoot. Prevents path traversal.
 */
export function resolveSafeStoragePath(storageKey) {
    if (typeof storageKey !== "string" || !storageKey.trim()) {
        throw new AppError("Invalid storage reference.", 400, "INVALID_STORAGE_KEY");
    }

    if (
        storageKey.includes("\0") ||
        storageKey.includes("\\") ||
        path.isAbsolute(storageKey)
    ) {
        throw new AppError("Invalid storage path.", 400, "INVALID_STORAGE_KEY");
    }

    const normalized = path.posix.normalize(storageKey.trim());
    if (
        normalized === "." ||
        normalized === ".." ||
        normalized.startsWith("../") ||
        normalized.startsWith("/")
    ) {
        throw new AppError("Invalid storage path.", 400, "INVALID_STORAGE_KEY");
    }

    const { storageRoot } = getMediaConfig();
    const resolvedRoot = path.resolve(storageRoot);
    const resolvedTarget = path.resolve(resolvedRoot, normalized);

    if (!resolvedTarget.startsWith(resolvedRoot + path.sep)) {
        throw new AppError("Access denied.", 403, "PATH_TRAVERSAL_BLOCKED");
    }

    return resolvedTarget;
}

/**
 * Inspects actual file magic bytes rather than trusting browser MIME type or extension.
 * SVG, HTML, XML, scripts, and unknown formats are explicitly rejected.
 */
export function sniffFileSignature(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return null;
    }

    // Reject text-based XML / SVG / HTML payloads defensively
    const headText = buffer.subarray(0, 64).toString("utf8").trimStart().toLowerCase();
    if (
        headText.startsWith("<svg") ||
        headText.startsWith("<?xml") ||
        headText.startsWith("<!doctype") ||
        headText.startsWith("<html")
    ) {
        return null;
    }

    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return {
            resourceType: "image",
            format: "jpeg",
            ...SUPPORTED_IMAGE_FORMATS.jpeg,
        };
    }

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
    ) {
        return {
            resourceType: "image",
            format: "png",
            ...SUPPORTED_IMAGE_FORMATS.png,
        };
    }

    // WebP: RIFF....WEBP
    if (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
        return {
            resourceType: "image",
            format: "webp",
            ...SUPPORTED_IMAGE_FORMATS.webp,
        };
    }

    // MP4: ....ftyp
    if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
        return {
            resourceType: "video",
            format: "mp4",
            ...SUPPORTED_VIDEO_FORMATS.mp4,
        };
    }

    // WebM (EBML): 1A 45 DF A3
    if (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
    ) {
        return {
            resourceType: "video",
            format: "webm",
            ...SUPPORTED_VIDEO_FORMATS.webm,
        };
    }

    return null;
}

/**
 * Generates an unpredictable filename without trusting any user-supplied name.
 */
export function generateSafeFilename(ext) {
    return `${crypto.randomUUID()}.${ext}`;
}

/**
 * Sanitizes original filename for display metadata only (never used as storage path).
 */
export function sanitizeOriginalName(name) {
    const base = path.basename(String(name || "file"));
    return base.replace(/[\r\n\0<>:"/\\|?*]+/g, "_").trim().slice(0, 200) || "file";
}

/**
 * Writes a buffer safely to storageKey, creating parent directories if needed.
 */
export async function saveBufferToStorage(storageKey, buffer) {
    const absPath = resolveSafeStoragePath(storageKey);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    await fs.writeFile(absPath, buffer, { flag: "wx" });
    return absPath;
}

/**
 * Deletes a stored file safely. ENOENT is treated as already removed.
 */
export async function deleteStoredFileSafe(storageKey) {
    const absPath = resolveSafeStoragePath(storageKey);
    try {
        await fs.unlink(absPath);
        return { deleted: true, missing: false };
    } catch (error) {
        if (error?.code === "ENOENT") {
            return { deleted: false, missing: true };
        }
        throw error;
    }
}

/**
 * Best-effort cleanup for partially written files on failed uploads.
 */
export async function cleanupStoredFiles(storageKeys = []) {
    await Promise.allSettled(
        storageKeys.filter(Boolean).map((key) => deleteStoredFileSafe(key))
    );
}
