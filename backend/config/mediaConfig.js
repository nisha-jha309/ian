import path from "path";

export const ALLOWED_MEDIA_FOLDERS = [
    "clients",
    "works",
    "insights",
    "events",
    "page-management",
    "general",
];

export const ALLOWED_VARIANT_NAMES = ["original", "thumbnail", "card", "large"];

export const SUPPORTED_IMAGE_FORMATS = {
    jpeg: { mimeType: "image/jpeg", ext: "jpg" },
    png: { mimeType: "image/png", ext: "png" },
    webp: { mimeType: "image/webp", ext: "webp" },
};

export const SUPPORTED_VIDEO_FORMATS = {
    mp4: { mimeType: "video/mp4", ext: "mp4" },
    webm: { mimeType: "video/webm", ext: "webm" },
};

function parsePositiveInt(raw, fallback) {
    const parsed = Number.parseInt(String(raw ?? ""), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const ALLOWED_MEDIA_PROVIDERS = ["local", "vercel-blob"];

export function getMediaConfig() {
    const rawProvider = (process.env.MEDIA_STORAGE_PROVIDER || "local")
        .trim()
        .toLowerCase();

    if (!ALLOWED_MEDIA_PROVIDERS.includes(rawProvider)) {
        throw new Error(
            `Invalid MEDIA_STORAGE_PROVIDER "${rawProvider}". Allowed values: ${ALLOWED_MEDIA_PROVIDERS.join(", ")}.`
        );
    }

    const rawRoot = process.env.MEDIA_STORAGE_PATH?.trim();
    // Default local storage is placed OUTSIDE backend/ source directory.
    const storageRoot = rawRoot
        ? path.resolve(rawRoot)
        : path.resolve(process.cwd(), "..", "ian-storage", "media");

    const backupsRoot = path.resolve(storageRoot, "..", "backups");

    const mediaBaseUrl = (process.env.MEDIA_BASE_URL || "")
        .trim()
        .replace(/\/+$/, "");

    const publicBasePath = (process.env.MEDIA_PUBLIC_BASE_URL || "/api/media")
        .trim()
        .replace(/\/+$/, "");

    return {
        provider: rawProvider,
        blobToken: (process.env.BLOB_READ_WRITE_TOKEN || "").trim(),
        mediaBaseUrl,
        storageRoot,
        backupsRoot,
        publicBasePath,
        limits: {
            maxImageBytes: parsePositiveInt(
                process.env.MEDIA_MAX_IMAGE_BYTES,
                10 * 1024 * 1024 // 10 MB
            ),
            maxVideoBytes: parsePositiveInt(
                process.env.MEDIA_MAX_VIDEO_BYTES,
                50 * 1024 * 1024 // 50 MB
            ),
            maxImagePixels: parsePositiveInt(
                process.env.MEDIA_MAX_IMAGE_PIXELS,
                40_000_000 // 40 MP
            ),
            maxImageDimension: parsePositiveInt(
                process.env.MEDIA_MAX_IMAGE_DIMENSION,
                8000 // px
            ),
            maxFilesPerRequest: parsePositiveInt(
                process.env.MEDIA_MAX_FILES_PER_REQUEST,
                10
            ),
        },
        variants: {
            thumbnail: parsePositiveInt(process.env.MEDIA_VARIANT_THUMB_WIDTH, 400),
            card: parsePositiveInt(process.env.MEDIA_VARIANT_CARD_WIDTH, 800),
            large: parsePositiveInt(process.env.MEDIA_VARIANT_LARGE_WIDTH, 1600),
            webpQuality: Math.min(
                100,
                Math.max(40, parsePositiveInt(process.env.MEDIA_WEBP_QUALITY, 82))
            ),
        },
    };
}
