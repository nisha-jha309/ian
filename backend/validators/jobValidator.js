import { z } from "zod";
import {
    JOB_DEPARTMENTS,
    JOB_EMPLOYMENT_TYPES,
    JOB_APPLICATION_STATUSES,
} from "../models/Job.js";

const optionalSlugField = z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug may only contain lowercase letters, numbers, and hyphens."
    )
    .optional();

function hasVisibleText(html) {
    const plain = String(html || "")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/gi, " ")
        .trim();
    return plain.length > 0;
}

const requiredRichText = (label) =>
    z
        .string()
        .trim()
        .max(20000, `${label} is too long.`)
        .refine(hasVisibleText, `${label} is required.`);

const optionalRichText = (label) =>
    z
        .string()
        .trim()
        .max(20000, `${label} is too long.`)
        .optional()
        .default("");

export const createJobSchema = z
    .object({
        // 1. Basic Information
        title: z.string().trim().min(2, "Job title is required.").max(180),
        slug: optionalSlugField,
        shortDescription: z
            .string()
            .trim()
            .min(1, "Short description is required.")
            .max(600),
        location: z.string().trim().max(160).optional().default(""),
        department: z.enum(JOB_DEPARTMENTS),
        experience: z.string().trim().max(120).optional().default(""),
        employmentType: z.enum(JOB_EMPLOYMENT_TYPES).optional().default("full-time"),

        // 2. Job Description (rich-text content)
        aboutRole: requiredRichText("About the Role"),
        responsibilities: requiredRichText("Key Responsibilities"),
        skills: optionalRichText("Key Skills & Competencies"),
        qualifications: optionalRichText("Qualifications"),
        whatWeOffer: optionalRichText("What We Offer"),

        // 3. Job Management
        displayOrder: z.coerce
            .number()
            .int("Display order must be a whole number.")
            .min(0, "Display order cannot be negative.")
            .max(1000000)
            .optional()
            .default(0),
        isActive: z.boolean().optional().default(true),
        applicationStatus: z
            .enum(JOB_APPLICATION_STATUSES)
            .optional()
            .default("open"),
    })
    .strict();

export const updateJobSchema = createJobSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update.",
    });
