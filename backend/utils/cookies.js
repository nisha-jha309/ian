import { getSecurityConfig } from "../config/security.js";

function getBaseOptions() {
    const { cookies } = getSecurityConfig();
    return {
        httpOnly: true,
        secure: cookies.secure,
        sameSite: cookies.sameSite,
    };
}

export function setAccessTokenCookie(res, token) {
    const { cookies, jwt } = getSecurityConfig();
    res.cookie(cookies.accessToken, token, {
        ...getBaseOptions(),
        path: "/api/admin",
        maxAge: jwt.accessTtlSeconds * 1000,
    });
}

export function setRefreshTokenCookie(res, token) {
    const { cookies, jwt } = getSecurityConfig();
    res.cookie(cookies.refreshToken, token, {
        ...getBaseOptions(),
        path: "/api/admin/auth",
        maxAge: jwt.refreshTtlSeconds * 1000,
    });
}

export function setPending2FACookie(res, token) {
    const { cookies, jwt } = getSecurityConfig();
    res.cookie(cookies.pending2FA, token, {
        ...getBaseOptions(),
        path: "/api/admin/auth/verify-2fa",
        maxAge: jwt.pending2FATtlSeconds * 1000,
    });
}

export function setCsrfCookie(res, csrfToken) {
    const { cookies, jwt } = getSecurityConfig();
    res.cookie(cookies.csrfToken, csrfToken, {
        httpOnly: false,
        secure: cookies.secure,
        sameSite: cookies.sameSite,
        path: "/",
        maxAge: jwt.refreshTtlSeconds * 1000,
    });
    res.setHeader("X-CSRF-Token", csrfToken);
}

export function setAuthCookies(res, { accessToken, refreshToken, csrfToken }) {
    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, refreshToken);
    if (csrfToken) {
        setCsrfCookie(res, csrfToken);
    }
}

export function clearPending2FACookie(res) {
    const { cookies } = getSecurityConfig();
    res.clearCookie(cookies.pending2FA, {
        ...getBaseOptions(),
        path: "/api/admin/auth/verify-2fa",
    });
}

export function clearAuthCookies(res) {
    const { cookies } = getSecurityConfig();
    const base = getBaseOptions();

    res.clearCookie(cookies.accessToken, {
        ...base,
        path: "/api/admin",
    });
    res.clearCookie(cookies.refreshToken, {
        ...base,
        path: "/api/admin/auth",
    });
    res.clearCookie(cookies.pending2FA, {
        ...base,
        path: "/api/admin/auth/verify-2fa",
    });
    res.clearCookie(cookies.csrfToken, {
        httpOnly: false,
        secure: cookies.secure,
        sameSite: cookies.sameSite,
        path: "/",
    });
}
