import mongoose from "mongoose";

const highlightSchema = new mongoose.Schema(
    {
        icon: { type: String, required: true, trim: true, maxlength: 120 },
        title: { type: String, required: true, trim: true, maxlength: 120 },
        description: { type: String, required: true, trim: true, maxlength: 600 },
    },
    { _id: false }
);

const summaryPointSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 120 },
        description: { type: String, required: true, trim: true, maxlength: 1000 },
    },
    { _id: false }
);

export const WORK_CATEGORIES = [
    "Films",
    "Campaigns",
    "Brand & Creative",
    "Digital",
    "Other",
];

const workSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 180,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 180,
        },
        category: {
            type: String,
            required: true,
            enum: WORK_CATEGORIES,
            index: true,
        },
        industry: {
            type: String,
            trim: true,
            default: "",
            maxlength: 120,
        },
        isKeyProject: {
            type: Boolean,
            default: false,
            index: true,
        },
        displayOrder: {
            type: Number,
            required: true,
            min: 1,
            default: 1,
            index: true,
            validate: {
                validator: Number.isInteger,
                message: "Display order must be a positive integer.",
            },
        },
        isActive: {
            type: Boolean,
            required: true,
            default: true,
            index: true,
        },
        video: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },
        image: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        featuredVisual: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },
        posters: {
            type: [String],
            default: [],
        },
        eventBanners: {
            type: [String],
            default: [],
        },
        result: {
            type: String,
            trim: true,
            default: "",
            maxlength: 3000,
        },
        testimonial: {
            type: String,
            trim: true,
            default: "",
            maxlength: 3000,
        },
        highlights: {
            type: [highlightSchema],
            default: [],
        },
        summaryPoints: {
            type: [summaryPointSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: "works",
    }
);

workSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });
workSchema.index({ createdAt: -1 });
workSchema.index({ title: 1 });

const Work = mongoose.model("Work", workSchema);

export default Work;
