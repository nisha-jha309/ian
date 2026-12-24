import multer from "multer";
import { rateLimit } from "express-rate-limit";
import { getMediaConfig } from "../config/mediaConfig.js";
import AppError from "../utils/AppError.js";

const PREFILTER_ALLOWED_MIMES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/webm",
]);

export const mediaUploadRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            success: false,
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many upload requests. Please try again later.",
        });
    },
});

function createMulterInstance() {
    const { limits } = getMediaConfig();
    const maxFileSize = Math.max(limits.maxImageBytes, limits.maxVideoBytes);

    return multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: maxFileSize,
            files: limits.maxFilesPerRequest,
            fields: 10,
        },
        fileFilter(_req, file, cb) {
            // Initial pre-filter only; actual content is verified via magic bytes in mediaService.
            const mime = String(file.mimetype || "").toLowerCase();
            if (!PREFILTER_ALLOWED_MIMES.has(mime)) {
                return cb(
                    new AppError(
                        "Unsupported file type. Allowed formats: JPEG, PNG, WebP, MP4, WebM.",
                        400,
                        "UNSUPPORTED_MEDIA_TYPE"
                    )
                );
            }
            return cb(null, true);
        },
    });
}

function handleMulterError(err, next) {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return next(
                new AppError("Uploaded file exceeds the maximum allowed size.", 413, "FILE_TOO_LARGE")
            );
        }
        if (err.code === "LIMIT_FILE_COUNT") {
            return next(
                new AppError("Too many files in a single upload request.", 400, "TOO_MANY_FILES")
            );
        }
        return next(new AppError("Invalid multipart upload.", 400, "UPLOAD_ERROR"));
    }

    return next(err);
}

export function uploadSingleMedia(req, res, next) {
    const uploader = createMulterInstance().single("file");
    uploader(req, res, (err) => handleMulterError(err, next));
}

export function uploadMultipleMedia(req, res, next) {
    const { limits } = getMediaConfig();
    const uploader = createMulterInstance().array("files", limits.maxFilesPerRequest);
    uploader(req, res, (err) => handleMulterError(err, next));
}
