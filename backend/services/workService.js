import Work, { WORK_CATEGORIES } from "../models/Work.js";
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
    assertValidMediaRefArray,
    resolveMediaFields,
} from "../utils/mediaReferences.js";

const WORK_MEDIA_CONFIG = {
    singleFields: ["image", "featuredVisual", "video"],
    arrayFields: ["posters", "eventBanners"],
};

const WORK_FIELDS_PROJECTION =
    "title description slug category industry isKeyProject displayOrder isActive video image featuredVisual posters eventBanners result testimonial highlights summaryPoints createdAt updatedAt";

const PUBLIC_LIST_PROJECTION =
    "title description slug category industry isKeyProject displayOrder video image featuredVisual posters eventBanners result testimonial highlights summaryPoints";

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
                `${label} is already assigned to another work. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
        throw new AppError(
            "A work record with this slug already exists.",
            409,
            "DUPLICATE_SLUG"
        );
    }
    throw error;
}

async function getNextDisplayOrder() {
    const highest = await Work.findOne({})
        .sort({ displayOrder: -1 })
        .select("displayOrder")
        .lean();
    const current = Number(highest?.displayOrder);
    return Number.isInteger(current) && current >= 1 ? current + 1 : 1;
}

export async function createWork(data) {
    const slug = data.slug ? slugify(data.slug) : slugify(data.title);
    if (!slug) {
        throw new AppError(
            "A valid slug could not be generated from the title.",
            400,
            "INVALID_SLUG"
        );
    }

    const displayOrder =
        data.displayOrder !== undefined
            ? data.displayOrder
            : await getNextDisplayOrder();

    const conflict = await Work.exists({ displayOrder });
    if (conflict) {
        throw new AppError(
            `Display order ${displayOrder} is already assigned to another work. Please choose a unique positive integer.`,
            409,
            "DUPLICATE_DISPLAY_ORDER"
        );
    }

    const [image, featuredVisual, video, posters, eventBanners] =
        await Promise.all([
            assertValidMediaRef(data.image, {
                expectedType: "image",
                label: "Work image",
                required: true,
            }),
            assertValidMediaRef(data.featuredVisual, {
                expectedType: "image",
                label: "Featured visual",
            }),
            assertValidMediaRef(data.video, {
                expectedType: "video",
                label: "Work video",
            }),
            assertValidMediaRefArray(data.posters, {
                expectedType: "image",
                label: "Posters",
            }),
            assertValidMediaRefArray(data.eventBanners, {
                expectedType: "image",
                label: "Event banners",
            }),
        ]);

    try {
        const created = await Work.create({
            title: data.title,
            description: data.description,
            slug,
            category: data.category,
            industry: data.industry ?? "",
            isKeyProject: data.isKeyProject ?? false,
            displayOrder,
            isActive: data.isActive ?? true,
            video,
            image,
            featuredVisual,
            posters,
            eventBanners,
            result: data.result ?? "",
            testimonial: data.testimonial ?? "",
            highlights: data.highlights ?? [],
            summaryPoints: data.summaryPoints ?? [],
        });

        const doc = await Work.findById(created._id)
            .select(WORK_FIELDS_PROJECTION)
            .lean();
        return await resolveMediaFields(doc, {
            ...WORK_MEDIA_CONFIG,
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateKey(error, displayOrder);
    }
}

export async function listWorks(query, { publicOnly = false } = {}) {
    const { page, limit, skip, search, sort, sortBy } = parseListQuery(query, {
        allowedSortFields: ["title", "displayOrder", "createdAt", "updatedAt"],
        defaultSortBy: "displayOrder",
        defaultSortOrder: "asc",
        maxLimit: 50,
        defaultLimit: 12,
    });

    const effectiveSort =
        sortBy === "displayOrder" ? { ...sort, createdAt: -1 } : sort;

    const filter = {};
    if (publicOnly) {
        filter.isActive = { $ne: false };
    } else if (query?.isActive === "true") {
        filter.isActive = { $ne: false };
    } else if (query?.isActive === "false") {
        filter.isActive = false;
    }

    if (
        typeof query?.category === "string" &&
        WORK_CATEGORIES.includes(query.category)
    ) {
        filter.category = query.category;
    }

    if (query?.isKeyProject === "true") {
        filter.isKeyProject = true;
    } else if (query?.isKeyProject === "false") {
        filter.isKeyProject = false;
    }

    if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.$or = [
            { title: regex },
            { slug: regex },
            { industry: regex },
            { description: regex },
        ];
    }

    const projection = publicOnly
        ? PUBLIC_LIST_PROJECTION
        : WORK_FIELDS_PROJECTION;

    const [items, total] = await Promise.all([
        Work.find(filter, projection)
            .sort(effectiveSort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Work.countDocuments(filter),
    ]);

    const resolvedItems = await resolveMediaFields(items, {
        ...WORK_MEDIA_CONFIG,
        publicOnly,
    });

    return buildPaginatedResponse(resolvedItems, total, page, limit);
}

export async function getWorkById(id) {
    assertValidObjectId(id, "work ID");
    const work = await Work.findById(id)
        .select(WORK_FIELDS_PROJECTION)
        .lean();
    if (!work) {
        throw new AppError("Work not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(work, {
        ...WORK_MEDIA_CONFIG,
        publicOnly: false,
    });
}

export async function getPublishedWorkBySlug(slug) {
    const normalized = slugify(slug);
    const work = await Work.findOne({ slug: normalized, isActive: { $ne: false } })
        .select(PUBLIC_LIST_PROJECTION)
        .lean();
    if (!work) {
        throw new AppError("Work not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(work, {
        ...WORK_MEDIA_CONFIG,
        publicOnly: true,
    });
}

export async function updateWork(id, data) {
    assertValidObjectId(id, "work ID");
    const updates = { ...data };

    if (updates.slug !== undefined) {
        const normalizedSlug = slugify(updates.slug);
        if (!normalizedSlug) {
            throw new AppError("Invalid slug.", 400, "INVALID_SLUG");
        }
        updates.slug = normalizedSlug;
    }

    if (updates.image !== undefined) {
        updates.image = await assertValidMediaRef(updates.image, {
            expectedType: "image",
            label: "Work image",
            required: true,
        });
    }
    if (updates.featuredVisual !== undefined) {
        updates.featuredVisual = await assertValidMediaRef(updates.featuredVisual, {
            expectedType: "image",
            label: "Featured visual",
        });
    }
    if (updates.video !== undefined) {
        updates.video = await assertValidMediaRef(updates.video, {
            expectedType: "video",
            label: "Work video",
        });
    }
    if (updates.posters !== undefined) {
        updates.posters = await assertValidMediaRefArray(updates.posters, {
            expectedType: "image",
            label: "Posters",
        });
    }
    if (updates.eventBanners !== undefined) {
        updates.eventBanners = await assertValidMediaRefArray(updates.eventBanners, {
            expectedType: "image",
            label: "Event banners",
        });
    }

    if (updates.displayOrder !== undefined) {
        const conflict = await Work.exists({
            displayOrder: updates.displayOrder,
            _id: { $ne: id },
        });
        if (conflict) {
            throw new AppError(
                `Display order ${updates.displayOrder} is already assigned to another work. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
    }

    try {
        const updated = await Work.findByIdAndUpdate(
            id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        )
            .select(WORK_FIELDS_PROJECTION)
            .lean();

        if (!updated) {
            throw new AppError("Work not found.", 404, "NOT_FOUND");
        }
        return await resolveMediaFields(updated, {
            ...WORK_MEDIA_CONFIG,
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateKey(error, updates.displayOrder);
    }
}

export async function deleteWork(id) {
    assertValidObjectId(id, "work ID");
    const deleted = await Work.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw new AppError("Work not found.", 404, "NOT_FOUND");
    }
    return deleted;
}
