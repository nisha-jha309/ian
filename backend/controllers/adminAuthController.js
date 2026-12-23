import { getSecurityConfig } from "../config/security.js";
import {
    loginAdmin,
    verifyTwoFactorLogin,
    refreshAdminSession,
    revokeAdminSession,
    initiateTwoFactorSetup,
    verifyAndEnableTwoFactor,
    disableTwoFactor,
} from "../services/adminAuthService.js";
import {
    setAuthCookies,
    setAccessTokenCookie,
    setRefreshTokenCookie,
    setPending2FACookie,
    clearPending2FACookie,
    clearAuthCookies,
} from "../utils/cookies.js";
import { verifyRefreshToken } from "../utils/generateToken.js";

export async function login(req, res) {
    const result = await loginAdmin(req.validatedBody, req);

    if (result.requiresTwoFactor) {
        clearAuthCookies(res);
        setPending2FACookie(res, result.pending2FAToken);

        return res.status(200).json({
            success: true,
            requiresTwoFactor: true,
            message: "Two-factor authentication code required.",
        });
    }

    clearPending2FACookie(res);
    setAuthCookies(res, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        csrfToken: result.csrfToken,
    });

    return res.status(200).json({
        success: true,
        requiresTwoFactor: false,
        csrfToken: result.csrfToken,
        admin: result.admin,
    });
}

export async function verifyTwoFactor(req, res) {
    const { cookies } = getSecurityConfig();
    const pendingToken = req.cookies?.[cookies.pending2FA];

    const result = await verifyTwoFactorLogin(
        {
            pendingToken,
            code: req.validatedBody.code,
            recoveryCode: req.validatedBody.recoveryCode,
        },
        req
    );

    clearPending2FACookie(res);
    setAuthCookies(res, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        csrfToken: result.csrfToken,
    });

    return res.status(200).json({
        success: true,
        csrfToken: result.csrfToken,
        admin: result.admin,
        usedRecoveryCode: result.usedRecoveryCode,
        ...(result.remainingRecoveryCodes !== undefined
            ? { remainingRecoveryCodes: result.remainingRecoveryCodes }
            : {}),
    });
}

export async function getMe(req, res) {
    const { cookies } = getSecurityConfig();
    const csrfCookie = req.cookies?.[cookies.csrfToken] || null;

    return res.status(200).json({
        success: true,
        admin: req.admin,
        ...(csrfCookie ? { csrfToken: csrfCookie } : {}),
    });
}

export async function logout(req, res) {
    const { cookies } = getSecurityConfig();
    let sessionId = req.adminSession?.sessionId || null;

    if (!sessionId) {
        const rawRefresh = req.cookies?.[cookies.refreshToken];
        if (rawRefresh) {
            try {
                const payload = verifyRefreshToken(rawRefresh);
                sessionId = payload.sid;
            } catch {
                // Ignore invalid cookie during logout; still clear cookies.
            }
        }
    }

    await revokeAdminSession(sessionId, "logout");
    clearAuthCookies(res);

    return res.status(200).json({
        success: true,
        message: "Logged out successfully.",
    });
}

export async function refresh(req, res) {
    const { cookies } = getSecurityConfig();
    const rawRefreshToken = req.cookies?.[cookies.refreshToken];

    try {
        const result = await refreshAdminSession(rawRefreshToken);

        setAccessTokenCookie(res, result.accessToken);
        setRefreshTokenCookie(res, result.refreshToken);

        return res.status(200).json({
            success: true,
            admin: result.admin,
        });
    } catch (error) {
        clearAuthCookies(res);
        throw error;
    }
}

export async function setupTwoFactor(req, res) {
    const setupData = await initiateTwoFactorSetup(req.admin.id);

    return res.status(200).json({
        success: true,
        ...setupData,
    });
}

export async function verifyTwoFactorSetup(req, res) {
    const result = await verifyAndEnableTwoFactor(
        req.admin.id,
        req.validatedBody.code
    );

    return res.status(200).json({
        success: true,
        ...result,
        message:
            "Two-factor authentication enabled. Save these recovery codes in a secure location.",
    });
}

export async function disableTwoFactorController(req, res) {
    const result = await disableTwoFactor(
        req.admin.id,
        req.adminSession.sessionId,
        req.validatedBody
    );

    return res.status(200).json({
        success: true,
        ...result,
        message: "Two-factor authentication has been disabled.",
    });
}
