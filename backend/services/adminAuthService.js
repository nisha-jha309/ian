import crypto from "crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

import Admin from "../models/Admin.js";
import AdminSession from "../models/AdminSession.js";
import { getSecurityConfig } from "../config/security.js";
import AppError from "../utils/AppError.js";
import {
    encryptSecret,
    decryptSecret,
    hashToken,
    safeEqual,
} from "../utils/encryption.js";
import {
    signAccessToken,
    signRefreshToken,
    signPending2FAToken,
    verifyRefreshToken,
    verifyPending2FAToken,
    generateCsrfToken,
    generateRecoveryCodes,
    normalizeRecoveryCode,
} from "../utils/generateToken.js";

// Precomputed dummy bcrypt hash for constant-time rejection when admin is not found.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
    crypto.randomBytes(32).toString("hex"),
    12
);

function getClientMeta(req) {
    const forwarded = req.headers["x-forwarded-for"];
    const ipAddress =
        typeof forwarded === "string"
            ? forwarded.split(",")[0].trim().slice(0, 100)
            : (req.ip || req.socket?.remoteAddress || "").slice(0, 100) || null;

    const userAgent = String(req.headers["user-agent"] || "").slice(0, 512) || null;

    return { ipAddress, userAgent };
}

function buildTotp(secretBase32, email) {
    const { totp } = getSecurityConfig();
    return new OTPAuth.TOTP({
        issuer: totp.issuer,
        label: email,
        algorithm: "SHA1",
        digits: totp.digits,
        period: totp.period,
        secret: OTPAuth.Secret.fromBase32(secretBase32),
    });
}

function verifyTotpTokenWithStep(secretBase32, email, token) {
    const { totp: totpConfig } = getSecurityConfig();
    const totp = buildTotp(secretBase32, email);
    const now = Date.now();
    const delta = totp.validate({
        token: String(token).trim(),
        timestamp: now,
        window: totpConfig.window,
    });

    if (delta === null) {
        return { valid: false, matchedStep: null };
    }

    const currentStep = Math.floor(now / 1000 / totpConfig.period);
    return { valid: true, matchedStep: currentStep + delta };
}

async function recordFailedAttempt(admin) {
    const { lockout } = getSecurityConfig();
    const nextAttempts = (admin.failedLoginAttempts || 0) + 1;
    const updates = {
        failedLoginAttempts: nextAttempts,
    };

    if (nextAttempts >= lockout.maxFailedAttempts) {
        updates.lockUntil = new Date(Date.now() + lockout.durationMs);
    }

    await Admin.updateOne({ _id: admin._id }, { $set: updates });
}

async function createSessionForAdmin(admin, req) {
    const { jwt } = getSecurityConfig();
    const sessionId = crypto.randomUUID();
    const accessToken = signAccessToken({
        adminId: admin._id,
        sessionId,
        role: admin.role,
    });
    const refreshToken = signRefreshToken({
        adminId: admin._id,
        sessionId,
    });
    const csrfToken = generateCsrfToken();

    const { ipAddress, userAgent } = getClientMeta(req);
    const expiresAt = new Date(Date.now() + jwt.refreshTtlSeconds * 1000);

    await AdminSession.create({
        sessionId,
        adminId: admin._id,
        refreshTokenHash: hashToken(refreshToken),
        previousRefreshTokenHash: null,
        csrfTokenHash: hashToken(csrfToken),
        ipAddress,
        userAgent,
        lastActivityAt: new Date(),
        expiresAt,
    });

    return { accessToken, refreshToken, csrfToken, sessionId };
}

async function consumeRecoveryCode(admin, rawCode) {
    const normalized = normalizeRecoveryCode(rawCode);
    if (!normalized) {
        return { valid: false, remainingCount: 0 };
    }

    const candidateHash = hashToken(normalized);
    const entries = Array.isArray(admin.recoveryCodeHashes)
        ? admin.recoveryCodeHashes
        : [];

    let matchedIndex = -1;
    for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry.usedAt && safeEqual(entry.hash, candidateHash)) {
            matchedIndex = i;
            break;
        }
    }

    if (matchedIndex === -1) {
        return { valid: false, remainingCount: 0 };
    }

    // Atomically mark this exact recovery code as used.
    const result = await Admin.updateOne(
        {
            _id: admin._id,
            [`recoveryCodeHashes.${matchedIndex}.hash`]: candidateHash,
            [`recoveryCodeHashes.${matchedIndex}.usedAt`]: null,
        },
        {
            $set: {
                [`recoveryCodeHashes.${matchedIndex}.usedAt`]: new Date(),
            },
        }
    );

    if (result.modifiedCount !== 1) {
        return { valid: false, remainingCount: 0 };
    }

    const remainingCount = entries.filter(
        (entry, idx) => idx !== matchedIndex && !entry.usedAt
    ).length;

    return { valid: true, remainingCount };
}

async function verifySecondFactorOrRecovery(admin, { code, recoveryCode }) {
    if (!admin.totpEnabled || !admin.totpSecretEncrypted) {
        throw new AppError(
            "Two-factor authentication is not enabled for this account.",
            400,
            "TWO_FACTOR_NOT_ENABLED"
        );
    }

    if (code) {
        const secretBase32 = decryptSecret(admin.totpSecretEncrypted);
        const { valid, matchedStep } = verifyTotpTokenWithStep(
            secretBase32,
            admin.email,
            code
        );

        if (!valid) {
            await recordFailedAttempt(admin);
            throw new AppError("Invalid authentication code.", 401, "INVALID_TOTP");
        }

        // Strict replay protection: reject any TOTP step already used or older.
        if (admin.lastTotpStep !== null && matchedStep <= admin.lastTotpStep) {
            throw new AppError(
                "This authentication code has already been used. Wait for a new code.",
                401,
                "TOTP_REPLAY"
            );
        }

        const replayUpdate = await Admin.updateOne(
            {
                _id: admin._id,
                $or: [
                    { lastTotpStep: null },
                    { lastTotpStep: { $lt: matchedStep } },
                ],
            },
            {
                $set: {
                    lastTotpStep: matchedStep,
                    lastTotpVerifiedAt: new Date(),
                },
            }
        );

        if (replayUpdate.modifiedCount !== 1) {
            throw new AppError(
                "This authentication code has already been used. Wait for a new code.",
                401,
                "TOTP_REPLAY"
            );
        }

        return { usedRecoveryCode: false, remainingRecoveryCodes: undefined };
    }

    if (recoveryCode) {
        const result = await consumeRecoveryCode(admin, recoveryCode);
        if (!result.valid) {
            await recordFailedAttempt(admin);
            throw new AppError("Invalid recovery code.", 401, "INVALID_RECOVERY_CODE");
        }
        return {
            usedRecoveryCode: true,
            remainingRecoveryCodes: result.remainingCount,
        };
    }

    throw new AppError(
        "A verification code or recovery code is required.",
        400,
        "CODE_REQUIRED"
    );
}

export async function loginAdmin({ email, password }, req) {
    const normalizedEmail = String(email || "").trim().toLowerCase();

    const admin = await Admin.findOne({ email: normalizedEmail }).select(
        "+passwordHash"
    );

    if (!admin) {
        // Perform dummy comparison to reduce timing differences.
        await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
        throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    // Check temporary lockout before revealing anything about credentials.
    if (admin.isLocked()) {
        throw new AppError(
            "Too many failed login attempts. Account is temporarily locked.",
            423,
            "ACCOUNT_LOCKED"
        );
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);

    if (!passwordMatches) {
        await recordFailedAttempt(admin);
        throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    if (!admin.isActive) {
        throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    // Reset lockout counters after successful password check.
    await Admin.updateOne(
        { _id: admin._id },
        {
            $set: {
                failedLoginAttempts: 0,
                lockUntil: null,
            },
        }
    );

    // If 2FA is enabled, enforce it strictly before creating any session.
    if (admin.totpEnabled) {
        const pending2FAToken = signPending2FAToken({ adminId: admin._id });
        return {
            requiresTwoFactor: true,
            pending2FAToken,
        };
    }

    await Admin.updateOne(
        { _id: admin._id },
        { $set: { lastLoginAt: new Date() } }
    );

    const sessionData = await createSessionForAdmin(admin, req);
    return {
        requiresTwoFactor: false,
        admin: admin.toSafeObject(),
        ...sessionData,
    };
}

export async function verifyTwoFactorLogin(
    { pendingToken, code, recoveryCode },
    req
) {
    if (!pendingToken) {
        throw new AppError(
            "Two-factor verification session missing or expired. Please log in again.",
            401,
            "MISSING_2FA_SESSION"
        );
    }

    let payload;
    try {
        payload = verifyPending2FAToken(pendingToken);
    } catch {
        throw new AppError(
            "Two-factor verification session expired. Please log in again.",
            401,
            "INVALID_2FA_SESSION"
        );
    }

    if (!mongoose.Types.ObjectId.isValid(payload.sub)) {
        throw new AppError("Invalid authentication session.", 401, "INVALID_2FA_SESSION");
    }

    const admin = await Admin.findById(payload.sub).select(
        "+totpSecretEncrypted +lastTotpStep +recoveryCodeHashes"
    );

    if (!admin || !admin.isActive) {
        throw new AppError("Authentication failed.", 401, "UNAUTHORIZED");
    }

    if (admin.isLocked()) {
        throw new AppError(
            "Too many failed attempts. Account is temporarily locked.",
            423,
            "ACCOUNT_LOCKED"
        );
    }

    const verification = await verifySecondFactorOrRecovery(admin, {
        code,
        recoveryCode,
    });

    await Admin.updateOne(
        { _id: admin._id },
        {
            $set: {
                failedLoginAttempts: 0,
                lockUntil: null,
                lastLoginAt: new Date(),
            },
        }
    );

    const sessionData = await createSessionForAdmin(admin, req);
    return {
        admin: admin.toSafeObject(),
        ...verification,
        ...sessionData,
    };
}

export async function refreshAdminSession(rawRefreshToken) {
    if (!rawRefreshToken) {
        throw new AppError("Refresh token missing.", 401, "REFRESH_TOKEN_MISSING");
    }

    let payload;
    try {
        payload = verifyRefreshToken(rawRefreshToken);
    } catch {
        throw new AppError("Invalid or expired refresh token.", 401, "INVALID_REFRESH_TOKEN");
    }

    const session = await AdminSession.findOne({ sessionId: payload.sid }).select(
        "+refreshTokenHash +previousRefreshTokenHash +csrfTokenHash"
    );

    if (!session || !session.isValid()) {
        throw new AppError("Session expired or revoked.", 401, "SESSION_INVALID");
    }

    if (String(session.adminId) !== payload.sub) {
        session.revokedAt = new Date();
        session.revokedReason = "subject_mismatch";
        await session.save();
        throw new AppError("Session invalidated.", 401, "SESSION_INVALID");
    }

    const presentedHash = hashToken(rawRefreshToken);

    // Detect refresh token reuse and immediately revoke the affected session.
    if (!safeEqual(presentedHash, session.refreshTokenHash)) {
        const isReused =
            session.previousRefreshTokenHash &&
            safeEqual(presentedHash, session.previousRefreshTokenHash);

        session.revokedAt = new Date();
        session.revokedReason = isReused
            ? "refresh_token_reuse_detected"
            : "refresh_token_mismatch";
        await session.save();

        throw new AppError(
            "Session invalidated due to suspicious token activity. Please log in again.",
            401,
            "TOKEN_REUSE_DETECTED"
        );
    }

    const admin = await Admin.findById(session.adminId);
    if (!admin || !admin.isActive) {
        session.revokedAt = new Date();
        session.revokedReason = "admin_inactive_or_missing";
        await session.save();
        throw new AppError("Unauthorized.", 401, "UNAUTHORIZED");
    }

    // Rotate refresh token and issue a fresh short-lived access token.
    const { jwt } = getSecurityConfig();
    const newAccessToken = signAccessToken({
        adminId: admin._id,
        sessionId: session.sessionId,
        role: admin.role,
    });
    const newRefreshToken = signRefreshToken({
        adminId: admin._id,
        sessionId: session.sessionId,
    });

    session.previousRefreshTokenHash = session.refreshTokenHash;
    session.refreshTokenHash = hashToken(newRefreshToken);
    session.lastActivityAt = new Date();
    session.expiresAt = new Date(Date.now() + jwt.refreshTtlSeconds * 1000);
    await session.save();

    return {
        admin: admin.toSafeObject(),
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
    };
}

export async function revokeAdminSession(sessionId, reason = "logout") {
    if (!sessionId) {
        return;
    }

    await AdminSession.updateOne(
        { sessionId, revokedAt: null },
        {
            $set: {
                revokedAt: new Date(),
                revokedReason: reason,
            },
        }
    );
}

export async function initiateTwoFactorSetup(adminId) {
    const admin = await Admin.findById(adminId);
    if (!admin || !admin.isActive) {
        throw new AppError("Unauthorized.", 401, "UNAUTHORIZED");
    }

    if (admin.totpEnabled) {
        throw new AppError(
            "Two-factor authentication is already enabled.",
            409,
            "TWO_FACTOR_ALREADY_ENABLED"
        );
    }

    const { totp: totpConfig } = getSecurityConfig();
    const secret = new OTPAuth.Secret({ size: 20 });
    const secretBase32 = secret.base32;
    const totp = buildTotp(secretBase32, admin.email);
    const otpauthUrl = totp.toString();

    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 240,
    });

    await Admin.updateOne(
        { _id: admin._id },
        {
            $set: {
                pendingTotpSecretEncrypted: encryptSecret(secretBase32),
            },
        }
    );

    return {
        qrCodeDataUrl,
        manualEntryKey: secretBase32,
        issuer: totpConfig.issuer,
        accountName: admin.email,
    };
}

export async function verifyAndEnableTwoFactor(adminId, code) {
    const admin = await Admin.findById(adminId).select(
        "+pendingTotpSecretEncrypted"
    );

    if (!admin || !admin.isActive) {
        throw new AppError("Unauthorized.", 401, "UNAUTHORIZED");
    }

    if (admin.totpEnabled) {
        throw new AppError(
            "Two-factor authentication is already enabled.",
            409,
            "TWO_FACTOR_ALREADY_ENABLED"
        );
    }

    if (!admin.pendingTotpSecretEncrypted) {
        throw new AppError(
            "Two-factor setup has not been initiated. Please start setup first.",
            400,
            "SETUP_NOT_INITIATED"
        );
    }

    const secretBase32 = decryptSecret(admin.pendingTotpSecretEncrypted);
    const { valid, matchedStep } = verifyTotpTokenWithStep(
        secretBase32,
        admin.email,
        code
    );

    if (!valid) {
        throw new AppError(
            "Invalid verification code. Please check your authenticator app.",
            400,
            "INVALID_TOTP"
        );
    }

    const { recoveryCodes: recoveryConfig } = getSecurityConfig();
    const recoveryCodes = generateRecoveryCodes(recoveryConfig.count);
    const recoveryCodeHashes = recoveryCodes.map((raw) => ({
        hash: hashToken(normalizeRecoveryCode(raw)),
        usedAt: null,
    }));

    await Admin.updateOne(
        { _id: admin._id },
        {
            $set: {
                totpEnabled: true,
                totpSecretEncrypted: admin.pendingTotpSecretEncrypted,
                pendingTotpSecretEncrypted: null,
                lastTotpStep: matchedStep,
                lastTotpVerifiedAt: new Date(),
                recoveryCodeHashes,
            },
        }
    );

    return {
        totpEnabled: true,
        recoveryCodes,
    };
}

export async function disableTwoFactor(
    adminId,
    currentSessionId,
    { password, code, recoveryCode }
) {
    const admin = await Admin.findById(adminId).select(
        "+passwordHash +totpSecretEncrypted +lastTotpStep +recoveryCodeHashes"
    );

    if (!admin || !admin.isActive) {
        throw new AppError("Unauthorized.", 401, "UNAUTHORIZED");
    }

    if (admin.isLocked()) {
        throw new AppError(
            "Too many failed attempts. Account is temporarily locked.",
            423,
            "ACCOUNT_LOCKED"
        );
    }

    const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordMatches) {
        await recordFailedAttempt(admin);
        throw new AppError("Invalid password.", 401, "INVALID_CREDENTIALS");
    }

    await verifySecondFactorOrRecovery(admin, { code, recoveryCode });

    await Admin.updateOne(
        { _id: admin._id },
        {
            $set: {
                totpEnabled: false,
                totpSecretEncrypted: null,
                pendingTotpSecretEncrypted: null,
                lastTotpStep: null,
                recoveryCodeHashes: [],
                failedLoginAttempts: 0,
                lockUntil: null,
            },
        }
    );

    // Revoke all other sessions when security posture changes.
    await AdminSession.updateMany(
        {
            adminId: admin._id,
            sessionId: { $ne: currentSessionId },
            revokedAt: null,
        },
        {
            $set: {
                revokedAt: new Date(),
                revokedReason: "2fa_disabled",
            },
        }
    );

    return { totpEnabled: false };
}
