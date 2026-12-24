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

const EVENT_FIELDS_PROJECTION = "name banners summaryPoints createdAt updatedAt";
const PUBLIC_EVENT_PROJECTION = "name banners summaryPoints";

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
    const validatedBanners = await assertValidMediaRefArray(data.banners, {
        expectedType: "image",
        label: "Event banners",
    });

    const created = await Event.create({
        name: data.name,
        banners: validatedBanners,
        summaryPoints: sanitizeSummaryPoints(data.summaryPoints ?? []),
    });

    const doc = await Event.findById(created._id)
        .select(EVENT_FIELDS_PROJECTION)
        .lean();
    return await resolveMediaFields(doc, {
        arrayFields: ["banners"],
        publicOnly: false,
    });
}

export async function listEvents(query, { publicOnly = false } = {}) {
    const { page, limit, skip, search, sort } = parseListQuery(query, {
        allowedSortFields: ["name", "createdAt", "updatedAt"],
        defaultSortBy: "createdAt",
        defaultSortOrder: "desc",
        maxLimit: 50,
        defaultLimit: 12,
    });

    const filter = {};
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
    const event = await Event.findById(idOrSlug)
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
}

export async function deleteEvent(id) {
    assertValidObjectId(id, "event ID");
    const deleted = await Event.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw new AppError("Event not found.", 404, "NOT_FOUND");
    }
    return deleted;
}
