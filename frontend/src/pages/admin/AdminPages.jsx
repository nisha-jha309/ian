import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    LayoutTemplate,
    ArrowRight,
    AlertCircle,
    Eye,
    EyeOff,
    Clock,
} from "lucide-react";
import { adminCmsApi } from "../../api/adminApi";

export default function AdminPages() {
    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPages = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const { data } = await adminCmsApi.pages.list();
            setPages(Array.isArray(data?.items) ? data.items : []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load pages.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPages();
    }, [loadPages]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">
                    Pages
                </h1>
                <p className="mt-1 text-sm text-neutral-400">
                    Manage page content and section visibility directly. Saved changes go live immediately.
                </p>
            </div>

            {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 py-14 text-center text-sm text-neutral-400">
                    Loading pages…
                </div>
            ) : pages.length === 0 ? (
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 py-14 text-center text-sm text-neutral-400">
                    No pages found. Run the backend seed script to initialize pages.
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {pages.map((page) => (
                        <Link
                            key={page.pageKey}
                            to={`/admin/pages/${page.pageKey}`}
                            className="group flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-neutral-600 hover:bg-neutral-800/80"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-200">
                                        <LayoutTemplate className="h-5 w-5" />
                                    </div>
                                    <span className="rounded-md border border-neutral-700 bg-neutral-950 px-2 py-0.5 font-mono text-xs text-neutral-300">
                                        {page.route}
                                    </span>
                                </div>

                                <h2 className="mt-4 text-lg font-semibold text-white">
                                    {page.title}
                                </h2>

                                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-neutral-400">
                                    <span>{page.sectionCount} sections</span>
                                    <span className="inline-flex items-center gap-1 text-emerald-300">
                                        <Eye className="h-3.5 w-3.5" />
                                        {page.visibleCount} visible
                                    </span>
                                    {page.hiddenCount > 0 && (
                                        <span className="inline-flex items-center gap-1 text-amber-300">
                                            <EyeOff className="h-3.5 w-3.5" />
                                            {page.hiddenCount} hidden
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-neutral-800 pt-3 text-xs">
                                <span className="inline-flex items-center gap-1 text-neutral-500">
                                    <Clock className="h-3.5 w-3.5" />
                                    {page.updatedAt
                                        ? new Date(page.updatedAt).toLocaleDateString()
                                        : "Seeded"}
                                </span>
                                <span className="inline-flex items-center gap-1 font-medium text-neutral-200 transition group-hover:text-white">
                                    Edit Sections
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
