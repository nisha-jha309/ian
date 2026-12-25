import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    LayoutDashboard,
    LayoutTemplate,
    LogOut,
    Building2,
    Briefcase,
    FileText,
    Users,
    Calendar,
    Images,
} from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function AdminLayout() {
    const { admin, logout } = useAdminAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/admin/login", { replace: true });
    };

    const navLinkClass = ({ isActive }) =>
        `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition ${
            isActive
                ? "bg-white/10 text-white"
                : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
        }`;

    return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100">
            <header className="border-b border-neutral-800 bg-neutral-900/70 backdrop-blur">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
                        <span className="text-sm font-semibold tracking-wider text-white uppercase">
                            CMS Admin
                        </span>
                        <nav className="flex flex-wrap items-center gap-1.5">
                            <NavLink to="/admin" end className={navLinkClass}>
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </NavLink>
                            <NavLink
                                to="/admin/pages"
                                className={navLinkClass}
                            >
                                <LayoutTemplate className="h-4 w-4" />
                                Pages
                            </NavLink>
                            <NavLink
                                to="/admin/clients"
                                className={navLinkClass}
                            >
                                <Building2 className="h-4 w-4" />
                                Clients
                            </NavLink>
                            <NavLink to="/admin/works" className={navLinkClass}>
                                <Briefcase className="h-4 w-4" />
                                Works
                            </NavLink>
                            <NavLink
                                to="/admin/insights"
                                className={navLinkClass}
                            >
                                <FileText className="h-4 w-4" />
                                Insights
                            </NavLink>
                            <NavLink to="/admin/jobs" className={navLinkClass}>
                                <Users className="h-4 w-4" />
                                Jobs
                            </NavLink>
                            <NavLink
                                to="/admin/events"
                                className={navLinkClass}
                            >
                                <Calendar className="h-4 w-4" />
                                Events
                            </NavLink>
                            <NavLink
                                to="/admin/media"
                                className={navLinkClass}
                            >
                                <Images className="h-4 w-4" />
                                Media Library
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

                    <div className="flex items-center justify-between gap-4 lg:justify-end">
                        <div className="text-left sm:text-right">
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

            <main className="mx-auto max-w-7xl px-6 py-8">
                <Outlet />
            </main>
        </div>
    );
}
