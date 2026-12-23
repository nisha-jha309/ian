import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import AdminSession from "../models/AdminSession.js";
import { getSecurityConfig } from "../config/security.js";
import { verifyAccessToken } from "../utils/generateToken.js";
import AppError from "../utils/AppError.js";

export async function adminAuthMiddleware(req, _res, next) {
    try {
        const { cookies } = getSecurityConfig();
        const token = req.cookies?.[cookies.accessToken];

        if (!token) {
            return next(new AppError("Authentication required.", 401, "UNAUTHORIZED"));
        }

        let payload;
        try {
            payload = verifyAccessToken(token);
        } catch {
            return next(
                new AppError("Invalid or expired authentication token.", 401, "TOKEN_INVALID")
            );
        }

        if (!mongoose.Types.ObjectId.isValid(payload.sub)) {
            return next(new AppError("Invalid authentication token.", 401, "TOKEN_INVALID"));
        }

        const session = await AdminSession.findOne({ sessionId: payload.sid }).select(
            "+csrfTokenHash"
        );

        if (!session || !session.isValid()) {
            return next(
                new AppError("Session expired or revoked.", 401, "SESSION_INVALID")
            );
        }

        if (String(session.adminId) !== payload.sub) {
            return next(new AppError("Session mismatch.", 401, "SESSION_INVALID"));
        }

        const admin = await Admin.findById(payload.sub);
        if (!admin || !admin.isActive) {
            return next(
                new AppError("Administrator account is unavailable.", 401, "UNAUTHORIZED")
            );
        }

        // Attach only safe administrator & session metadata.
        req.admin = admin.toSafeObject();
        req.adminSession = {
            sessionId: session.sessionId,
            csrfTokenHash: session.csrfTokenHash,
            expiresAt: session.expiresAt,
        };

        return next();
    } catch (error) {
        return next(error);
    }
}

export default adminAuthMiddleware;
