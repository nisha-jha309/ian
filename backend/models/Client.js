import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 120,
        },
        logo: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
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
        collection: "clients",
    }
);

clientSchema.index({ name: 1 });

const Client = mongoose.model("Client", clientSchema);

export default Client;
