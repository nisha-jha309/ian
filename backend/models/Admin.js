import mongoose from "mongoose";

const recoveryCodeSchema = new mongoose.Schema(
    {
        hash: {
            type: String,
            required: true,
        },
        usedAt: {
            type: Date,
            default: null,
        },
    },
    { _id: false }
);

const sensitiveFields = [
    "passwordHash",
    "totpSecretEncrypted",
    "pendingTotpSecretEncrypted",
    "lastTotpStep",
    "recoveryCodeHashes",
];

function stripSensitiveFields(_doc, ret) {
    for (const field of sensitiveFields) {
        delete ret[field];
    }
    return ret;
}

const adminSchema = new mongoose.Schema(
    {
        // Only one administrator is allowed in the database.
        adminSlot: {
            type: String,
            default: "PRIMARY_ADMIN",
            immutable: true,
            unique: true,
            required: true,
            enum: ["PRIMARY_ADMIN"],
        },

        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
        },

        // Store only the bcrypt hash, never the original password.
        passwordHash: {
            type: String,
            required: true,
            select: false,
        },

        // The administrator's role cannot be changed.
        role: {
            type: String,
            enum: ["admin"],
            default: "admin",
            immutable: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        // TOTP authentication settings.
        totpEnabled: {
            type: Boolean,
            default: false,
        },

        // AES-256-GCM encrypted active TOTP secret.
        totpSecretEncrypted: {
            type: String,
            select: false,
            default: null,
        },

        // AES-256-GCM encrypted pending TOTP secret (before setup verification).
        pendingTotpSecretEncrypted: {
            type: String,
            select: false,
            default: null,
        },

        // Last accepted TOTP time step (floor(epoch / period)) for replay protection.
        lastTotpStep: {
            type: Number,
            select: false,
            default: null,
        },

        // HMAC-SHA256 hashes of single-use recovery codes.
        recoveryCodeHashes: {
            type: [recoveryCodeSchema],
            select: false,
            default: [],
        },

        // Brute-force protection.
        failedLoginAttempts: {
            type: Number,
            default: 0,
            min: 0,
        },

        lockUntil: {
            type: Date,
            default: null,
        },

        lastLoginAt: {
            type: Date,
            default: null,
        },

        lastTotpVerifiedAt: {
            type: Date,
            default: null,
        },

        passwordChangedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: { transform: stripSensitiveFields },
        toObject: { transform: stripSensitiveFields },
    }
);

adminSchema.methods.isLocked = function isLocked() {
    return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

adminSchema.methods.toSafeObject = function toSafeObject() {
    return {
        id: this._id.toString(),
        name: this.name,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        totpEnabled: this.totpEnabled,
        lastLoginAt: this.lastLoginAt,
        lastTotpVerifiedAt: this.lastTotpVerifiedAt,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt,
    };
};

// Defense-in-depth: prevent inserting a second admin document even if unique index is missing.
adminSchema.pre("save", async function enforceSingleAdmin() {
    if (!this.isNew) {
        return;
    }

    const existing = await this.constructor.countDocuments({});
    if (existing > 0) {
        const err = new Error(
            "Single-admin constraint violation: an administrator account already exists."
        );
        err.statusCode = 409;
        throw err;
    }
});

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
