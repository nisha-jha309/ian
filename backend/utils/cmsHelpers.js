import mongoose from "mongoose";
import AppError from "../utils/AppError.js";

/**
 * Generates a URL-safe lowercase slug from a title or name.
 */
export function slugify(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 120);
}

/**
 * Escapes regex special characters to prevent ReDoS and NoSQL regex injection.
 */
export function escapeRegex(value) {
    return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Ensures a MongoDB ObjectId string is valid before querying.
 */
export function assertValidObjectId(id, label = "ID") {
    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError(`Invalid ${label}.`, 400, "INVALID_ID");
    }
}

/**
 * Parses and clamps safe pagination, search, and sort parameters from req.query.
 */
export function parseListQuery(
    query,
    {
        allowedSortFields = ["createdAt", "updatedAt"],
        defaultSortBy = "createdAt",
        defaultSortOrder = "desc",
        maxLimit = 50,
        defaultLimit = 10,
    } = {}
) {
    const rawPage = Number.parseInt(String(query?.page ?? "1"), 10);
    const rawLimit = Number.parseInt(String(query?.limit ?? String(defaultLimit)), 10);

    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit =
        Number.isFinite(rawLimit) && rawLimit >= 1
            ? Math.min(rawLimit, maxLimit)
            : defaultLimit;
    const skip = (page - 1) * limit;

    const search =
        typeof query?.search === "string"
            ? query.search.trim().slice(0, 100)
            : "";

    const rawSortBy = typeof query?.sortBy === "string" ? query.sortBy.trim() : "";
    const sortBy = allowedSortFields.includes(rawSortBy)
        ? rawSortBy
        : defaultSortBy;

    const rawOrder = typeof query?.sortOrder === "string" ? query.sortOrder.trim().toLowerCase() : defaultSortOrder;
    const sortOrder = rawOrder === "asc" ? 1 : -1;

    return {
        page,
        limit,
        skip,
        search,
        sort: { [sortBy]: sortOrder },
        sortBy,
        sortOrder: sortOrder === 1 ? "asc" : "desc",
    };
}

/**
 * Builds standard paginated response envelope.
 */
export function buildPaginatedResponse(items, total, page, limit) {
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
        items,
        pagination: {
            total,
            page,
            limit,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
        },
    };
}

/**
 * Validates that a URL/path uses only safe schemes (http, https, or relative /path).
 */
export function isSafeUrlOrPath(value) {
    if (!value) return true;
    const trimmed = String(value).trim();
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
        return true;
    }
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

/**
 * Validates that an external URL uses http:// or https://.
 */
export function isSafeHttpUrl(value) {
    if (!value) return true;
    try {
        const parsed = new URL(String(value).trim());
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}
