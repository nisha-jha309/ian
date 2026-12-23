import { rateLimit } from "express-rate-limit";

function createLimiter({ windowMs, max, message }) {
    return rateLimit({
        windowMs,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (_req, res) => {
            res.status(429).json({
                success: false,
                code: "RATE_LIMIT_EXCEEDED",
                message,
            });
        },
    });
}

// Strict limiter for login attempts (per IP)
export const loginRateLimiter = createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,
    message: "Too many login attempts. Please try again later.",
});

// Strict limiter for 2FA verification & setup/disable actions
export const twoFactorRateLimiter = createLimiter({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 15,
    message: "Too many verification attempts. Please try again later.",
});

// Moderate limiter for token refresh
export const refreshRateLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 40,
    message: "Too many session refresh requests. Please try again later.",
});

// General admin API limiter
export const adminApiRateLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: "Too many requests. Please slow down.",
});
