import mongoose from "mongoose";
import Media from "../models/Media.js";
import AppError from "./AppError.js";
import { isSafeUrlOrPath } from "./cmsHelpers.js";

const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

export function isMediaIdString(value) {
    return (
        typeof value === "string" &&
        OBJECT_ID_REGEX.test(value.trim()) &&
        mongoose.Types.ObjectId.isValid(value.trim())
    );
}

/**
 * Zod-compatible predicate accepting either a Media ObjectId or a legacy safe URL/path.
 */
export function isValidMediaRefOrLegacyUrl(value) {
    if (!value) return true;
    const trimmed = String(value).trim();
    if (isMediaIdString(trimmed)) return true;
    return isSafeUrlOrPath(trimmed);
}

/**
 * Validates a single media reference against the Media collection when it is an ObjectId.
 * Allows legacy safe http(s) URLs or relative /paths for backward compatibility.
 */
export async function assertValidMediaRef(
    value,
    { expectedType = "image", label = "Media", required = false } = {}
) {
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (!trimmed) {
        if (required) {
            throw new AppError(`${label} is required.`, 400, "MEDIA_REQUIRED");
        }
        return "";
    }

    if (!isMediaIdString(trimmed)) {
        if (!isSafeUrlOrPath(trimmed)) {
            throw new AppError(
                `${label} must be a valid media selection or safe URL/path.`,
                400,
                "INVALID_MEDIA_REFERENCE"
            );
        }
        return trimmed;
    }

    const doc = await Media.findById(trimmed).select("_id resourceType").lean();
    if (!doc) {
        throw new AppError(
            `${label}: selected media item does not exist.`,
            400,
            "INVALID_MEDIA_REFERENCE"
        );
    }

    if (expectedType && doc.resourceType !== expectedType) {
        throw new AppError(
            `${label}: expected ${expectedType} media, received ${doc.resourceType}.`,
            400,
            "INVALID_MEDIA_TYPE"
        );
    }

    return String(doc._id);
}

/**
 * Validates an ordered array of media references (deduplicates while preserving order).
 */
export async function assertValidMediaRefArray(
    values,
    { expectedType = "image", label = "Media" } = {}
) {
    if (!Array.isArray(values) || values.length === 0) return [];

    const seen = new Set();
    const unique = [];
    for (const raw of values) {
        const trimmed = typeof raw === "string" ? raw.trim() : "";
        if (!trimmed || seen.has(trimmed)) continue;
        seen.add(trimmed);
        unique.push(trimmed);
    }

    const mediaIds = unique.filter(isMediaIdString);
    if (mediaIds.length > 0) {
        const docs = await Media.find({ _id: { $in: mediaIds } })
            .select("_id resourceType")
            .lean();
        const byId = new Map(docs.map((d) => [String(d._id), d]));

        for (const id of mediaIds) {
            const doc = byId.get(id);
            if (!doc) {
                throw new AppError(
                    `${label}: selected media item (${id}) does not exist.`,
                    400,
                    "INVALID_MEDIA_REFERENCE"
                );
            }
            if (expectedType && doc.resourceType !== expectedType) {
                throw new AppError(
                    `${label}: expected ${expectedType} media, received ${doc.resourceType}.`,
                    400,
                    "INVALID_MEDIA_TYPE"
                );
            }
        }
    }

    for (const val of unique) {
        if (!isMediaIdString(val) && !isSafeUrlOrPath(val)) {
            throw new AppError(
                `${label} contains an invalid media reference or URL.`,
                400,
                "INVALID_MEDIA_REFERENCE"
            );
        }
    }

    return unique;
}

/**
 * Resolves stored Media IDs inside one or many documents in a single DB query.
 * - When publicOnly is true: replaces Media IDs in-place with public URLs.
 * - When publicOnly is false: keeps Media IDs in-place (for MediaPicker) and adds `<field>Url` / `<field>Urls`.
 * Legacy URL strings always pass through untouched.
 */
export async function resolveMediaFields(
    input,
    { singleFields = [], arrayFields = [], publicOnly = false } = {}
) {
    const isArray = Array.isArray(input);
    const docs = isArray ? input : input ? [input] : [];
    if (docs.length === 0) return input;

    const idSet = new Set();
    for (const doc of docs) {
        for (const field of singleFields) {
            const val = doc[field];
            if (isMediaIdString(val)) idSet.add(val.trim());
        }
        for (const field of arrayFields) {
            const arr = doc[field];
            if (Array.isArray(arr)) {
                for (const val of arr) {
                    if (isMediaIdString(val)) idSet.add(val.trim());
                }
            }
        }
    }

    const urlById = new Map();
    if (idSet.size > 0) {
        const mediaDocs = await Media.find({ _id: { $in: Array.from(idSet) } })
            .select("_id url variants resourceType")
            .lean();
        for (const m of mediaDocs) {
            urlById.set(String(m._id), m.url);
        }
    }

    const resolveOne = (val) => {
        if (!val) return "";
        const trimmed = String(val).trim();
        if (isMediaIdString(trimmed)) {
            return urlById.get(trimmed) || "";
        }
        return trimmed;
    };

    const mapped = docs.map((doc) => {
        const copy = { ...doc };
        for (const field of singleFields) {
            const resolved = resolveOne(doc[field]);
            if (publicOnly) {
                copy[field] = resolved;
            } else {
                copy[`${field}Url`] = resolved;
            }
        }
        for (const field of arrayFields) {
            const arr = Array.isArray(doc[field]) ? doc[field] : [];
            const resolvedArr = arr.map(resolveOne).filter(Boolean);
            if (publicOnly) {
                copy[field] = resolvedArr;
            } else {
                copy[`${field}Urls`] = resolvedArr;
            }
        }
        return copy;
    });

    return isArray ? mapped : mapped[0];
}
