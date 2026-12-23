import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import {
    adminAuthApi,
    registerSessionExpiredHandler,
    setCsrfToken,
} from "../api/adminApi";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionExpired, setSessionExpired] = useState(false);

    const clearAuthState = useCallback((expired = false) => {
        setCsrfToken(null);
        setAdmin(null);
        setSessionExpired(expired);
    }, []);

    const verifySession = useCallback(async () => {
        try {
            const { data } = await adminAuthApi.getMe();
            if (data?.success && data?.admin) {
                setAdmin(data.admin);
                setSessionExpired(false);
                if (data.csrfToken) {
                    setCsrfToken(data.csrfToken);
                }
            } else {
                clearAuthState(false);
            }
        } catch {
            clearAuthState(false);
        } finally {
            setLoading(false);
        }
    }, [clearAuthState]);

    useEffect(() => {
        registerSessionExpiredHandler(() => {
            clearAuthState(true);
        });
        verifySession();
    }, [clearAuthState, verifySession]);

    const login = useCallback(async ({ email, password }) => {
        const { data } = await adminAuthApi.login({ email, password });

        if (data?.requiresTwoFactor) {
            return { requiresTwoFactor: true };
        }

        if (data?.csrfToken) {
            setCsrfToken(data.csrfToken);
        }
        setAdmin(data.admin);
        setSessionExpired(false);
        return { requiresTwoFactor: false, admin: data.admin };
    }, []);

    const verifyTwoFactor = useCallback(async (payload) => {
        const { data } = await adminAuthApi.verifyTwoFactor(payload);
        if (data?.csrfToken) {
            setCsrfToken(data.csrfToken);
        }
        setAdmin(data.admin);
        setSessionExpired(false);
        return data;
    }, []);

    const logout = useCallback(async () => {
        try {
            await adminAuthApi.logout();
        } finally {
            clearAuthState(false);
        }
    }, [clearAuthState]);

    const refreshAdmin = useCallback(async () => {
        const { data } = await adminAuthApi.getMe();
        if (data?.admin) {
            setAdmin(data.admin);
        }
        return data?.admin || null;
    }, []);

    return (
        <AdminAuthContext.Provider
            value={{
                admin,
                loading,
                sessionExpired,
                isAuthenticated: Boolean(admin),
                login,
                verifyTwoFactor,
                logout,
                refreshAdmin,
            }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
}

export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (!context) {
        throw new Error("useAdminAuth must be used within AdminAuthProvider.");
    }
    return context;
}
