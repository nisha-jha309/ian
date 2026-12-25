import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { adminCmsApi } from "../../api/adminApi";
import MediaPicker from "../../components/admin/media/MediaPicker";
import {
    ConfirmDeleteModal,
    PaginationBar,
    StatusBadge,
    inputClass,
    labelClass,
} from "../../components/admin/CmsUi";

const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

const STATUSES = ["draft", "published", "archived"];

const EMPTY_FORM = {
    title: "",
    slug: "",
    contentText: "",
    coverImage: "",
    author: "",
    category: "",
    tagsText: "",
    readTime: "",
    displayOrder: "",
    isActive: true,
    status: "draft",
    publishedAt: "",
    metaTitle: "",
    metaDescription: "",
};

export default function AdminInsights() {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [visibilityFilter, setVisibilityFilter] = useState("");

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

    const loadInsights = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 10, sortBy: "displayOrder", sortOrder: "asc" };
            if (search.trim()) params.search = search.trim();
            if (statusFilter) params.status = statusFilter;
            if (visibilityFilter) params.isActive = visibilityFilter;
            const { data } = await adminCmsApi.insights.list(params);
            setItems(data.items || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load insights.");
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter, visibilityFilter]);

    useEffect(() => {
        loadInsights();
    }, [loadInsights]);

    const openCreate = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setFormError("");
        setShowForm(true);
    };

    const openEdit = (item) => {
        setEditingId(item._id);
        setForm({
            title: item.title || "",
            slug: item.slug || "",
            contentText: Array.isArray(item.content) ? item.content.join("\n\n") : "",
            coverImage: item.coverImage || "",
            author: item.author || "",
            category: item.category || "",
            tagsText: Array.isArray(item.tags) ? item.tags.join(", ") : "",
            readTime: item.readTime || "",
            displayOrder: item.displayOrder ?? "",
            isActive: item.isActive !== false,
            status: item.status || "draft",
            publishedAt: item.publishedAt ? item.publishedAt.slice(0, 10) : "",
            metaTitle: item.seo?.metaTitle || "",
            metaDescription: item.seo?.metaDescription || "",
        });
        setFormError("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError("");
        setFeedback("");

        const content = form.contentText
            .split(/\n{2,}|\n/)
            .map((p) => p.trim())
            .filter(Boolean);
        const tags = form.tagsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

        const coverValue = typeof form.coverImage === "string" ? form.coverImage.trim() : "";
        if (!coverValue) {
            setFormError("Featured image is required.");
            setSaving(false);
            return;
        }

        let displayOrder;
        if (form.displayOrder !== "" && form.displayOrder !== null && form.displayOrder !== undefined) {
            const parsedOrder = Number(form.displayOrder);
            if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
                setFormError("Display order must be a positive integer (1 or greater).");
                setSaving(false);
                return;
            }
            displayOrder = parsedOrder;
        }

        const payload = {
            title: form.title.trim(),
            content,
            coverImage: coverValue,
            author: form.author.trim(),
            category: form.category.trim(),
            tags,
            readTime: form.readTime.trim(),
            isActive: Boolean(form.isActive),
            status: form.status,
            publishedAt: form.publishedAt || null,
            seo: {
                metaTitle: form.metaTitle.trim(),
                metaDescription: form.metaDescription.trim(),
            },
        };
        if (displayOrder !== undefined) payload.displayOrder = displayOrder;
        if (form.slug.trim()) payload.slug = form.slug.trim();

        try {
            if (editingId) {
                await adminCmsApi.insights.update(editingId, payload);
                setFeedback("Insight updated successfully.");
            } else {
                await adminCmsApi.insights.create(payload);
                setFeedback("Insight created successfully.");
            }
            setShowForm(false);
            loadInsights();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to save insight.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleVisibility = async (item) => {
        setTogglingId(item._id);
        setError("");
        setFeedback("");
        try {
            const currentlyVisible = item.isActive !== false;
            const nextState = !currentlyVisible;
            await adminCmsApi.insights.update(item._id, { isActive: nextState });
            setFeedback(
                nextState
                    ? `"${item.title}" is now visible (unhidden).`
                    : `"${item.title}" is now hidden.`
            );
            loadInsights();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update insight visibility.");
        } finally {
            setTogglingId(null);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await adminCmsApi.insights.remove(deleteTarget._id);
            setDeleteTarget(null);
            setFeedback("Insight deleted successfully.");
            loadInsights();
        } catch (err) {
            setDeleteError(err.response?.data?.message || "Failed to delete insight.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Insights</h1>
                    <p className="mt-1 text-sm text-neutral-400">
                        Manage articles, categories, publication status, and SEO metadata.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                >
                    <Plus className="h-4 w-4" />
                    Add Insight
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
                        {editingId ? "Edit Insight" : "New Insight"}
                    </h2>

                    {formError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                        </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Title *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Slug (optional, auto-generated)</label>
                            <input
                                className={inputClass}
                                value={form.slug}
                                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Author *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.author}
                                onChange={(e) => setForm({ ...form, author: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Category *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                                placeholder="BRAND BUILDING"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <MediaPicker
                                label="Featured Image *"
                                value={
                                    OBJECT_ID_RE.test(form.coverImage) ? form.coverImage : null
                                }
                                onChange={(mediaId) =>
                                    setForm((prev) => ({ ...prev, coverImage: mediaId || "" }))
                                }
                                multiple={false}
                                acceptedTypes={["image"]}
                                defaultFolder="insights"
                                helperText="Select an existing image or upload a new featured image (JPEG, PNG, WebP)."
                            />
                            {form.coverImage && !OBJECT_ID_RE.test(form.coverImage) && (
                                <p className="mt-1.5 text-xs text-amber-300">
                                    Currently using legacy URL:{" "}
                                    <span className="font-mono break-all">{form.coverImage}</span>
                                </p>
                            )}
                        </div>
                        <div>
                            <label className={labelClass}>Read Time</label>
                            <input
                                className={inputClass}
                                value={form.readTime}
                                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                                placeholder="7 min read"
                            />
                        </div>
                        <div>
                            <label htmlFor="insight-order" className={labelClass}>
                                Display Order (unique positive integer, auto if blank)
                            </label>
                            <input
                                id="insight-order"
                                type="number"
                                min={1}
                                step={1}
                                className={inputClass}
                                value={form.displayOrder}
                                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                                placeholder="1"
                            />
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-2">
                            <input
                                id="insight-visible"
                                type="checkbox"
                                checked={form.isActive}
                                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                            />
                            <label htmlFor="insight-visible" className="text-sm text-neutral-300">
                                Visible on public website (uncheck to hide)
                            </label>
                        </div>
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Article Content (one paragraph per line) *</label>
                            <textarea
                                required
                                rows={6}
                                className={inputClass}
                                value={form.contentText}
                                onChange={(e) => setForm({ ...form, contentText: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Tags (comma-separated)</label>
                            <input
                                className={inputClass}
                                value={form.tagsText}
                                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                                placeholder="martech, branding, strategy"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className={labelClass}>Status</label>
                                <select
                                    className={inputClass}
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                >
                                    {STATUSES.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Published Date</label>
                                <input
                                    type="date"
                                    className={inputClass}
                                    value={form.publishedAt}
                                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className={labelClass}>SEO Meta Title</label>
                            <input
                                className={inputClass}
                                value={form.metaTitle}
                                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>SEO Meta Description</label>
                            <input
                                className={inputClass}
                                value={form.metaDescription}
                                onChange={(e) =>
                                    setForm({ ...form, metaDescription: e.target.value })
                                }
                            />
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
                            {saving ? "Saving…" : editingId ? "Update Insight" : "Create Insight"}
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
                            placeholder="Search insights…"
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
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <select
                        className={`${inputClass} sm:w-44`}
                        value={visibilityFilter}
                        onChange={(e) => {
                            setVisibilityFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All visibility</option>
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
                    <p className="py-10 text-center text-sm text-neutral-400">Loading insights…</p>
                ) : items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-neutral-400">No insights found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-800 text-xs text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-3 pr-4">Order</th>
                                    <th className="py-3 pr-4">Title</th>
                                    <th className="py-3 pr-4">Category</th>
                                    <th className="py-3 pr-4">Author</th>
                                    <th className="py-3 pr-4">Status</th>
                                    <th className="py-3 pr-4">Visibility</th>
                                    <th className="py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {items.map((item) => {
                                    const isVisible = item.isActive !== false;
                                    return (
                                        <tr key={item._id} className="hover:bg-white/[0.02]">
                                            <td className="py-3 pr-4 text-neutral-300">
                                                {item.displayOrder ?? "-"}
                                            </td>
                                            <td className="py-3 pr-4 font-medium text-white">{item.title}</td>
                                            <td className="py-3 pr-4 text-neutral-300">{item.category}</td>
                                            <td className="py-3 pr-4 text-neutral-400">{item.author}</td>
                                            <td className="py-3 pr-4">
                                                <StatusBadge status={item.status} />
                                            </td>
                                            <td className="py-3 pr-4">
                                                <StatusBadge status={isVisible ? "visible" : "hidden"} />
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
                                                        onClick={() => handleToggleVisibility(item)}
                                                        className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition disabled:opacity-50 ${
                                                            isVisible
                                                                ? "border-amber-500/30 text-amber-300 hover:bg-amber-500/15"
                                                                : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15"
                                                        }`}
                                                        title={isVisible ? "Hide" : "Unhide"}
                                                    >
                                                        {isVisible ? (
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
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <PaginationBar pagination={pagination} onPageChange={setPage} />
            </div>

            <ConfirmDeleteModal
                target={deleteTarget}
                label="Insight"
                busy={deleting}
                error={deleteError}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
