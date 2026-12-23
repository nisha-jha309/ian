import crypto from "crypto";

const REQUIRED_ENV_VARS = [
    "MONGO_URI",
    "FRONTEND_URL",
    "JWT_ACCESS_SECRET",
    "JWT_REFRESH_SECRET",
    "JWT_ISSUER",
    "JWT_AUDIENCE",
    "ENCRYPTION_KEY",
];

function parseAllowedOrigins(raw) {
    if (!raw || typeof raw !== "string") {
        throw new Error("FRONTEND_URL must be configured with at least one origin.");
    }

    const origins = raw
        .split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean);

    if (origins.length === 0) {
        throw new Error("FRONTEND_URL must contain at least one valid origin.");
    }

    for (const origin of origins) {
        if (origin === "*") {
            throw new Error("Wildcard '*' is not allowed in FRONTEND_URL when credentials are enabled.");
        }
        try {
            const parsed = new URL(origin);
            if (!["http:", "https:"].includes(parsed.protocol)) {
                throw new Error(`Invalid protocol in FRONTEND_URL: ${origin}`);
            }
        } catch {
            throw new Error(`Invalid URL in FRONTEND_URL: ${origin}`);
        }
    }

    return origins;
}

function parseEncryptionKey(raw) {
    if (!raw || typeof raw !== "string") {
        throw new Error("ENCRYPTION_KEY is required.");
    }

    const trimmed = raw.trim();
    if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
        return Buffer.from(trimmed, "hex");
    }

    const decoded = Buffer.from(trimmed, "base64");
    if (decoded.length === 32) {
        return decoded;
    }

    throw new Error(
        "ENCRYPTION_KEY must be a 32-byte key encoded as 64 hex characters or base64."
    );
}

let cachedConfig = null;

export function validateAndLoadSecurityConfig() {
    const missing = REQUIRED_ENV_VARS.filter(
        (key) => !process.env[key] || !process.env[key].trim()
    );

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variable(s): ${missing.join(", ")}`
        );
    }

    const accessSecret = process.env.JWT_ACCESS_SECRET.trim();
    const refreshSecret = process.env.JWT_REFRESH_SECRET.trim();

    if (accessSecret.length < 32) {
        throw new Error("JWT_ACCESS_SECRET must be at least 32 characters long.");
    }
    if (refreshSecret.length < 32) {
        throw new Error("JWT_REFRESH_SECRET must be at least 32 characters long.");
    }
    if (accessSecret === refreshSecret) {
        throw new Error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct.");
    }

    const pending2FASecret = process.env.JWT_PENDING_2FA_SECRET?.trim()
        ? process.env.JWT_PENDING_2FA_SECRET.trim()
        : crypto
              .createHmac("sha256", accessSecret)
              .update("ian-cms:pending-2fa-jwt-key:v1")
              .digest("hex");

    const encryptionKey = parseEncryptionKey(process.env.ENCRYPTION_KEY);
    const tokenHashKey = crypto
        .createHmac("sha256", encryptionKey)
        .update("ian-cms:token-hash-key:v1")
        .digest();

    const nodeEnv = (process.env.NODE_ENV || "development").trim().toLowerCase();
    const isProduction = nodeEnv === "production";
    const allowedOrigins = parseAllowedOrigins(process.env.FRONTEND_URL);

    const rawSameSite = (
        process.env.COOKIE_SAMESITE || (isProduction ? "strict" : "lax")
    )
        .trim()
        .toLowerCase();

    if (!["strict", "lax", "none"].includes(rawSameSite)) {
        throw new Error("COOKIE_SAMESITE must be one of: strict, lax, none.");
    }

    if (rawSameSite === "none" && !isProduction) {
        throw new Error("COOKIE_SAMESITE=none requires HTTPS (NODE_ENV=production).");
    }

    cachedConfig = {
        nodeEnv,
        isProduction,
        port: Number.parseInt(process.env.PORT || "5000", 10),
        allowedOrigins,
        jwt: {
            accessSecret,
            refreshSecret,
            pending2FASecret,
            issuer: process.env.JWT_ISSUER.trim(),
            audience: process.env.JWT_AUDIENCE.trim(),
            accessTtlSeconds: 15 * 60, // 15 minutes
            refreshTtlSeconds: 7 * 24 * 60 * 60, // 7 days
            pending2FATtlSeconds: 5 * 60, // 5 minutes
        },
        encryptionKey,
        tokenHashKey,
        totp: {
            issuer: (process.env.TOTP_ISSUER || "IAN CMS").trim(),
            digits: 6,
            period: 30,
            window: 1, // +/- 1 step (30s drift tolerance)
        },
        password: {
            bcryptRounds: 12,
            minLength: 12,
        },
        lockout: {
            maxFailedAttempts: 5,
            durationMs: 15 * 60 * 1000, // 15 minutes
        },
        recoveryCodes: {
            count: 8,
        },
        cookies: {
            accessToken: "ian_admin_access",
            refreshToken: "ian_admin_refresh",
            pending2FA: "ian_admin_2fa",
            csrfToken: "ian_admin_csrf",
            sameSite: rawSameSite,
            secure: isProduction,
        },
    };

    return cachedConfig;
}

export function getSecurityConfig() {
    if (!cachedConfig) {
        return validateAndLoadSecurityConfig();
    }
    return cachedConfig;
}
