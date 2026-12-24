import Job, {
    JOB_DEPARTMENTS,
    JOB_EMPLOYMENT_TYPES,
    JOB_APPLICATION_STATUSES,
} from "../models/Job.js";
import AppError from "../utils/AppError.js";
import {
    slugify,
    escapeRegex,
    assertValidObjectId,
    parseListQuery,
    buildPaginatedResponse,
} from "../utils/cmsHelpers.js";

const JOB_FIELDS_PROJECTION =
    "title slug shortDescription location department experience employmentType aboutRole responsibilities skills qualifications whatWeOffer displayOrder isActive applicationStatus createdAt updatedAt";

const PUBLIC_JOB_PROJECTION =
    "title slug shortDescription location department experience employmentType aboutRole responsibilities skills qualifications whatWeOffer displayOrder applicationStatus";

function handleDuplicateSlug(error) {
    if (error?.code === 11000) {
        throw new AppError(
            "A job posting with this slug already exists.",
            409,
            "DUPLICATE_SLUG"
        );
    }
    throw error;
}

export async function createJob(data) {
    const slug = data.slug ? slugify(data.slug) : slugify(data.title);
    if (!slug) {
        throw new AppError(
            "A valid slug could not be generated from the job title.",
            400,
            "INVALID_SLUG"
        );
    }

    try {
        const created = await Job.create({
            title: data.title,
            slug,
            shortDescription: data.shortDescription,
            location: data.location ?? "",
            department: data.department,
            experience: data.experience ?? "",
            employmentType: data.employmentType ?? "full-time",
            aboutRole: data.aboutRole,
            responsibilities: data.responsibilities,
            skills: data.skills ?? "",
            qualifications: data.qualifications ?? "",
            whatWeOffer: data.whatWeOffer ?? "",
            displayOrder: data.displayOrder ?? 0,
            isActive: data.isActive ?? true,
            applicationStatus: data.applicationStatus ?? "open",
        });

        return await Job.findById(created._id)
            .select(JOB_FIELDS_PROJECTION)
            .lean();
    } catch (error) {
        handleDuplicateSlug(error);
    }
}

export async function listJobs(query, { publicOnly = false } = {}) {
    const { page, limit, skip, search, sort } = parseListQuery(query, {
        allowedSortFields: ["title", "displayOrder", "createdAt", "updatedAt"],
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

    if (
        typeof query?.applicationStatus === "string" &&
        JOB_APPLICATION_STATUSES.includes(query.applicationStatus)
    ) {
        filter.applicationStatus = query.applicationStatus;
    }

    if (
        typeof query?.department === "string" &&
        JOB_DEPARTMENTS.includes(query.department)
    ) {
        filter.department = query.department;
    }

    if (
        typeof query?.employmentType === "string" &&
        JOB_EMPLOYMENT_TYPES.includes(query.employmentType)
    ) {
        filter.employmentType = query.employmentType;
    }

    if (search) {
        const regex = new RegExp(escapeRegex(search), "i");
        filter.$or = [
            { title: regex },
            { slug: regex },
            { shortDescription: regex },
            { department: regex },
            { location: regex },
            { experience: regex },
        ];
    }

    const projection = publicOnly
        ? PUBLIC_JOB_PROJECTION
        : JOB_FIELDS_PROJECTION;

    const [items, total] = await Promise.all([
        Job.find(filter, projection)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Job.countDocuments(filter),
    ]);

    return buildPaginatedResponse(items, total, page, limit);
}

export async function getJobById(id) {
    assertValidObjectId(id, "job ID");
    const job = await Job.findById(id)
        .select(JOB_FIELDS_PROJECTION)
        .lean();
    if (!job) {
        throw new AppError("Job posting not found.", 404, "NOT_FOUND");
    }
    return job;
}

export async function getOpenJobBySlug(slug) {
    const normalized = slugify(slug);
    const job = await Job.findOne({ slug: normalized, isActive: true })
        .select(PUBLIC_JOB_PROJECTION)
        .lean();
    if (!job) {
        throw new AppError("Job posting not found.", 404, "NOT_FOUND");
    }
    return job;
}

export async function updateJob(id, data) {
    assertValidObjectId(id, "job ID");
    const updates = { ...data };

    if (updates.slug !== undefined) {
        const normalizedSlug = slugify(updates.slug);
        if (!normalizedSlug) {
            throw new AppError("Invalid slug.", 400, "INVALID_SLUG");
        }
        updates.slug = normalizedSlug;
    }

    try {
        const updated = await Job.findByIdAndUpdate(
            id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        )
            .select(JOB_FIELDS_PROJECTION)
            .lean();

        if (!updated) {
            throw new AppError("Job posting not found.", 404, "NOT_FOUND");
        }
        return updated;
    } catch (error) {
        handleDuplicateSlug(error);
    }
}

export async function deleteJob(id) {
    assertValidObjectId(id, "job ID");
    const deleted = await Job.findByIdAndDelete(id).lean();
    if (!deleted) {
        throw new AppError("Job posting not found.", 404, "NOT_FOUND");
    }
    return deleted;
}
