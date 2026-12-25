import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { adminCmsApi, resolveMediaUrl } from "../../api/adminApi";
import MediaPicker from "../../components/admin/media/MediaPicker";
import {
    ConfirmDeleteModal,
    PaginationBar,
    StatusBadge,
    inputClass,
    labelClass,
} from "../../components/admin/CmsUi";

const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

const EMPTY_FORM = {
    name: "",
    logo: "",
    displayOrder: "",
    isActive: true,
};

export default function AdminClients() {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [feedback, setFeedback] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [togglingId, setTogglingId] = useState(null);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const loadClients = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 10, sortBy: "displayOrder", sortOrder: "asc" };
            if (search.trim()) params.search = search.trim();
            if (statusFilter) params.isActive = statusFilter;
            const { data } = await adminCmsApi.clients.list(params);
            setItems(data.items || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load clients.");
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter]);

    useEffect(() => {
        loadClients();
    }, [loadClients]);

    const openCreate = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setFormError("");
        setShowForm(true);
    };

    const openEdit = (item) => {
        setEditingId(item._id);
        setForm({
            name: item.name || "",
            logo: item.logo || "",
            displayOrder: item.displayOrder ?? "",
            isActive: Boolean(item.isActive),
        });
        setFormError("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError("");
        setFeedback("");

        const orderValue = Number(form.displayOrder);
        if (!Number.isInteger(orderValue) || orderValue < 1) {
            setFormError("Display order must be a positive integer (1 or greater).");
            setSaving(false);
            return;
        }

        const logoValue = typeof form.logo === "string" ? form.logo.trim() : "";
        if (!logoValue) {
            setFormError("Client logo is required.");
            setSaving(false);
            return;
        }

        const payload = {
            name: form.name.trim(),
            logo: logoValue,
            displayOrder: orderValue,
            isActive: Boolean(form.isActive),
        };

        try {
            if (editingId) {
                await adminCmsApi.clients.update(editingId, payload);
                setFeedback("Client updated successfully.");
            } else {
                await adminCmsApi.clients.create(payload);
                setFeedback("Client created successfully.");
            }
            setShowForm(false);
            loadClients();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to save client.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (item) => {
        setTogglingId(item._id);
        setError("");
        setFeedback("");
        try {
            const nextState = !item.isActive;
            await adminCmsApi.clients.update(item._id, { isActive: nextState });
            setFeedback(
                nextState
                    ? `${item.name} is now visible (unhidden).`
                    : `${item.name} has been hidden.`
            );
            loadClients();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update client status.");
        } finally {
            setTogglingId(null);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await adminCmsApi.clients.remove(deleteTarget._id);
            setDeleteTarget(null);
            setFeedback("Client deleted successfully.");
            loadClients();
        } catch (err) {
            setDeleteError(err.response?.data?.message || "Failed to delete client.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Clients</h1>
                    <p className="mt-1 text-sm text-neutral-400">
                        Manage reusable client logos, unique display order, and visibility.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                >
                    <Plus className="h-4 w-4" />
                    Add Client
                </button>
            </div>

            {feedback && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
                    {feedback}
                </div>
            )}

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6"
                >
                    <h2 className="text-base font-semibold text-white">
                        {editingId ? "Edit Client" : "New Client"}
                    </h2>

                    {formError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                        </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="client-name" className={labelClass}>
                                Client Name *
                            </label>
                            <input
                                id="client-name"
                                required
                                className={inputClass}
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="Coca-Cola"
                            />
                        </div>

                        <div>
                            <label htmlFor="client-order" className={labelClass}>
                                Display Order * (unique positive integer)
                            </label>
                            <input
                                id="client-order"
                                type="number"
                                min={1}
                                step={1}
                                required
                                className={inputClass}
                                value={form.displayOrder}
                                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                                placeholder="1"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <MediaPicker
                                label="Client Logo *"
                                value={OBJECT_ID_RE.test(form.logo) ? form.logo : null}
                                onChange={(mediaId) =>
                                    setForm((prev) => ({ ...prev, logo: mediaId || "" }))
                                }
                                multiple={false}
                                acceptedTypes={["image"]}
                                defaultFolder="clients"
                                helperText="Select an existing image or upload a new logo (JPEG, PNG, WebP)."
                            />
                            {form.logo && !OBJECT_ID_RE.test(form.logo) && (
                                <p className="mt-1.5 text-xs text-amber-300">
                                    Currently using legacy URL:{" "}
                                    <span className="font-mono break-all">{form.logo}</span>. Select a media item above to replace it.
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-2 sm:col-span-2">
                            <input
                                id="client-active"
                                type="checkbox"
                                checked={form.isActive}
                                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                            />
                            <label htmlFor="client-active" className="text-sm text-neutral-300">
                                Unhide (visible on public website)
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="cursor-pointer rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-800"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="cursor-pointer rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 disabled:opacity-60"
                        >
                            {saving ? "Saving…" : editingId ? "Update Client" : "Create Client"}
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
                        <input
                            className={`${inputClass} pl-9`}
                            placeholder="Search clients by name…"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <select
                        className={`${inputClass} sm:w-44`}
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All statuses</option>
                        <option value="true">Unhidden</option>
                        <option value="false">Hidden</option>
                    </select>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="py-10 text-center text-sm text-neutral-400">Loading clients…</p>
                ) : items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-neutral-400">No clients found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-800 text-xs text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-3 pr-4">Logo</th>
                                    <th className="py-3 pr-4">Name</th>
                                    <th className="py-3 pr-4">Display Order</th>
                                    <th className="py-3 pr-4">Status</th>
                                    <th className="py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {items.map((item) => (
                                    <tr key={item._id} className="hover:bg-white/[0.02]">
                                        <td className="py-3 pr-4">
                                            <div className="flex h-10 w-20 items-center justify-center rounded-md border border-neutral-800 bg-white/95 p-1">
                                                <img
                                                    src={resolveMediaUrl(item.logoUrl || item.logo)}
                                                    alt={item.name}
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                            </div>
                                        </td>
                                        <td className="py-3 pr-4 font-medium text-white">{item.name}</td>
                                        <td className="py-3 pr-4 text-neutral-300">{item.displayOrder}</td>
                                        <td className="py-3 pr-4">
                                            <StatusBadge status={item.isActive ? "unhidden" : "hidden"} />
                                        </td>
                                        <td className="py-3 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(item)}
                                                    className="cursor-pointer rounded-md border border-neutral-700 p-1.5 text-neutral-300 hover:bg-neutral-800"
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={togglingId === item._id}
                                                    onClick={() => handleToggleActive(item)}
                                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition disabled:opacity-50 ${
                                                        item.isActive
                                                            ? "border-amber-500/30 text-amber-300 hover:bg-amber-500/15"
                                                            : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15"
                                                    }`}
                                                    title={item.isActive ? "Hide" : "Unhide"}
                                                >
                                                    {item.isActive ? (
                                                        <>
                                                            <EyeOff className="h-3.5 w-3.5" />
                                                            Hide
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Eye className="h-3.5 w-3.5" />
                                                            Unhide
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeleteError("");
                                                        setDeleteTarget(item);
                                                    }}
                                                    className="cursor-pointer rounded-md border border-red-500/30 p-1.5 text-red-300 hover:bg-red-500/15"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <PaginationBar pagination={pagination} onPageChange={setPage} />
            </div>

            <ConfirmDeleteModal
                target={deleteTarget}
                label="Client"
                busy={deleting}
                error={deleteError}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
