import { z } from "zod";
import { CMS_SELECTION_MODES_BY_MODULE } from "../models/Page.js";
import { isSafeUrlOrPath } from "../utils/cmsHelpers.js";
import {
    isMediaIdString,
    isValidMediaRefOrLegacyUrl,
} from "../utils/mediaReferences.js";
import AppError from "../utils/AppError.js";

const safeMediaRef = z
    .string()
    .trim()
    .max(500)
    .refine(
        isValidMediaRefOrLegacyUrl,
        "Must be a selected media item or a valid http(s) URL / relative path."
    );

const optionalSafeMediaRef = safeMediaRef.optional().default("");

const safeLinkField = z
    .string()
    .trim()
    .max(500)
    .refine(
        isSafeUrlOrPath,
        "Link must be a safe http(s) URL or relative /path."
    );

const safeHttpsUrlField = z
    .string()
    .trim()
    .max(1000)
    .refine((value) => {
        if (!value) return false;
        try {
            const parsed = new URL(value);
            return parsed.protocol === "https:";
        } catch {
            return false;
        }
    }, "Must be a valid https:// URL.");

const objectIdString = z
    .string()
    .trim()
    .refine(isMediaIdString, "Each selected ID must be a valid MongoDB ObjectId.");

const SERVICE_ICONS = [
    "Lightbulb",
    "Megaphone",
    "MonitorSmartphone",
    "Clapperboard",
    "Store",
    "Signpost",
];

const REASON_ICONS = ["Brain", "Handshake", "Sparkles", "Lightbulb", "Sun"];

// Per-module strict cmsConfig schemas so every module only allows its valid selection modes
export const CMS_CONFIG_SCHEMAS_BY_MODULE = {
    clients: z
        .object({
            module: z.literal("clients"),
            selectionMode: z.enum(CMS_SELECTION_MODES_BY_MODULE.clients),
            limit: z.coerce.number().int().min(1).max(50),
            selectedIds: z.array(objectIdString).max(50).optional().default([]),
        })
        .strict(),
    works: z
        .object({
            module: z.literal("works"),
            selectionMode: z.enum(CMS_SELECTION_MODES_BY_MODULE.works),
            limit: z.coerce.number().int().min(1).max(50),
            selectedIds: z.array(objectIdString).max(50).optional().default([]),
        })
        .strict(),
    insights: z
        .object({
            module: z.literal("insights"),
            selectionMode: z.enum(CMS_SELECTION_MODES_BY_MODULE.insights),
            limit: z.coerce.number().int().min(1).max(50),
            selectedIds: z.array(objectIdString).max(50).optional().default([]),
        })
        .strict(),
    jobs: z
        .object({
            module: z.literal("jobs"),
            selectionMode: z.enum(CMS_SELECTION_MODES_BY_MODULE.jobs),
            limit: z.coerce.number().int().min(1).max(50),
            selectedIds: z.array(objectIdString).max(50).optional().default([]),
        })
        .strict(),
};

// Strict content schemas for every section on the 5 pages
export const SECTION_CONTENT_SCHEMAS = {
    // 1. Homepage (/)
    "home:hero-banner": z
        .object({
            slides: z
                .array(
                    z
                        .object({
                            type: z.enum(["image", "video"]).default("image"),
                            media: safeMediaRef.min(1, "Slide media is required."),
                            poster: optionalSafeMediaRef,
                            alt: z.string().trim().max(200).optional().default(""),
                            highlight: z.string().trim().max(60).optional().default(""),
                            subtitle: z.string().trim().max(160).optional().default(""),
                        })
                        .strict()
                )
                .min(1, "At least one banner slide is required.")
                .max(10),
        })
        .strict(),

    "home:intro": z
        .object({
            word1: z.string().trim().min(1).max(60),
            word2: z.string().trim().min(1).max(60),
            word3: z.string().trim().min(1).max(80),
            word4: z.string().trim().min(1).max(60),
            inlineMedia: z
                .array(safeMediaRef.min(1, "Inline media is required."))
                .length(3, "Exactly 3 inline media items are required."),
            description: z.string().trim().min(1).max(800),
            ctaLabel: z.string().trim().min(1).max(80),
            ctaLink: safeLinkField.min(1),
        })
        .strict(),

    "home:clients": z
        .object({
            heading: z.string().trim().min(1).max(120),
            subheading: z.string().trim().max(240).optional().default(""),
        })
        .strict(),

    "home:works": z
        .object({
            heading: z.string().trim().min(1).max(120),
            ctaLabel: z.string().trim().min(1).max(80),
            ctaLink: safeLinkField.min(1),
        })
        .strict(),

    "home:what-we-do": z
        .object({
            eyebrow: z.string().trim().min(1).max(80),
            heading: z.string().trim().min(1).max(240),
            description: z.string().trim().min(1).max(600),
            ctaLabel: z.string().trim().min(1).max(80),
            ctaLink: safeLinkField.min(1),
            services: z
                .array(
                    z
                        .object({
                            icon: z.enum(SERVICE_ICONS),
                            title: z.string().trim().min(1).max(100),
                            description: z.string().trim().min(1).max(400),
                        })
                        .strict()
                )
                .min(1)
                .max(12),
            productsHeading: z.string().trim().min(1).max(200),
            productsDescription: z.string().trim().min(1).max(600),
            products: z
                .array(
                    z
                        .object({
                            logo: safeMediaRef.min(1, "Product logo is required."),
                            logoAlt: z.string().trim().max(160).optional().default(""),
                            headingLine1: z.string().trim().min(1).max(100),
                            headingLine2: z.string().trim().max(100).optional().default(""),
                            description: z.string().trim().min(1).max(600),
                            buttonText: z.string().trim().min(1).max(80),
                            link: safeLinkField.min(1),
                            image: safeMediaRef.min(1, "Product image is required."),
                        })
                        .strict()
                )
                .min(1)
                .max(6),
        })
        .strict(),

    "home:about": z
        .object({
            eyebrow: z.string().trim().min(1).max(80),
            heading: z.string().trim().min(1).max(200),
            italicQuote: z.string().trim().max(200).optional().default(""),
            paragraphs: z.array(z.string().trim().min(1).max(1200)).min(1).max(10),
            highlights: z
                .array(
                    z
                        .object({
                            title: z.string().trim().min(1).max(80),
                            subtitle: z.string().trim().max(80).optional().default(""),
                        })
                        .strict()
                )
                .min(1)
                .max(8),
            ctaLabel: z.string().trim().min(1).max(80),
            ctaLink: safeLinkField.min(1),
        })
        .strict(),

    "home:insights": z
        .object({
            heading: z.string().trim().min(1).max(80),
            ctaLabel: z.string().trim().min(1).max(80),
            ctaLink: safeLinkField.min(1),
        })
        .strict(),

    // 2. What We Do (/what-we-do)
    "what-we-do:hero": z
        .object({
            backgroundImage: safeMediaRef.min(1, "Background image is required."),
            backgroundAlt: z.string().trim().max(200).optional().default(""),
            heading: z.string().trim().min(1).max(240),
            subtitle: z.string().trim().max(500).optional().default(""),
        })
        .strict(),

    "what-we-do:capabilities": z
        .object({
            leftIntro: z.string().trim().min(1).max(800),
            headline: z.string().trim().min(1).max(400),
            capabilities: z
                .array(
                    z
                        .object({
                            number: z.string().trim().min(1).max(10),
                            title: z.string().trim().min(1).max(120),
                            description: z.string().trim().min(1).max(600),
                            items: z.array(z.string().trim().min(1).max(120)).min(1).max(20),
                        })
                        .strict()
                )
                .min(1)
                .max(12),
        })
        .strict(),

    "what-we-do:key-projects": z
        .object({
            heading: z.string().trim().min(1).max(120),
        })
        .strict(),

    // 3. Career (/careers)
    "careers:hero": z
        .object({
            backgroundImage: safeMediaRef.min(1, "Background image is required."),
            backgroundAlt: z.string().trim().max(200).optional().default(""),
            heading: z.string().trim().min(1).max(240),
        })
        .strict(),

    "careers:join-team": z
        .object({
            heading: z.string().trim().min(1).max(200),
            highlightedWord: z.string().trim().max(60).optional().default(""),
            image: safeMediaRef.min(1, "Section image is required."),
            imageAlt: z.string().trim().max(200).optional().default(""),
            subheading: z.string().trim().min(1).max(120),
            description: z.string().trim().min(1).max(1200),
        })
        .strict(),

    "careers:why-work": z
        .object({
            heading: z.string().trim().min(1).max(160),
            reasons: z
                .array(
                    z
                        .object({
                            icon: z.enum(REASON_ICONS),
                            title: z.string().trim().min(1).max(120),
                            description: z.string().trim().max(800).optional().default(""),
                            bullets: z.array(z.string().trim().min(1).max(240)).max(10).optional().default([]),
                        })
                        .strict()
                )
                .min(1)
                .max(10),
        })
        .strict(),

    "careers:our-people": z
        .object({
            heading: z.string().trim().min(1).max(120),
            description: z.string().trim().min(1).max(800),
            galleryImages: z
                .array(
                    z
                        .object({
                            image: safeMediaRef.min(1, "Gallery image is required."),
                            alt: z.string().trim().max(200).optional().default(""),
                        })
                        .strict()
                )
                .length(3, "Exactly 3 gallery images are required."),
        })
        .strict(),

    "careers:open-positions": z
        .object({
            heading: z.string().trim().min(1).max(120),
            emptyMessage: z.string().trim().max(240).optional().default(""),
        })
        .strict(),

    // 4. About (/about)
    "about:story-values": z
        .object({
            heading: z.string().trim().min(1).max(160),
            introStatement: z.string().trim().min(1).max(500),
            storyHeading: z.string().trim().min(1).max(120),
            storyParagraphs: z.array(z.string().trim().min(1).max(1200)).min(1).max(10),
            values: z
                .array(
                    z
                        .object({
                            title: z.string().trim().min(1).max(80),
                            description: z.string().trim().min(1).max(500),
                        })
                        .strict()
                )
                .min(1)
                .max(8),
        })
        .strict(),

    "about:leadership": z
        .object({
            heading: z.string().trim().min(1).max(120),
            leaders: z
                .array(
                    z
                        .object({
                            name: z.string().trim().min(1).max(120),
                            role: z.string().trim().min(1).max(160),
                            image: safeMediaRef.min(1, "Leader photo is required."),
                            featured: z.boolean().optional().default(false),
                        })
                        .strict()
                )
                .min(1)
                .max(12),
        })
        .strict(),

    "about:awards": z
        .object({
            heading: z.string().trim().min(1).max(160),
            subheading: z.string().trim().max(200).optional().default(""),
            bannerImage: safeMediaRef.min(1, "Awards banner image is required."),
            bannerAlt: z.string().trim().max(200).optional().default(""),
        })
        .strict(),

    "about:book": z
        .object({
            eyebrow: z.string().trim().min(1).max(80),
            title: z.string().trim().min(1).max(200),
            authorLine: z.string().trim().max(160).optional().default(""),
            bookImage: safeMediaRef.min(1, "Book image is required."),
            audienceTitle: z.string().trim().max(160).optional().default(""),
            audienceSubtitle: z.string().trim().max(400).optional().default(""),
            leadText: z.string().trim().max(400).optional().default(""),
            description: z.string().trim().max(800).optional().default(""),
            highlights: z.array(z.string().trim().min(1).max(400)).max(8).optional().default([]),
            authorName: z.string().trim().max(120).optional().default(""),
            authorRole: z.string().trim().max(160).optional().default(""),
            authorAvatar: optionalSafeMediaRef,
            ctaLabel: z.string().trim().min(1).max(80),
            ctaLink: safeLinkField.min(1),
        })
        .strict(),

    // 5. Contact Us (/contact)
    "contact:hero": z
        .object({
            backgroundImage: safeMediaRef.min(1, "Background image is required."),
            backgroundAlt: z.string().trim().max(200).optional().default(""),
            heading: z.string().trim().min(1).max(200),
            italicWord: z.string().trim().max(60).optional().default(""),
        })
        .strict(),

    "contact:contact-form": z
        .object({
            detailsHeading: z.string().trim().min(1).max(120),
            addressLines: z.array(z.string().trim().min(1).max(160)).min(1).max(6),
            phoneLabel: z.string().trim().max(40).optional().default("Mob:"),
            phoneValue: z.string().trim().min(1).max(40),
            emailLabel: z.string().trim().max(40).optional().default("Email:"),
            emailValue: z.string().trim().email("Must be a valid email address.").max(160),
            formHeading: z.string().trim().min(1).max(120),
            formHeadingItalic: z.string().trim().max(60).optional().default(""),
            inquiryOptions: z.array(z.string().trim().min(1).max(120)).min(1).max(20),
            submitLabel: z.string().trim().min(1).max(80),
        })
        .strict(),

    "contact:map": z
        .object({
            iframeTitle: z.string().trim().min(1).max(160),
            embedUrl: safeHttpsUrlField,
        })
        .strict(),
};

export const updateVisibilitySchema = z
    .object({
        isVisible: z.boolean({
            required_error: "isVisible boolean is required.",
            invalid_type_error: "isVisible must be a boolean.",
        }),
    })
    .strict();

function formatZodIssues(error) {
    return error.issues.map((issue) => {
        const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
        return `${path}${issue.message}`;
    });
}

export function validateSectionUpdatePayload(pageKey, section, body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new AppError("Request body must be a JSON object.", 400, "VALIDATION_ERROR");
    }

    const allowedKeys =
        section.type === "reusable-cms-managed"
            ? new Set(["content", "cmsConfig", "isVisible"])
            : new Set(["content", "isVisible"]);

    const extraKeys = Object.keys(body).filter((k) => !allowedKeys.has(k));
    if (extraKeys.length > 0) {
        throw new AppError(
            `Unexpected field(s) in section update: ${extraKeys.join(", ")}.`,
            400,
            "VALIDATION_ERROR"
        );
    }

    if (Object.keys(body).length === 0) {
        throw new AppError(
            "Provide at least one field to update (content, cmsConfig, or isVisible).",
            400,
            "VALIDATION_ERROR"
        );
    }

    const result = {};

    if (body.isVisible !== undefined) {
        const visParsed = updateVisibilitySchema.safeParse({ isVisible: body.isVisible });
        if (!visParsed.success) {
            throw new AppError(
                formatZodIssues(visParsed.error).join(" "),
                400,
                "VALIDATION_ERROR"
            );
        }
        result.isVisible = visParsed.data.isVisible;
    }

    if (body.content !== undefined) {
        const schemaKey = `${pageKey}:${section.sectionKey}`;
        const schema = SECTION_CONTENT_SCHEMAS[schemaKey];
        if (!schema) {
            throw new AppError(
                `No validation schema configured for section "${schemaKey}".`,
                400,
                "UNKNOWN_SECTION"
            );
        }
        const contentParsed = schema.safeParse(body.content);
        if (!contentParsed.success) {
            throw new AppError(
                formatZodIssues(contentParsed.error).join(" "),
                400,
                "VALIDATION_ERROR"
            );
        }
        result.content = contentParsed.data;
    }

    if (body.cmsConfig !== undefined) {
        if (section.type !== "reusable-cms-managed") {
            throw new AppError(
                "cmsConfig can only be updated on reusable-cms-managed sections.",
                400,
                "VALIDATION_ERROR"
            );
        }
        const expectedModule = section.cmsConfig?.module;
        const cmsSchema = CMS_CONFIG_SCHEMAS_BY_MODULE[expectedModule];
        if (!cmsSchema) {
            throw new AppError(
                `Unsupported CMS module "${expectedModule}".`,
                400,
                "VALIDATION_ERROR"
            );
        }
        const cmsParsed = cmsSchema.safeParse({
            ...body.cmsConfig,
            module: expectedModule,
        });
        if (!cmsParsed.success) {
            throw new AppError(
                formatZodIssues(cmsParsed.error).join(" "),
                400,
                "VALIDATION_ERROR"
            );
        }
        result.cmsConfig = cmsParsed.data;
    }

    return result;
}
