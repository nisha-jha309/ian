import mongoose from "mongoose";

export const PAGE_KEYS = [
    "home",
    "what-we-do",
    "careers",
    "about",
    "contact",
];

export const SECTION_TYPES = ["page-managed", "reusable-cms-managed"];

export const CMS_MODULES = ["clients", "works", "insights", "jobs"];

export const CMS_SELECTION_MODES_BY_MODULE = {
    clients: ["all", "manual"],
    works: ["latest", "key-projects", "manual"],
    insights: ["latest", "manual"],
    jobs: ["active", "manual"],
};

export const ALL_CMS_SELECTION_MODES = [
    ...new Set(Object.values(CMS_SELECTION_MODES_BY_MODULE).flat()),
];

const cmsConfigSchema = new mongoose.Schema(
    {
        module: {
            type: String,
            required: true,
            enum: CMS_MODULES,
        },
        selectionMode: {
            type: String,
            required: true,
            enum: ALL_CMS_SELECTION_MODES,
        },
        limit: {
            type: Number,
            required: true,
            min: 1,
            max: 50,
            validate: {
                validator: Number.isInteger,
                message: "Limit must be a positive integer.",
            },
        },
        selectedIds: {
            type: [mongoose.Schema.Types.ObjectId],
            default: [],
        },
    },
    { _id: false }
);

cmsConfigSchema.pre("validate", function validateSelectionModeForModule() {
    const allowedModes = CMS_SELECTION_MODES_BY_MODULE[this.module] || [];
    if (!allowedModes.includes(this.selectionMode)) {
        this.invalidate(
            "selectionMode",
            `Selection mode "${this.selectionMode}" is not valid for module "${this.module}". Allowed: ${allowedModes.join(", ")}.`
        );
    }
});

const pageSectionSchema = new mongoose.Schema(
    {
        sectionKey: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 80,
        },
        label: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        type: {
            type: String,
            required: true,
            enum: SECTION_TYPES,
        },
        order: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Section order must be a positive integer.",
            },
        },
        isVisible: {
            type: Boolean,
            required: true,
            default: true,
        },
        content: {
            type: mongoose.Schema.Types.Mixed,
            required: true,
            default: () => ({}),
        },
        cmsConfig: {
            type: cmsConfigSchema,
            default: undefined,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const pageSchema = new mongoose.Schema(
    {
        pageKey: {
            type: String,
            required: true,
            unique: true,
            enum: PAGE_KEYS,
            lowercase: true,
            trim: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        route: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        sections: {
            type: [pageSectionSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: "pages",
    }
);

const Page = mongoose.model("Page", pageSchema);

export default Page;
