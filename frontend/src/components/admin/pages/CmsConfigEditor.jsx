import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, AlertCircle } from "lucide-react";
import { adminCmsApi } from "../../../api/adminApi";
import { inputClass, labelClass } from "../CmsUi";

const SELECTION_MODES_BY_MODULE = {
    clients: [
        { value: "all", label: "All Active Clients (by display order)" },
        { value: "manual", label: "Manually Selected Clients" },
    ],
    works: [
        { value: "latest", label: "Latest Works" },
        { value: "key-projects", label: "Key Projects Only" },
        { value: "manual", label: "Manually Selected Works" },
    ],
    insights: [
        { value: "latest", label: "Latest Published Insights" },
        { value: "manual", label: "Manually Selected Insights" },
    ],
    jobs: [
        { value: "active", label: "All Active Jobs (by display order)" },
        { value: "manual", label: "Manually Selected Jobs" },
    ],
};

const MODULE_META = {
    clients: { label: "Clients CMS", path: "/admin/clients" },
    works: { label: "Works CMS", path: "/admin/works" },
    insights: { label: "Insights CMS", path: "/admin/insights" },
    jobs: { label: "Jobs CMS", path: "/admin/jobs" },
};

export default function CmsConfigEditor({ cmsConfig, onChange }) {
    const mod = cmsConfig?.module;
    const modeOptions = SELECTION_MODES_BY_MODULE[mod] || [];
    const meta = MODULE_META[mod] || { label: "CMS", path: "/admin" };

    const [records, setRecords] = useState([]);
    const [loadingRecords, setLoadingRecords] = useState(false);
    const [loadError, setLoadError] = useState("");

    const selectedIds = Array.isArray(cmsConfig?.selectedIds)
        ? cmsConfig.selectedIds.map(String)
        : [];

    useEffect(() => {
        if (!mod || cmsConfig?.selectionMode !== "manual" || !adminCmsApi[mod]) {
            return;
        }
        let cancelled = false;
        setLoadingRecords(true);
        setLoadError("");

        adminCmsApi[mod]
            .list({ page: 1, limit: 50 })
            .then(({ data }) => {
                if (cancelled) return;
                setRecords(Array.isArray(data?.items) ? data.items : []);
            })
            .catch((err) => {
                if (!cancelled) {
                    setLoadError(
                        err.response?.data?.message ||
                            `Failed to load ${mod} records.`
                    );
                }
            })
            .finally(() => {
                if (!cancelled) setLoadingRecords(false);
            });

        return () => {
            cancelled = true;
        };
    }, [mod, cmsConfig?.selectionMode]);

    const toggleId = (id) => {
        const exists = selectedIds.includes(id);
        const nextIds = exists
            ? selectedIds.filter((item) => item !== id)
            : [...selectedIds, id];
        onChange({ ...cmsConfig, selectedIds: nextIds });
    };

    return (
        <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="text-sm font-semibold text-white">
                        Linked CMS Configuration
                    </h3>
                    <p className="text-xs text-neutral-400">
                        Records are fetched dynamically from {meta.label}. Nothing is duplicated.
                    </p>
                </div>
                <Link
                    to={meta.path}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-neutral-800"
                >
                    Manage in {meta.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Selection Mode</label>
                    <select
                        className={inputClass}
                        value={cmsConfig.selectionMode}
                        onChange={(e) =>
                            onChange({
                                ...cmsConfig,
                                selectionMode: e.target.value,
                            })
                        }
                    >
                        {modeOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={labelClass}>Display Limit (1–50)</label>
                    <input
                        type="number"
                        min={1}
                        max={50}
                        step={1}
                        className={inputClass}
                        value={cmsConfig.limit}
                        onChange={(e) =>
                            onChange({
                                ...cmsConfig,
                                limit: Math.max(
                                    1,
                                    Math.min(50, Number(e.target.value) || 1)
                                ),
                            })
                        }
                    />
                </div>
            </div>

            {cmsConfig.selectionMode === "manual" && (
                <div className="space-y-2 border-t border-neutral-800 pt-3">
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                        <span>Select records to display (hidden/draft records are automatically excluded on live site)</span>
                        <span className="font-medium text-neutral-200">
                            {selectedIds.length} selected
                        </span>
                    </div>

                    {loadError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{loadError}</span>
                        </div>
                    )}

                    {loadingRecords ? (
                        <p className="py-4 text-xs text-neutral-400">
                            Loading {mod} records…
                        </p>
                    ) : records.length === 0 ? (
                        <p className="py-4 text-xs text-neutral-400">
                            No records available in {meta.label}.
                        </p>
                    ) : (
                        <div className="max-h-60 space-y-1.5 overflow-y-auto rounded-lg border border-neutral-800 bg-neutral-900 p-2">
                            {records.map((rec) => {
                                const id = String(rec._id);
                                const checked = selectedIds.includes(id);
                                const label = rec.title || rec.name || id;
                                const metaBadge =
                                    rec.isActive === false
                                        ? "Hidden"
                                        : rec.status === "draft"
                                            ? "Draft"
                                            : rec.category ||
                                              rec.department ||
                                              "";
                                return (
                                    <label
                                        key={id}
                                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs transition ${
                                            checked
                                                ? "border-neutral-500 bg-neutral-800 text-white"
                                                : "border-transparent bg-neutral-950/60 text-neutral-300 hover:bg-neutral-800/60"
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleId(id)}
                                            />
                                            <span className="font-medium">
                                                {label}
                                            </span>
                                        </span>
                                        {metaBadge && (
                                            <span className="rounded bg-neutral-800 px-2 py-0.5 text-[11px] text-neutral-400">
                                                {metaBadge}
                                            </span>
                                        )}
                                    </label>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
