import crypto from "crypto";
import { getSecurityConfig } from "../config/security.js";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // Recommended 96-bit IV for GCM
const AUTH_TAG_LENGTH = 16;

export function encryptSecret(plaintext) {
    if (typeof plaintext !== "string" || plaintext.length === 0) {
        throw new Error("Cannot encrypt an empty value.");
    }

    const { encryptionKey } = getSecurityConfig();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, encryptionKey, iv, {
        authTagLength: AUTH_TAG_LENGTH,
    });

    const ciphertext = Buffer.concat([
        cipher.update(plaintext, "utf8"),
        cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();

    return `${iv.toString("base64")}:${authTag.toString("base64")}:${ciphertext.toString("base64")}`;
}

export function decryptSecret(payload) {
    if (typeof payload !== "string" || !payload.includes(":")) {
        throw new Error("Invalid encrypted payload format.");
    }

    const parts = payload.split(":");
    if (parts.length !== 3) {
        throw new Error("Invalid encrypted payload structure.");
    }

    const [ivB64, tagB64, dataB64] = parts;
    const iv = Buffer.from(ivB64, "base64");
    const authTag = Buffer.from(tagB64, "base64");
    const ciphertext = Buffer.from(dataB64, "base64");

    if (iv.length !== IV_LENGTH || authTag.length !== AUTH_TAG_LENGTH) {
        throw new Error("Invalid encrypted payload parameters.");
    }

    const { encryptionKey } = getSecurityConfig();
    const decipher = crypto.createDecipheriv(ALGORITHM, encryptionKey, iv, {
        authTagLength: AUTH_TAG_LENGTH,
    });
    decipher.setAuthTag(authTag);

    const plaintext = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
    ]);

    return plaintext.toString("utf8");
}

export function hashToken(token) {
    if (typeof token !== "string" || token.length === 0) {
        throw new Error("Cannot hash an empty token.");
    }

    const { tokenHashKey } = getSecurityConfig();
    return crypto.createHmac("sha256", tokenHashKey).update(token).digest("hex");
}

export function safeEqual(a, b) {
    if (typeof a !== "string" || typeof b !== "string") {
        return false;
    }

    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");

    if (bufA.length !== bufB.length) {
        return false;
    }

    return crypto.timingSafeEqual(bufA, bufB);
}
