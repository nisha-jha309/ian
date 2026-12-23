import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function AdminProtectedRoute() {
    const { isAuthenticated, loading } = useAdminAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-300">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
                    <p className="text-sm tracking-wide">Verifying session…</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate to="/admin/login" replace state={{ from: location }} />
        );
    }

    return <Outlet />;
}
