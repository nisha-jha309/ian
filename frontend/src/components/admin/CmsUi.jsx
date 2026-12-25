import { AlertCircle, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";

const STATUS_STYLES = {
    published: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    open: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    visible: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    unhidden: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    draft: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    closed: "bg-red-500/15 text-red-300 border-red-500/30",
    archived: "bg-neutral-700/40 text-neutral-300 border-neutral-600/40",
    inactive: "bg-neutral-700/40 text-neutral-300 border-neutral-600/40",
    hidden: "bg-neutral-700/40 text-neutral-300 border-neutral-600/40",
};

export function StatusBadge({ status }) {
    const key = String(status || "").toLowerCase();
    const classes =
        STATUS_STYLES[key] ||
        "bg-neutral-700/40 text-neutral-300 border-neutral-600/40";
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${classes}`}
        >
            {status}
        </span>
    );
}

export function PaginationBar({ pagination, onPageChange }) {
    if (!pagination || pagination.total === 0) return null;
    const { page, totalPages, total, hasPrevPage, hasNextPage } = pagination;

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-neutral-800 pt-4 text-sm text-neutral-400 sm:flex-row">
            <span>
                Page <strong className="text-white">{page}</strong> of{" "}
                <strong className="text-white">{totalPages}</strong> ({total}{" "}
                total)
            </span>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!hasPrevPage}
                    onClick={() => onPageChange(page - 1)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                </button>
                <button
                    type="button"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(page + 1)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                </button>
            </div>
        </div>
    );
}

export function ConfirmDeleteModal({
    target,
    label,
    busy,
    error,
    onCancel,
    onConfirm,
}) {
    if (!target) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-md rounded-2xl border border-neutral-700 bg-neutral-900 p-6 shadow-2xl">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/15 text-red-300">
                        <Trash2 className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-white">
                            Delete {label}
                        </h3>
                        <p className="mt-1 text-sm text-neutral-400">
                            Are you sure you want to delete{" "}
                            <strong className="text-neutral-200">
                                {target.title || target.name}
                            </strong>
                            ? This action cannot be undone.
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="mt-6 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        className="cursor-pointer rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-800 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onConfirm}
                        className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                    >
                        {busy ? "Deleting…" : "Confirm Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function MediaUrlNote() {
    return (
        <p className="mt-1 text-xs text-neutral-500">
            Enter a safe <code className="text-neutral-400">https://</code> URL
            or relative <code className="text-neutral-400">/path</code> (no
            media upload service is configured yet).
        </p>
    );
}

export const inputClass =
    "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:border-neutral-400";
export const labelClass = "mb-1.5 block text-xs font-medium text-neutral-300";
