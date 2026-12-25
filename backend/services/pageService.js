import mongoose from "mongoose";
import Page, { PAGE_KEYS } from "../models/Page.js";
import Client from "../models/Client.js";
import Work from "../models/Work.js";
import Insight from "../models/Insight.js";
import Job from "../models/Job.js";
import Media from "../models/Media.js";
import AppError from "../utils/AppError.js";
import {
    assertValidMediaRef,
    isMediaIdString,
    resolveMediaFields,
} from "../utils/mediaReferences.js";
import { validateSectionUpdatePayload } from "../validators/pageValidator.js";

function assertValidPageKey(pageKey) {
    const normalized = String(pageKey || "").trim().toLowerCase();
    if (!PAGE_KEYS.includes(normalized)) {
        throw new AppError(`Page "${pageKey}" not found.`, 404, "NOT_FOUND");
    }
    return normalized;
}

// Validate any media references inside a specific section's content
async function validateSectionMedia(pageKey, sectionKey, content) {
    const key = `${pageKey}:${sectionKey}`;
    const copy = structuredClone(content);

    if (key === "home:hero-banner") {
        copy.slides = await Promise.all(
            copy.slides.map(async (slide) => ({
                ...slide,
                media: await assertValidMediaRef(slide.media, {
                    expectedType: slide.type === "video" ? "video" : "image",
                    label: "Slide media",
                    required: true,
                }),
                poster: slide.poster
                    ? await assertValidMediaRef(slide.poster, {
                          expectedType: "image",
                          label: "Slide poster",
                      })
                    : "",
            }))
        );
    } else if (key === "home:intro") {
        copy.inlineMedia = await Promise.all(
            copy.inlineMedia.map((val, i) =>
                assertValidMediaRef(val, {
                    expectedType: "image",
                    label: `Inline media ${i + 1}`,
                    required: true,
                })
            )
        );
    } else if (key === "home:what-we-do") {
        copy.products = await Promise.all(
            copy.products.map(async (product, i) => ({
                ...product,
                logo: await assertValidMediaRef(product.logo, {
                    expectedType: "image",
                    label: `Product ${i + 1} logo`,
                    required: true,
                }),
                image: await assertValidMediaRef(product.image, {
                    expectedType: "image",
                    label: `Product ${i + 1} image`,
                    required: true,
                }),
            }))
        );
    } else if (
        key === "what-we-do:hero" ||
        key === "careers:hero" ||
        key === "contact:hero"
    ) {
        copy.backgroundImage = await assertValidMediaRef(copy.backgroundImage, {
            expectedType: "image",
            label: "Background image",
            required: true,
        });
    } else if (key === "careers:join-team") {
        copy.image = await assertValidMediaRef(copy.image, {
            expectedType: "image",
            label: "Join team image",
            required: true,
        });
    } else if (key === "careers:our-people") {
        copy.galleryImages = await Promise.all(
            copy.galleryImages.map(async (item, i) => ({
                ...item,
                image: await assertValidMediaRef(item.image, {
                    expectedType: "image",
                    label: `Gallery image ${i + 1}`,
                    required: true,
                }),
            }))
        );
    } else if (key === "about:leadership") {
        copy.leaders = await Promise.all(
            copy.leaders.map(async (leader, i) => ({
                ...leader,
                image: await assertValidMediaRef(leader.image, {
                    expectedType: "image",
                    label: `Leader ${i + 1} photo`,
                    required: true,
                }),
            }))
        );
    } else if (key === "about:awards") {
        copy.bannerImage = await assertValidMediaRef(copy.bannerImage, {
            expectedType: "image",
            label: "Awards banner image",
            required: true,
        });
    } else if (key === "about:book") {
        copy.bookImage = await assertValidMediaRef(copy.bookImage, {
            expectedType: "image",
            label: "Book image",
            required: true,
        });
        copy.authorAvatar = copy.authorAvatar
            ? await assertValidMediaRef(copy.authorAvatar, {
                  expectedType: "image",
                  label: "Author avatar",
              })
            : "";
    }

    return copy;
}

// Collect all Media ID strings from a section's content object recursively
function collectMediaIds(value, idSet) {
    if (!value) return;
    if (typeof value === "string") {
        if (isMediaIdString(value)) idSet.add(value.trim());
        return;
    }
    if (Array.isArray(value)) {
        for (const item of value) collectMediaIds(item, idSet);
        return;
    }
    if (typeof value === "object") {
        for (const val of Object.values(value)) collectMediaIds(val, idSet);
    }
}

function replaceMediaIdsInContent(value, urlById, publicOnly) {
    if (!value) return value;
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (isMediaIdString(trimmed) && publicOnly) {
            return urlById.get(trimmed) || "";
        }
        return value;
    }
    if (Array.isArray(value)) {
        return value.map((item) =>
            replaceMediaIdsInContent(item, urlById, publicOnly)
        );
    }
    if (typeof value === "object") {
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            out[k] = replaceMediaIdsInContent(v, urlById, publicOnly);
            if (!publicOnly && typeof v === "string" && isMediaIdString(v.trim())) {
                out[`${k}Url`] = urlById.get(v.trim()) || "";
            }
            if (!publicOnly && Array.isArray(v) && v.every((x) => typeof x === "string")) {
                const resolvedList = v.map((x) =>
                    isMediaIdString(x.trim()) ? urlById.get(x.trim()) || "" : x
                );
                if (v.some((x) => isMediaIdString(x.trim()))) {
                    out[`${k}Urls`] = resolvedList;
                }
            }
        }
        return out;
    }
    return value;
}

async function resolvePageSectionsMedia(sections, { publicOnly = false } = {}) {
    const idSet = new Set();
    for (const section of sections) {
        collectMediaIds(section.content, idSet);
    }

    const urlById = new Map();
    if (idSet.size > 0) {
        const docs = await Media.find({ _id: { $in: Array.from(idSet) } })
            .select("_id url")
            .lean();
        for (const doc of docs) {
            urlById.set(String(doc._id), doc.url);
        }
    }

    return sections.map((section) => ({
        ...section,
        content: replaceMediaIdsInContent(section.content, urlById, publicOnly),
    }));
}

function preserveManualOrder(items, selectedIds) {
    const byId = new Map(items.map((item) => [String(item._id), item]));
    return selectedIds
        .map((id) => byId.get(String(id)))
        .filter(Boolean);
}

async function resolveCmsSectionItems(cmsConfig) {
    if (!cmsConfig?.module) return [];
    const { module: mod, selectionMode, limit = 12, selectedIds = [] } = cmsConfig;

    if (mod === "clients") {
        if (selectionMode === "manual") {
            if (!selectedIds.length) return [];
            const docs = await Client.find(
                { _id: { $in: selectedIds }, isActive: true },
                "name logo displayOrder"
            ).lean();
            const ordered = preserveManualOrder(docs, selectedIds).slice(0, limit);
            return resolveMediaFields(ordered, {
                singleFields: ["logo"],
                publicOnly: true,
            });
        }
        const docs = await Client.find(
            { isActive: true },
            "name logo displayOrder"
        )
            .sort({ displayOrder: 1 })
            .limit(limit)
            .lean();
        return resolveMediaFields(docs, {
            singleFields: ["logo"],
            publicOnly: true,
        });
    }

    if (mod === "works") {
        const projection =
            "title description slug category industry isKeyProject image";
        if (selectionMode === "manual") {
            if (!selectedIds.length) return [];
            const docs = await Work.find(
                { _id: { $in: selectedIds } },
                projection
            ).lean();
            const ordered = preserveManualOrder(docs, selectedIds).slice(0, limit);
            return resolveMediaFields(ordered, {
                singleFields: ["image"],
                publicOnly: true,
            });
        }
        const filter =
            selectionMode === "key-projects" ? { isKeyProject: true } : {};
        const docs = await Work.find(filter, projection)
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
        return resolveMediaFields(docs, {
            singleFields: ["image"],
            publicOnly: true,
        });
    }

    if (mod === "insights") {
        const projection =
            "title slug coverImage author category tags readTime publishedAt content displayOrder createdAt";
        if (selectionMode === "manual") {
            if (!selectedIds.length) return [];
            const docs = await Insight.find(
                {
                    _id: { $in: selectedIds },
                    status: "published",
                    isActive: { $ne: false },
                },
                projection
            ).lean();
            const ordered = preserveManualOrder(docs, selectedIds).slice(0, limit);
            return resolveMediaFields(ordered, {
                singleFields: ["coverImage"],
                publicOnly: true,
            });
        }
        const docs = await Insight.find(
            { status: "published", isActive: { $ne: false } },
            projection
        )
            .sort({ displayOrder: 1, publishedAt: -1, createdAt: -1 })
            .limit(limit)
            .lean();
        return resolveMediaFields(docs, {
            singleFields: ["coverImage"],
            publicOnly: true,
        });
    }

    if (mod === "jobs") {
        const projection =
            "title slug shortDescription location department experience employmentType displayOrder applicationStatus";
        if (selectionMode === "manual") {
            if (!selectedIds.length) return [];
            const docs = await Job.find(
                { _id: { $in: selectedIds }, isActive: true },
                projection
            ).lean();
            return preserveManualOrder(docs, selectedIds).slice(0, limit);
        }
        return Job.find({ isActive: true }, projection)
            .sort({ displayOrder: 1, createdAt: -1 })
            .limit(limit)
            .lean();
    }

    return [];
}

async function assertSelectedCmsIdsExist(moduleName, selectedIds) {
    if (!Array.isArray(selectedIds) || selectedIds.length === 0) return [];

    const uniqueIds = [...new Set(selectedIds.map((id) => String(id).trim()))];
    const modelMap = {
        clients: Client,
        works: Work,
        insights: Insight,
        jobs: Job,
    };
    const Model = modelMap[moduleName];
    if (!Model) {
        throw new AppError(`Unsupported CMS module "${moduleName}".`, 400, "VALIDATION_ERROR");
    }

    const foundCount = await Model.countDocuments({
        _id: { $in: uniqueIds.map((id) => new mongoose.Types.ObjectId(id)) },
    });
    if (foundCount !== uniqueIds.length) {
        throw new AppError(
            `One or more selected ${moduleName} records do not exist.`,
            400,
            "INVALID_CMS_REFERENCE"
        );
    }
    return uniqueIds.map((id) => new mongoose.Types.ObjectId(id));
}

export async function listAdminPages() {
    const pages = await Page.find({})
        .sort({ pageKey: 1 })
        .lean();

    const orderMap = new Map(PAGE_KEYS.map((key, idx) => [key, idx]));
    pages.sort(
        (a, b) => (orderMap.get(a.pageKey) ?? 99) - (orderMap.get(b.pageKey) ?? 99)
    );

    return pages.map((page) => {
        const sections = Array.isArray(page.sections) ? page.sections : [];
        const visibleCount = sections.filter((s) => s.isVisible !== false).length;
        return {
            _id: page._id,
            pageKey: page.pageKey,
            title: page.title,
            route: page.route,
            sectionCount: sections.length,
            visibleCount,
            hiddenCount: sections.length - visibleCount,
            updatedAt: page.updatedAt,
        };
    });
}

export async function getAdminPageByKey(pageKey) {
    const key = assertValidPageKey(pageKey);
    const page = await Page.findOne({ pageKey: key }).lean();
    if (!page) {
        throw new AppError(`Page "${key}" not found. Run seedPages script first.`, 404, "NOT_FOUND");
    }

    const sortedSections = [...(page.sections || [])].sort(
        (a, b) => a.order - b.order
    );
    const resolvedSections = await resolvePageSectionsMedia(sortedSections, {
        publicOnly: false,
    });

    return {
        ...page,
        sections: resolvedSections,
    };
}

export async function getPublicPageByKey(pageKey) {
    const key = assertValidPageKey(pageKey);
    const page = await Page.findOne({ pageKey: key }).lean();
    if (!page) {
        throw new AppError(`Page "${key}" not found.`, 404, "NOT_FOUND");
    }

    const sortedSections = [...(page.sections || [])].sort(
        (a, b) => a.order - b.order
    );
    const resolvedSections = await resolvePageSectionsMedia(sortedSections, {
        publicOnly: true,
    });

    const hydratedSections = await Promise.all(
        resolvedSections.map(async (section) => {
            if (section.type === "reusable-cms-managed" && section.cmsConfig) {
                const items =
                    section.isVisible === false
                        ? []
                        : await resolveCmsSectionItems(section.cmsConfig);
                return {
                    sectionKey: section.sectionKey,
                    label: section.label,
                    type: section.type,
                    order: section.order,
                    isVisible: section.isVisible !== false,
                    content: section.content,
                    cmsConfig: {
                        module: section.cmsConfig.module,
                        selectionMode: section.cmsConfig.selectionMode,
                        limit: section.cmsConfig.limit,
                    },
                    items,
                };
            }
            return {
                sectionKey: section.sectionKey,
                label: section.label,
                type: section.type,
                order: section.order,
                isVisible: section.isVisible !== false,
                content: section.content,
            };
        })
    );

    return {
        pageKey: page.pageKey,
        title: page.title,
        route: page.route,
        sections: hydratedSections,
    };
}

export async function updatePageSection(pageKey, sectionKey, body) {
    const key = assertValidPageKey(pageKey);
    const normalizedSectionKey = String(sectionKey || "").trim().toLowerCase();

    const page = await Page.findOne({ pageKey: key }).lean();
    if (!page) {
        throw new AppError(`Page "${key}" not found.`, 404, "NOT_FOUND");
    }

    const existingSection = (page.sections || []).find(
        (s) => s.sectionKey === normalizedSectionKey
    );
    if (!existingSection) {
        throw new AppError(
            `Section "${normalizedSectionKey}" not found on page "${key}".`,
            404,
            "NOT_FOUND"
        );
    }

    const validated = validateSectionUpdatePayload(key, existingSection, body);

    const setFields = {
        "sections.$.updatedAt": new Date(),
    };

    if (validated.isVisible !== undefined) {
        setFields["sections.$.isVisible"] = validated.isVisible;
    }

    if (validated.content !== undefined) {
        setFields["sections.$.content"] = await validateSectionMedia(
            key,
            normalizedSectionKey,
            validated.content
        );
    }

    if (validated.cmsConfig !== undefined) {
        const verifiedIds = await assertSelectedCmsIdsExist(
            validated.cmsConfig.module,
            validated.cmsConfig.selectedIds
        );
        setFields["sections.$.cmsConfig"] = {
            module: validated.cmsConfig.module,
            selectionMode: validated.cmsConfig.selectionMode,
            limit: validated.cmsConfig.limit,
            selectedIds: verifiedIds,
        };
    }

    const updatedPage = await Page.findOneAndUpdate(
        { pageKey: key, "sections.sectionKey": normalizedSectionKey },
        { $set: setFields },
        { returnDocument: "after", runValidators: true }
    ).lean();

    const updatedSection = updatedPage.sections.find(
        (s) => s.sectionKey === normalizedSectionKey
    );
    const [resolvedSection] = await resolvePageSectionsMedia([updatedSection], {
        publicOnly: false,
    });

    return resolvedSection;
}

export async function updatePageSectionVisibility(pageKey, sectionKey, isVisible) {
    return updatePageSection(pageKey, sectionKey, { isVisible });
}
