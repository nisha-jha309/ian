import Work, { WORK_CATEGORIES } from "../models/Work.js";
import AppError from "../utils/AppError.js";
import {
    slugify,
    escapeRegex,
    assertValidObjectId,
    parseListQuery,
    buildPaginatedResponse,
} from "../utils/cmsHelpers.js";

const WORK_FIELDS_PROJECTION =
    "title description slug category industry isKeyProject video image featuredVisual posters eventBanners result testimonial highlights summaryPoints createdAt updatedAt";

const PUBLIC_LIST_PROJECTION =
    "title description slug category industry isKeyProject video image featuredVisual posters eventBanners result testimonial highlights summaryPoints";

function handleDuplicateSlug(error) {
    if (error?.code === 11000) {
        throw new AppError(
            "A work record with this slug already exists.",
            409,
            "DUPLICATE_SLUG"
        );
    }
    throw error;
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

    try {
        const created = await Work.create({
            title: data.title,
            description: data.description,
            slug,
            category: data.category,
            industry: data.industry ?? "",
            isKeyProject: data.isKeyProject ?? false,
            video: data.video ?? "",
            image: data.image,
            featuredVisual: data.featuredVisual ?? "",
            posters: data.posters ?? [],
            eventBanners: data.eventBanners ?? [],
            result: data.result ?? "",
            testimonial: data.testimonial ?? "",
            highlights: data.highlights ?? [],
            summaryPoints: data.summaryPoints ?? [],
        });

        return await Work.findById(created._id)
            .select(WORK_FIELDS_PROJECTION)
            .lean();
    } catch (error) {
        handleDuplicateSlug(error);
    }
}

export async function listWorks(query, { publicOnly = false } = {}) {
    const { page, limit, skip, search, sort } = parseListQuery(query, {
        allowedSortFields: ["title", "createdAt", "updatedAt"],
        defaultSortBy: "createdAt",
        defaultSortOrder: "desc",
        maxLimit: 50,
        defaultLimit: 12,
    });

    const filter = {};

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
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Work.countDocuments(filter),
    ]);

    return buildPaginatedResponse(items, total, page, limit);
}

export async function getWorkById(id) {
    assertValidObjectId(id, "work ID");
    const work = await Work.findById(id)
        .select(WORK_FIELDS_PROJECTION)
        .lean();
    if (!work) {
        throw new AppError("Work not found.", 404, "NOT_FOUND");
    }
    return work;
}

export async function getPublishedWorkBySlug(slug) {
    const normalized = slugify(slug);
    const work = await Work.findOne({ slug: normalized })
        .select(PUBLIC_LIST_PROJECTION)
        .lean();
    if (!work) {
        throw new AppError("Work not found.", 404, "NOT_FOUND");
    }
    return work;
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
        return updated;
    } catch (error) {
        handleDuplicateSlug(error);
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
