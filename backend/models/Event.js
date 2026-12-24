import mongoose from "mongoose";

export const SUMMARY_CONTENT_TYPES = ["description", "resultStats"];

const resultStatSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        number: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60,
        },
    },
    { _id: false }
);

const summaryPointSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 120,
        },
        contentType: {
            type: String,
            required: true,
            enum: SUMMARY_CONTENT_TYPES,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 2000,
        },
        resultStats: {
            type: [resultStatSchema],
            default: undefined,
            validate: {
                validator(arr) {
                    if (arr === undefined) return true;
                    return Array.isArray(arr) && arr.length <= 3;
                },
                message: "A Summary Point can have a maximum of 3 result stats.",
            },
        },
    },
    { _id: false }
);

summaryPointSchema.pre("validate", function enforceExclusiveContentType() {
    if (this.contentType === "description") {
        if (!this.description || !this.description.trim()) {
            this.invalidate("description", "Description is required when content type is Description.");
        }
        if (Array.isArray(this.resultStats) && this.resultStats.length > 0) {
            this.invalidate("resultStats", "Result Stats cannot be set when content type is Description.");
        }
        this.resultStats = undefined;
    } else if (this.contentType === "resultStats") {
        if (!Array.isArray(this.resultStats) || this.resultStats.length === 0) {
            this.invalidate("resultStats", "At least one Result Stat is required when content type is Result Stats.");
        } else if (this.resultStats.length > 3) {
            this.invalidate("resultStats", "A maximum of 3 Result Stats is allowed per Summary Point.");
        }
        if (this.description && this.description.trim().length > 0) {
            this.invalidate("description", "Description cannot be set when content type is Result Stats.");
        }
        this.description = undefined;
    }
});

const eventSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 200,
        },
        banners: {
            type: [String],
            default: [],
        },
        summaryPoints: {
            type: [summaryPointSchema],
            default: [],
        },
        displayOrder: {
            type: Number,
            required: true,
            unique: true,
            min: 1,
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
    },
    {
        timestamps: true,
        versionKey: false,
        collection: "events",
    }
);

eventSchema.index({ name: 1 });
eventSchema.index({ createdAt: -1 });

const Event = mongoose.model("Event", eventSchema);

export default Event;
