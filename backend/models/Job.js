import mongoose from "mongoose";

export const JOB_DEPARTMENTS = [
    "360 Media",
    "Advertising Services",
    "Advisory & Consulting",
    "Design & Content",
    "Marketing Transformation",
    "Performance Marketing",
    "Platform Creation & MarTech",
    "Search Growth Systems",
];

export const JOB_EMPLOYMENT_TYPES = [
    "full-time",
    "part-time",
    "contract",
    "internship",
    "remote",
];

export const JOB_APPLICATION_STATUSES = ["open", "closed"];

const jobSchema = new mongoose.Schema(
    {
        // 1. Basic Information
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 180,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 180,
        },
        shortDescription: {
            type: String,
            required: true,
            trim: true,
            maxlength: 600,
        },
        location: {
            type: String,
            trim: true,
            default: "",
            maxlength: 160,
        },
        department: {
            type: String,
            required: true,
            enum: JOB_DEPARTMENTS,
            index: true,
        },
        experience: {
            type: String,
            trim: true,
            default: "",
            maxlength: 120,
        },
        employmentType: {
            type: String,
            enum: JOB_EMPLOYMENT_TYPES,
            default: "full-time",
            index: true,
        },

        // 2. Job Description (rich-text content)
        aboutRole: {
            type: String,
            required: true,
            trim: true,
            maxlength: 20000,
        },
        responsibilities: {
            type: String,
            required: true,
            trim: true,
            maxlength: 20000,
        },
        skills: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20000,
        },
        qualifications: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20000,
        },
        whatWeOffer: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20000,
        },

        // 3. Job Management
        displayOrder: {
            type: Number,
            default: 0,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Display order must be a non-negative integer.",
            },
        },
        isActive: {
            type: Boolean,
            required: true,
            default: true,
            index: true,
        },
        applicationStatus: {
            type: String,
            required: true,
            enum: JOB_APPLICATION_STATUSES,
            default: "open",
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: "jobs",
    }
);

jobSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
jobSchema.index({ title: 1 });

const Job = mongoose.model("Job", jobSchema);

export default Job;
