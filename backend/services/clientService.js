import Client from "../models/Client.js";
import Work from "../models/Work.js";
import AppError from "../utils/AppError.js";
import {
    escapeRegex,
    assertValidObjectId,
    parseListQuery,
    buildPaginatedResponse,
} from "../utils/cmsHelpers.js";
import {
    assertValidMediaRef,
    resolveMediaFields,
} from "../utils/mediaReferences.js";

function handleDuplicateDisplayOrder(error, displayOrder) {
    if (error?.code === 11000) {
        const keyPattern = error.keyPattern || {};
        if (
            keyPattern.displayOrder !== undefined ||
            String(error.message || "").includes("displayOrder")
        ) {
            const label =
                displayOrder !== undefined ? `Display order ${displayOrder}` : "This display order";
            throw new AppError(
                `${label} is already assigned to another client. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
        throw new AppError(
            "A conflicting client record already exists.",
            409,
            "DUPLICATE_CLIENT"
        );
    }
    throw error;
}

export async function createClient(data) {
    const existing = await Client.exists({ displayOrder: data.displayOrder });
    if (existing) {
        throw new AppError(
            `Display order ${data.displayOrder} is already assigned to another client. Please choose a unique positive integer.`,
            409,
            "DUPLICATE_DISPLAY_ORDER"
        );
    }

    const validatedLogo = await assertValidMediaRef(data.logo, {
        expectedType: "image",
        label: "Client logo",
        required: true,
    });

    try {
        const created = await Client.create({
            name: data.name,
            logo: validatedLogo,
            displayOrder: data.displayOrder,
            isActive: data.isActive ?? true,
        });
        return await resolveMediaFields(created.toObject(), {
            singleFields: ["logo"],
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateDisplayOrder(error, data.displayOrder);
    }
}

export async function listClients(query, { publicOnly = false } = {}) {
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

    const projection = publicOnly ? "name logo displayOrder" : undefined;

    const [items, total] = await Promise.all([
        Client.find(filter, projection)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Client.countDocuments(filter),
    ]);

    const resolvedItems = await resolveMediaFields(items, {
        singleFields: ["logo"],
        publicOnly,
    });

    return buildPaginatedResponse(resolvedItems, total, page, limit);
}

export async function getClientById(id) {
    assertValidObjectId(id, "client ID");
    const client = await Client.findById(id).lean();
    if (!client) {
        throw new AppError("Client not found.", 404, "NOT_FOUND");
    }
    return await resolveMediaFields(client, {
        singleFields: ["logo"],
        publicOnly: false,
    });
}

export async function updateClient(id, data) {
    assertValidObjectId(id, "client ID");

    const updates = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.logo !== undefined) {
        updates.logo = await assertValidMediaRef(data.logo, {
            expectedType: "image",
            label: "Client logo",
            required: true,
        });
    }
    if (data.isActive !== undefined) updates.isActive = data.isActive;
    if (data.displayOrder !== undefined) {
        // Ensure another client does not already own this displayOrder.
        const conflict = await Client.exists({
            displayOrder: data.displayOrder,
            _id: { $ne: id },
        });
        if (conflict) {
            throw new AppError(
                `Display order ${data.displayOrder} is already assigned to another client. Please choose a unique positive integer.`,
                409,
                "DUPLICATE_DISPLAY_ORDER"
            );
        }
        updates.displayOrder = data.displayOrder;
    }

    try {
        const updated = await Client.findByIdAndUpdate(
            id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).lean();

        if (!updated) {
            throw new AppError("Client not found.", 404, "NOT_FOUND");
        }
        return await resolveMediaFields(updated, {
            singleFields: ["logo"],
            publicOnly: false,
        });
    } catch (error) {
        handleDuplicateDisplayOrder(error, data.displayOrder);
    }
}

export async function deleteClient(id) {
    assertValidObjectId(id, "client ID");

    // Protect referential integrity: block deletion if referenced by any Work record.
    const referencedWorkCount = await Work.countDocuments({ client: id });
    if (referencedWorkCount > 0) {
        throw new AppError(
            `Cannot delete this client because it is referenced by ${referencedWorkCount} work record(s). Unlink those works first.`,
            409,
            "RESOURCE_IN_USE"
        );
    }

    const deleted = await Client.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw new AppError("Client not found.", 404, "NOT_FOUND");
    }
    return deleted;
}
