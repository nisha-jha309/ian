import { getSecurityConfig } from "../config/security.js";
import { hashToken, safeEqual } from "../utils/encryption.js";
import AppError from "../utils/AppError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function extractOriginFromHeader(headerValue) {
    if (!headerValue || typeof headerValue !== "string") {
        return null;
    }
    try {
        const parsed = new URL(headerValue);
        return `${parsed.protocol}//${parsed.host}`;
    } catch {
        return null;
    }
}

/**
 * Strict Origin / Referer validation for state-changing requests.
 * Rejects requests coming from unexpected origins.
 */
export function verifyOrigin(req, _res, next) {
    if (SAFE_METHODS.has(req.method)) {
        return next();
    }

    const { allowedOrigins, isProduction } = getSecurityConfig();
    const originHeader = req.headers.origin;
    const refererHeader = req.headers.referer;

    const requestOrigin =
        extractOriginFromHeader(originHeader) ||
        extractOriginFromHeader(refererHeader);

    if (!requestOrigin) {
        // In production, state-changing browser requests must include Origin or Referer.
        if (isProduction) {
            return next(
                new AppError("Missing Origin header.", 403, "CSRF_ORIGIN_MISSING")
            );
        }
        return next();
    }

    if (!allowedOrigins.includes(requestOrigin)) {
        return next(
            new AppError("Cross-origin request denied.", 403, "CSRF_ORIGIN_INVALID")
        );
    }

    return next();
}

/**
 * Double-submit + session-bound CSRF token validation for authenticated
 * state-changing requests.
 */
export function verifyCsrfToken(req, _res, next) {
    if (SAFE_METHODS.has(req.method)) {
        return next();
    }

    const { cookies } = getSecurityConfig();
    const headerToken = req.headers["x-csrf-token"];
    const cookieToken = req.cookies?.[cookies.csrfToken];

    if (typeof headerToken !== "string" || !headerToken.trim()) {
        return next(
            new AppError("CSRF token missing.", 403, "CSRF_TOKEN_MISSING")
        );
    }

    const presentedToken = headerToken.trim();

    // If cookie is visible to same-origin client, require exact match with header.
    if (cookieToken && !safeEqual(presentedToken, String(cookieToken))) {
        return next(
            new AppError("CSRF token mismatch.", 403, "CSRF_TOKEN_INVALID")
        );
    }

    // Require cryptographic match with the session-bound CSRF token hash in MongoDB.
    const expectedHash = req.adminSession?.csrfTokenHash;
    if (!expectedHash) {
        return next(
            new AppError("CSRF validation unavailable.", 403, "CSRF_TOKEN_INVALID")
        );
    }

    if (!safeEqual(hashToken(presentedToken), expectedHash)) {
        return next(
            new AppError("Invalid CSRF token.", 403, "CSRF_TOKEN_INVALID")
        );
    }

    return next();
}
