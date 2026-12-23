import mongoose from "mongoose";

const adminSessionSchema = new mongoose.Schema(
    {
        sessionId: {
            type: String,
            required: true,
            unique: true,
        },

        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
            index: true,
        },

        // HMAC-SHA256 hash of the current active refresh token.
        refreshTokenHash: {
            type: String,
            required: true,
            select: false,
        },

        // HMAC-SHA256 hash of the previously rotated refresh token for reuse detection.
        previousRefreshTokenHash: {
            type: String,
            default: null,
            select: false,
        },

        // HMAC-SHA256 hash of the session-bound CSRF token.
        csrfTokenHash: {
            type: String,
            required: true,
            select: false,
        },

        ipAddress: {
            type: String,
            default: null,
            maxlength: 100,
        },

        userAgent: {
            type: String,
            default: null,
            maxlength: 512,
        },

        lastActivityAt: {
            type: Date,
            default: Date.now,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null,
        },

        revokedReason: {
            type: String,
            default: null,
            maxlength: 120,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: {
            transform(_doc, ret) {
                delete ret.refreshTokenHash;
                delete ret.previousRefreshTokenHash;
                delete ret.csrfTokenHash;
                return ret;
            },
        },
    }
);

// Automatic cleanup of expired sessions via MongoDB TTL index.
adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
adminSessionSchema.index({ adminId: 1, revokedAt: 1 });

adminSessionSchema.methods.isValid = function isValid() {
    return !this.revokedAt && this.expiresAt.getTime() > Date.now();
};

const AdminSession = mongoose.model("AdminSession", adminSessionSchema);

export default AdminSession;
