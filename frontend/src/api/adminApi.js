import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Keep CSRF token strictly in memory (never in localStorage or sessionStorage).
let inMemoryCsrfToken = null;

function readCsrfCookie() {
    if (typeof document === "undefined") {
        return null;
    }
    const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith("ian_admin_csrf="));
    if (!match) {
        return null;
    }
    return decodeURIComponent(match.split("=").slice(1).join("="));
}

export function setCsrfToken(token) {
    inMemoryCsrfToken = token || null;
}

export function getCsrfToken() {
    return inMemoryCsrfToken || readCsrfCookie();
}

export const adminApi = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

const STATE_CHANGING_METHODS = new Set(["post", "put", "patch", "delete"]);

adminApi.interceptors.request.use((config) => {
    const method = (config.method || "get").toLowerCase();
    if (STATE_CHANGING_METHODS.has(method)) {
        const csrfToken = getCsrfToken();
        if (csrfToken) {
            config.headers["X-CSRF-Token"] = csrfToken;
        }
    }
    return config;
});

let refreshPromise = null;
let onSessionExpiredCallback = null;

export function registerSessionExpiredHandler(handler) {
    onSessionExpiredCallback = handler;
}

const NO_REFRESH_PATHS = [
    "/admin/auth/login",
    "/admin/auth/verify-2fa",
    "/admin/auth/refresh",
];

adminApi.interceptors.response.use(
    (response) => {
        const headerToken = response.headers?.["x-csrf-token"];
        if (headerToken) {
            setCsrfToken(headerToken);
        } else if (response.data?.csrfToken) {
            setCsrfToken(response.data.csrfToken);
        }
        return response;
    },
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;
        const url = originalRequest?.url || "";

        const skipRefresh =
            !originalRequest ||
            originalRequest._retry ||
            status !== 401 ||
            NO_REFRESH_PATHS.some((path) => url.includes(path));

        if (skipRefresh) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                refreshPromise = adminApi
                    .post("/admin/auth/refresh")
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            await refreshPromise;
            return adminApi(originalRequest);
        } catch (refreshError) {
            setCsrfToken(null);
            if (typeof onSessionExpiredCallback === "function") {
                onSessionExpiredCallback();
            }
            return Promise.reject(refreshError);
        }
    }
);

export const adminAuthApi = {
    login: (credentials) => adminApi.post("/admin/auth/login", credentials),
    verifyTwoFactor: (payload) =>
        adminApi.post("/admin/auth/verify-2fa", payload),
    getMe: () => adminApi.get("/admin/auth/me"),
    logout: () => adminApi.post("/admin/auth/logout"),
    refresh: () => adminApi.post("/admin/auth/refresh"),
    setupTwoFactor: () => adminApi.post("/admin/auth/2fa/setup"),
    verifyTwoFactorSetup: (code) =>
        adminApi.post("/admin/auth/2fa/verify-setup", { code }),
    disableTwoFactor: (payload) =>
        adminApi.post("/admin/auth/2fa/disable", payload),
};

function createResourceApi(basePath) {
    return {
        list: (params = {}) => adminApi.get(basePath, { params }),
        getById: (id) => adminApi.get(`${basePath}/${id}`),
        create: (payload) => adminApi.post(basePath, payload),
        update: (id, payload) => adminApi.patch(`${basePath}/${id}`, payload),
        remove: (id) => adminApi.delete(`${basePath}/${id}`),
    };
}

export const adminCmsApi = {
    clients: createResourceApi("/admin/clients"),
    works: createResourceApi("/admin/works"),
    insights: createResourceApi("/admin/insights"),
    jobs: createResourceApi("/admin/jobs"),
    events: createResourceApi("/admin/events"),
    pages: {
        list: () => adminApi.get("/admin/pages"),
        getByKey: (pageKey) => adminApi.get(`/admin/pages/${pageKey}`),
        updateSection: (pageKey, sectionKey, payload) =>
            adminApi.patch(
                `/admin/pages/${pageKey}/sections/${sectionKey}`,
                payload
            ),
        updateVisibility: (pageKey, sectionKey, isVisible) =>
            adminApi.patch(
                `/admin/pages/${pageKey}/sections/${sectionKey}/visibility`,
                { isVisible }
            ),
    },
};

/**
 * Resolves a backend-returned relative media URL (e.g. "/api/media/<id>")
 * against the configured API origin so previews work in dev and production.
 */
export function resolveMediaUrl(url) {
    if (!url || typeof url !== "string") return "";
    if (/^https?:\/\//i.test(url)) return url;

    const base = API_BASE_URL.replace(/\/api\/?$/, "");
    if (!base) return url;
    return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

export const adminMediaApi = {
    list: (params = {}) => adminApi.get("/admin/media", { params }),
    getById: (id) => adminApi.get(`/admin/media/${id}`),
    uploadSingle: (formData, onUploadProgress) =>
        adminApi.post("/admin/media/upload", formData, {
            headers: { "Content-Type": "multipart/form-data" },
            timeout: 120000,
            onUploadProgress,
        }),
    uploadMultiple: (formData, onUploadProgress) =>
        adminApi.post("/admin/media/upload-multiple", formData, {
            headers: { "Content-Type": "multipart/form-data" },
            timeout: 180000,
            onUploadProgress,
        }),
    update: (id, payload) => adminApi.patch(`/admin/media/${id}`, payload),
    remove: (id) => adminApi.delete(`/admin/media/${id}`),
};
