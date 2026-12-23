import crypto from "crypto";
import jwt from "jsonwebtoken";
import { getSecurityConfig } from "../config/security.js";

const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes ambiguous 0,O,1,I

export function signAccessToken({ adminId, sessionId, role = "admin" }) {
    const { jwt: jwtConfig } = getSecurityConfig();

    return jwt.sign(
        {
            sub: String(adminId),
            sid: String(sessionId),
            role,
            typ: "access",
        },
        jwtConfig.accessSecret,
        {
            algorithm: "HS256",
            expiresIn: jwtConfig.accessTtlSeconds,
            issuer: jwtConfig.issuer,
            audience: jwtConfig.audience,
            jwtid: crypto.randomUUID(),
        }
    );
}

export function signRefreshToken({ adminId, sessionId }) {
    const { jwt: jwtConfig } = getSecurityConfig();

    return jwt.sign(
        {
            sub: String(adminId),
            sid: String(sessionId),
            typ: "refresh",
        },
        jwtConfig.refreshSecret,
        {
            algorithm: "HS256",
            expiresIn: jwtConfig.refreshTtlSeconds,
            issuer: jwtConfig.issuer,
            audience: jwtConfig.audience,
            jwtid: crypto.randomUUID(),
        }
    );
}

export function signPending2FAToken({ adminId }) {
    const { jwt: jwtConfig } = getSecurityConfig();

    return jwt.sign(
        {
            sub: String(adminId),
            typ: "pending_2fa",
        },
        jwtConfig.pending2FASecret,
        {
            algorithm: "HS256",
            expiresIn: jwtConfig.pending2FATtlSeconds,
            issuer: jwtConfig.issuer,
            audience: jwtConfig.audience,
            jwtid: crypto.randomUUID(),
        }
    );
}

function verifyTypedToken(token, secret, expectedType) {
    const { jwt: jwtConfig } = getSecurityConfig();

    const payload = jwt.verify(token, secret, {
        algorithms: ["HS256"],
        issuer: jwtConfig.issuer,
        audience: jwtConfig.audience,
    });

    if (!payload || typeof payload !== "object" || payload.typ !== expectedType) {
        throw new Error("Invalid token type.");
    }

    if (!payload.sub || typeof payload.sub !== "string") {
        throw new Error("Invalid token subject.");
    }

    return payload;
}

export function verifyAccessToken(token) {
    const { jwt: jwtConfig } = getSecurityConfig();
    const payload = verifyTypedToken(token, jwtConfig.accessSecret, "access");
    if (!payload.sid || typeof payload.sid !== "string") {
        throw new Error("Missing session identifier.");
    }
    return payload;
}

export function verifyRefreshToken(token) {
    const { jwt: jwtConfig } = getSecurityConfig();
    const payload = verifyTypedToken(token, jwtConfig.refreshSecret, "refresh");
    if (!payload.sid || typeof payload.sid !== "string") {
        throw new Error("Missing session identifier.");
    }
    return payload;
}

export function verifyPending2FAToken(token) {
    const { jwt: jwtConfig } = getSecurityConfig();
    return verifyTypedToken(token, jwtConfig.pending2FASecret, "pending_2fa");
}

export function generateCsrfToken() {
    return crypto.randomBytes(32).toString("hex");
}

export function generateRecoveryCodes(count = 8) {
    const codes = [];
    for (let i = 0; i < count; i++) {
        const chars = [];
        for (let j = 0; j < 12; j++) {
            const index = crypto.randomInt(0, RECOVERY_ALPHABET.length);
            chars.push(RECOVERY_ALPHABET[index]);
        }
        codes.push(
            `${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`
        );
    }
    return codes;
}

export function normalizeRecoveryCode(code) {
    return String(code || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
}
