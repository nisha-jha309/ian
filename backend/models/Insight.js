import mongoose from "mongoose";

const seoSchema = new mongoose.Schema(
    {
        metaTitle: { type: String, trim: true, default: "", maxlength: 160 },
        metaDescription: { type: String, trim: true, default: "", maxlength: 320 },
    },
    { _id: false }
);

export const INSIGHT_STATUSES = ["draft", "published", "archived"];

const insightSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 240,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 240,
        },
        content: {
            type: [String],
            required: true,
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length > 0,
                message: "At least one content paragraph is required.",
            },
        },
        coverImage: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        author: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
            index: true,
        },
        tags: {
            type: [String],
            default: [],
        },
        readTime: {
            type: String,
            trim: true,
            default: "",
            maxlength: 40,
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
        status: {
            type: String,
            enum: INSIGHT_STATUSES,
            default: "draft",
            index: true,
        },
        publishedAt: {
            type: Date,
            default: null,
        },
        seo: {
            type: seoSchema,
            default: () => ({}),
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: "insights",
    }
);

insightSchema.index({ status: 1, isActive: 1, displayOrder: 1, publishedAt: -1, createdAt: -1 });
insightSchema.index({ title: 1 });

const Insight = mongoose.model("Insight", insightSchema);

export default Insight;
