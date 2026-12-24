import mongoose from "mongoose";
import { ALLOWED_MEDIA_FOLDERS } from "../config/mediaConfig.js";

const mediaVariantSchema = new mongoose.Schema(
    {
        storageKey: { type: String, required: true, trim: true },
        url: { type: String, required: true, trim: true },
        width: { type: Number, required: true, min: 1 },
        height: { type: Number, required: true, min: 1 },
        size: { type: Number, required: true, min: 0 },
        format: { type: String, required: true, trim: true },
        mimeType: { type: String, required: true, trim: true },
    },
    { _id: false }
);

const mediaSchema = new mongoose.Schema(
    {
        originalName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        filename: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            maxlength: 120,
        },
        storageKey: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            maxlength: 300,
        },
        url: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        mimeType: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        format: {
            type: String,
            required: true,
            enum: ["jpeg", "png", "webp", "mp4", "webm"],
        },
        resourceType: {
            type: String,
            required: true,
            enum: ["image", "video"],
            index: true,
        },
        size: {
            type: Number,
            required: true,
            min: 0,
        },
        width: {
            type: Number,
            default: null,
            min: 1,
        },
        height: {
            type: Number,
            default: null,
            min: 1,
        },
        hasAlpha: {
            type: Boolean,
            default: false,
        },
        altText: {
            type: String,
            trim: true,
            default: "",
            maxlength: 300,
        },
        folder: {
            type: String,
            required: true,
            enum: ALLOWED_MEDIA_FOLDERS,
            default: "general",
            index: true,
        },
        provider: {
            type: String,
            enum: ["local", "vercel-blob"],
            default: "local",
            index: true,
        },
        variants: {
            thumbnail: { type: mediaVariantSchema, default: undefined },
            card: { type: mediaVariantSchema, default: undefined },
            large: { type: mediaVariantSchema, default: undefined },
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: "media",
    }
);

mediaSchema.index({ folder: 1, resourceType: 1, createdAt: -1 });
mediaSchema.index({ originalName: 1 });
mediaSchema.index({ createdAt: -1 });

const Media = mongoose.model("Media", mediaSchema);

export default Media;
