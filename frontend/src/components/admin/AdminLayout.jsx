import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ShieldCheck, LayoutDashboard, LogOut } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function AdminLayout() {
    const { admin, logout } = useAdminAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/admin/login", { replace: true });
    };

    const navLinkClass = ({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive
                ? "bg-white/10 text-white"
                : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
        }`;

    return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100">
            <header className="border-b border-neutral-800 bg-neutral-900/70 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-6">
                        <span className="text-sm font-semibold tracking-wider text-white uppercase">
                            CMS Admin
                        </span>
                        <nav className="flex items-center gap-2">
                            <NavLink to="/admin" end className={navLinkClass}>
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </NavLink>
                            <NavLink
                                to="/admin/settings/security"
                                className={navLinkClass}
                            >
                                <ShieldCheck className="h-4 w-4" />
                                Security
                            </NavLink>
                        </nav>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium text-white">
                                {admin?.name}
                            </p>
                            <p className="text-xs text-neutral-400">
                                {admin?.email}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-800 px-3.5 py-2 text-sm font-medium text-neutral-100 transition hover:bg-neutral-700"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">
                <Outlet />
            </main>
        </div>
    );
}
