import { Link } from "react-router-dom";
import {
    ShieldCheck,
    ShieldAlert,
    Clock,
    User,
    LayoutTemplate,
    Building2,
    Briefcase,
    FileText,
    Users,
    Calendar,
} from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

export default function AdminDashboard() {
    const { admin } = useAdminAuth();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">
                    Welcome back, {admin?.name}
                </h1>
                <p className="mt-1 text-sm text-neutral-400">
                    Manage your private CMS workspace and security configuration.
                </p>
            </div>

            {!admin?.totpEnabled && (
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                        <div>
                            <h2 className="text-sm font-semibold text-amber-100">
                                Two-factor authentication is not enabled
                            </h2>
                            <p className="mt-0.5 text-sm text-amber-200/80">
                                Protect your administrator account with Google Authenticator or Microsoft Authenticator.
                            </p>
                        </div>
                    </div>
                    <Link
                        to="/admin/settings/security"
                        className="shrink-0 rounded-lg bg-amber-400 px-4 py-2 text-center text-sm font-semibold text-neutral-950 transition hover:bg-amber-300"
                    >
                        Enable 2FA
                    </Link>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-400 uppercase">
                        <User className="h-4 w-4" />
                        Account Status
                    </div>
                    <p className="mt-2 text-lg font-semibold text-emerald-400">
                        {admin?.isActive ? "Active" : "Disabled"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                        Single-administrator slot
                    </p>
                </div>

                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-400 uppercase">
                        <ShieldCheck className="h-4 w-4" />
                        Two-Factor Auth
                    </div>
                    <p
                        className={`mt-2 text-lg font-semibold ${
                            admin?.totpEnabled
                                ? "text-emerald-400"
                                : "text-amber-300"
                        }`}
                    >
                        {admin?.totpEnabled ? "Enabled" : "Disabled"}
                    </p>
                    <Link
                        to="/admin/settings/security"
                        className="mt-1 inline-block text-xs text-neutral-300 underline hover:text-white"
                    >
                        Manage security settings
                    </Link>
                </div>

                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-neutral-400 uppercase">
                        <Clock className="h-4 w-4" />
                        Last Login
                    </div>
                    <p className="mt-2 text-sm font-medium text-white">
                        {admin?.lastLoginAt
                            ? new Date(admin.lastLoginAt).toLocaleString()
                            : "Current session"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                        HTTP-only cookie session
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-white">
                    Content Management
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        { to: "/admin/pages", label: "Pages", desc: "Manage all 5 site pages", icon: LayoutTemplate },
                        { to: "/admin/clients", label: "Clients", desc: "Logos & brands", icon: Building2 },
                        { to: "/admin/works", label: "Works", desc: "Portfolio & case studies", icon: Briefcase },
                        { to: "/admin/insights", label: "Insights", desc: "Articles & SEO", icon: FileText },
                        { to: "/admin/jobs", label: "Jobs", desc: "Open positions", icon: Users },
                        { to: "/admin/events", label: "Events", desc: "Expos & activations", icon: Calendar },
                    ].map(({ to, label, desc, icon: Icon }) => (
                        <Link
                            key={to}
                            to={to}
                            className="rounded-xl border border-neutral-800 bg-neutral-900 p-4 transition hover:border-neutral-600 hover:bg-neutral-800/80"
                        >
                            <Icon className="h-5 w-5 text-neutral-300" />
                            <p className="mt-3 text-sm font-semibold text-white">
                                {label}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-400">
                                {desc}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
