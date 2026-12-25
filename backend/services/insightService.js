import Insight, { INSIGHT_STATUSES } from "../models/Insight.js";
import AppError from "../utils/AppError.js";
import {
    slugify,
    escapeRegex,
    assertValidObjectId,
    parseListQuery,
    buildPaginatedResponse,
} from "../utils/cmsHelpers.js";
import {
    assertValidMediaRef,
    resolveMediaFields,
} from "../utils/mediaReferences.js";

function handleDuplicateKey(error, displayOrder) {
    if (error?.code === 11000) {
        const keyPattern = error.keyPattern || {};
        if (
            keyPattern.displayOrder !== undefined ||
            String(error.message || "").includes("displayOrder")
        ) {
            const label =
                displayOrder !== undefined
                    ? `Display order ${displayOrder}`
                    : "This display order";
            throw new AppError(
                `${label} is already assigned to another insight. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
        throw new AppError(
            "An insight with this slug already exists.",
            409,
            "DUPLICATE_SLUG"
        );
    }
    throw error;
}

async function getNextDisplayOrder() {
    const highest = await Insight.findOne({})
        .sort({ displayOrder: -1 })
        .select("displayOrder")
        .lean();
    const current = Number(highest?.displayOrder);
    return Number.isInteger(current) && current >= 1 ? current + 1 : 1;
}

export async function createInsight(data) {
    const slug = data.slug ? slugify(data.slug) : slugify(data.title);
    if (!slug) {
        throw new AppError("A valid slug could not be generated from the title.", 400, "INVALID_SLUG");
    }

    const displayOrder =
        data.displayOrder !== undefined
            ? data.displayOrder
            : await getNextDisplayOrder();

    const conflict = await Insight.exists({ displayOrder });
    if (conflict) {
        throw new AppError(
            `Display order ${displayOrder} is already assigned to another insight. Please choose a unique positive integer.`,
            409,
            "DUPLICATE_DISPLAY_ORDER"
        );
    }

    const publishedAt =
        data.publishedAt || (data.status === "published" ? new Date() : null);

    const validatedCover = await assertValidMediaRef(data.coverImage, {
        expectedType: "image",
        label: "Featured image",
        required: true,
    });

    try {
        const created = await Insight.create({
            ...data,
            coverImage: validatedCover,
            slug,
            displayOrder,
            isActive: data.isActive ?? true,
            publishedAt,
        });
        return await resolveMediaFields(created.toObject(), {
            singleFields: ["coverImage"],
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateKey(error, displayOrder);
    }
}

export async function listInsights(query, { publicOnly = false } = {}) {
    const { page, limit, skip, search, sort, sortBy } = parseListQuery(query, {
        allowedSortFields: ["title", "displayOrder", "publishedAt", "createdAt", "updatedAt"],
        defaultSortBy: "displayOrder",
        defaultSortOrder: "asc",
        maxLimit: 50,
        defaultLimit: 12,
    });

    const effectiveSort =
        sortBy === "displayOrder"
            ? { ...sort, publishedAt: -1, createdAt: -1 }
            : sort;

    const filter = {};
    if (publicOnly) {
        filter.status = "published";
        filter.isActive = { $ne: false };
    } else {
        if (
            typeof query?.status === "string" &&
            INSIGHT_STATUSES.includes(query.status)
        ) {
            filter.status = query.status;
        }
        if (query?.isActive === "true") {
            filter.isActive = { $ne: false };
        } else if (query?.isActive === "false") {
            filter.isActive = false;
        }
    }

    if (typeof query?.category === "string" && query.category.trim()) {
        filter.category = query.category.trim().slice(0, 120);
    }

    if (typeof query?.tag === "string" && query.tag.trim()) {
        filter.tags = query.tag.trim().slice(0, 50);
    }

    if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.$or = [
            { title: regex },
            { slug: regex },
            { author: regex },
            { category: regex },
        ];
    }

    const projection = publicOnly
        ? "title slug coverImage author category tags readTime publishedAt content displayOrder createdAt"
        : "-excerpt";

    const [items, total] = await Promise.all([
        Insight.find(filter, projection)
            .sort(effectiveSort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Insight.countDocuments(filter),
    ]);

    const resolvedItems = await resolveMediaFields(items, {
        singleFields: ["coverImage"],
        publicOnly,
    });

    return buildPaginatedResponse(resolvedItems, total, page, limit);
}

export async function getInsightById(id) {
    assertValidObjectId(id, "insight ID");
    const insight = await Insight.findById(id).select("-excerpt").lean();
    if (!insight) {
        throw new AppError("Insight not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(insight, {
        singleFields: ["coverImage"],
        publicOnly: false,
    });
}

export async function getPublishedInsightBySlug(slug) {
    const normalized = slugify(slug);
    const insight = await Insight.findOne({
        slug: normalized,
        status: "published",
        isActive: { $ne: false },
    })
        .select("-status -isActive -excerpt")
        .lean();
    if (!insight) {
        throw new AppError("Insight not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(insight, {
        singleFields: ["coverImage"],
        publicOnly: true,
    });
}

export async function updateInsight(id, data) {
    assertValidObjectId(id, "insight ID");
    const updates = { ...data };

    if (updates.slug !== undefined) {
        const normalizedSlug = slugify(updates.slug);
        if (!normalizedSlug) {
            throw new AppError("Invalid slug.", 400, "INVALID_SLUG");
        }
        updates.slug = normalizedSlug;
    }

    if (updates.coverImage !== undefined) {
        updates.coverImage = await assertValidMediaRef(updates.coverImage, {
            expectedType: "image",
            label: "Featured image",
            required: true,
        });
    }

    if (updates.displayOrder !== undefined) {
        const conflict = await Insight.exists({
            displayOrder: updates.displayOrder,
            _id: { $ne: id },
        });
        if (conflict) {
            throw new AppError(
                `Display order ${updates.displayOrder} is already assigned to another insight. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
    }

    if (updates.status === "published" && !updates.publishedAt) {
        const existing = await Insight.findById(id).select("publishedAt").lean();
        if (existing && !existing.publishedAt) {
            updates.publishedAt = new Date();
        }
    }

    try {
        const updated = await Insight.findByIdAndUpdate(
            id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).lean();

        if (!updated) {
            throw new AppError("Insight not found.", 404, "NOT_FOUND");
        }
        return await resolveMediaFields(updated, {
            singleFields: ["coverImage"],
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateKey(error, updates.displayOrder);
    }
}

export async function deleteInsight(id) {
    assertValidObjectId(id, "insight ID");
    const deleted = await Insight.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw new AppError("Insight not found.", 404, "NOT_FOUND");
    }
    return deleted;
}
