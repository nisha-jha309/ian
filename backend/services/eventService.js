import mongoose from "mongoose";
import Event from "../models/Event.js";
import AppError from "../utils/AppError.js";
import {
    escapeRegex,
    assertValidObjectId,
    parseListQuery,
    buildPaginatedResponse,
} from "../utils/cmsHelpers.js";
import {
    assertValidMediaRefArray,
    resolveMediaFields,
} from "../utils/mediaReferences.js";

const EVENT_FIELDS_PROJECTION =
    "name banners summaryPoints displayOrder isActive createdAt updatedAt";
const PUBLIC_EVENT_PROJECTION =
    "name banners summaryPoints displayOrder";

function handleDuplicateDisplayOrder(error, displayOrder) {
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
                `${label} is already assigned to another event. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
        throw new AppError(
            "A conflicting event record already exists.",
            409,
            "DUPLICATE_EVENT"
        );
    }
    throw error;
}

function sanitizeSummaryPoints(points = []) {
    return points.map((point) => {
        if (point.contentType === "description") {
            return {
                title: point.title,
                contentType: "description",
                description: point.description,
            };
        }
        return {
            title: point.title,
            contentType: "resultStats",
            resultStats: point.resultStats.map((stat) => ({
                title: stat.title,
                number: stat.number,
            })),
        };
    });
}

export async function createEvent(data) {
    const existing = await Event.exists({ displayOrder: data.displayOrder });
    if (existing) {
        throw new AppError(
            `Display order ${data.displayOrder} is already assigned to another event. Please choose a unique positive integer.`,
            409,
            "DUPLICATE_DISPLAY_ORDER"
        );
    }

    const validatedBanners = await assertValidMediaRefArray(data.banners, {
        expectedType: "image",
        label: "Event banners",
    });

    try {
        const created = await Event.create({
            name: data.name,
            banners: validatedBanners,
            summaryPoints: sanitizeSummaryPoints(data.summaryPoints ?? []),
            displayOrder: data.displayOrder,
            isActive: data.isActive ?? true,
        });

        const doc = await Event.findById(created._id)
            .select(EVENT_FIELDS_PROJECTION)
            .lean();
        return await resolveMediaFields(doc, {
            arrayFields: ["banners"],
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateDisplayOrder(error, data.displayOrder);
    }
}

export async function listEvents(query, { publicOnly = false } = {}) {
    const { page, limit, skip, search, sort } = parseListQuery(query, {
        allowedSortFields: ["name", "displayOrder", "createdAt", "updatedAt"],
        defaultSortBy: "displayOrder",
        defaultSortOrder: "asc",
        maxLimit: 50,
        defaultLimit: 12,
    });

    const filter = {};
    if (publicOnly) {
        filter.isActive = true;
    } else if (query?.isActive === "true") {
        filter.isActive = true;
    } else if (query?.isActive === "false") {
        filter.isActive = false;
    }

    if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.name = regex;
    }

    const projection = publicOnly
        ? PUBLIC_EVENT_PROJECTION
        : EVENT_FIELDS_PROJECTION;

    const [items, total] = await Promise.all([
        Event.find(filter, projection)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Event.countDocuments(filter),
    ]);

    const resolvedItems = await resolveMediaFields(items, {
        arrayFields: ["banners"],
        publicOnly,
    });

    return buildPaginatedResponse(resolvedItems, total, page, limit);
}

export async function getEventById(id) {
    assertValidObjectId(id, "event ID");
    const event = await Event.findById(id)
        .select(EVENT_FIELDS_PROJECTION)
        .lean();
    if (!event) {
        throw new AppError("Event not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(event, {
        arrayFields: ["banners"],
        publicOnly: false,
    });
}

// Preserved for existing public route compatibility (/api/public/events/:slug).
export async function getPublishedEventBySlug(idOrSlug) {
    if (!mongoose.Types.ObjectId.isValid(idOrSlug)) {
        throw new AppError("Event not found.", 404, "NOT_FOUND");
    }
    const event = await Event.findOne({ _id: idOrSlug, isActive: true })
        .select(PUBLIC_EVENT_PROJECTION)
        .lean();
    if (!event) {
        throw new AppError("Event not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(event, {
        arrayFields: ["banners"],
        publicOnly: true,
    });
}

export async function updateEvent(id, data) {
    assertValidObjectId(id, "event ID");

    const updates = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.banners !== undefined) {
        updates.banners = await assertValidMediaRefArray(data.banners, {
            expectedType: "image",
            label: "Event banners",
        });
    }
    if (data.summaryPoints !== undefined) {
        updates.summaryPoints = sanitizeSummaryPoints(data.summaryPoints);
    }
    if (data.isActive !== undefined) {
        updates.isActive = data.isActive;
    }
    if (data.displayOrder !== undefined) {
        const conflict = await Event.exists({
            displayOrder: data.displayOrder,
            _id: { $ne: id },
        });
        if (conflict) {
            throw new AppError(
                `Display order ${data.displayOrder} is already assigned to another event. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
        updates.displayOrder = data.displayOrder;
    }

    try {
        const updated = await Event.findByIdAndUpdate(
            id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        )
            .select(EVENT_FIELDS_PROJECTION)
            .lean();

        if (!updated) {
            throw new AppError("Event not found.", 404, "NOT_FOUND");
        }
        return await resolveMediaFields(updated, {
            arrayFields: ["banners"],
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateDisplayOrder(error, data.displayOrder);
    }
}

export async function deleteEvent(id) {
    assertValidObjectId(id, "event ID");
    const deleted = await Event.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw new AppError("Event not found.", 404, "NOT_FOUND");
    }
    return deleted;
}
