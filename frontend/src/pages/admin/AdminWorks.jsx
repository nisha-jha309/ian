import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, AlertCircle, X } from "lucide-react";
import { adminCmsApi } from "../../api/adminApi";
import {
    ConfirmDeleteModal,
    MediaUrlNote,
    PaginationBar,
    inputClass,
    labelClass,
} from "../../components/admin/CmsUi";

const CATEGORIES = ["Films", "Campaigns", "Brand & Creative", "Digital", "Other"];

const EMPTY_FORM = {
    title: "",
    description: "",
    slug: "",
    category: "Campaigns",
    industry: "",
    isKeyProject: false,
    video: "",
    image: "",
    featuredVisual: "",
    posters: [],
    eventBanners: [],
    result: "",
    testimonial: "",
    highlights: [],
    summaryPoints: [],
};

function MultiImageField({ label, values, onChange }) {
    const [draftUrl, setDraftUrl] = useState("");

    const handleAdd = () => {
        const trimmed = draftUrl.trim();
        if (!trimmed) return;
        onChange([...values, trimmed]);
        setDraftUrl("");
    };

    const handleRemove = (index) => {
        onChange(values.filter((_, idx) => idx !== index));
    };

    return (
        <div className="sm:col-span-2 space-y-2.5">
            <label className={labelClass}>{label}</label>
            <div className="flex flex-col gap-2 sm:flex-row">
                <input
                    className={inputClass}
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            handleAdd();
                        }
                    }}
                    placeholder="https://... or /images/..."
                />
                <button
                    type="button"
                    onClick={handleAdd}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700"
                >
                    <Plus className="h-3.5 w-3.5" />
                    Add Image
                </button>
            </div>
            <MediaUrlNote />

            {values.length > 0 && (
                <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4 md:grid-cols-5">
                    {values.map((url, idx) => (
                        <div
                            key={`${url}-${idx}`}
                            className="group relative overflow-hidden rounded-lg border border-neutral-700 bg-neutral-950"
                        >
                            <img
                                src={url}
                                alt={`${label} ${idx + 1}`}
                                className="h-24 w-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemove(idx)}
                                className="absolute top-1.5 right-1.5 cursor-pointer rounded-full bg-black/80 p-1 text-white hover:bg-red-600"
                                title="Remove image"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function AdminWorks() {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [keyProjectFilter, setKeyProjectFilter] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [feedback, setFeedback] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const loadWorks = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 10 };
            if (search.trim()) params.search = search.trim();
            if (categoryFilter) params.category = categoryFilter;
            if (keyProjectFilter) params.isKeyProject = keyProjectFilter;
            const { data } = await adminCmsApi.works.list(params);
            setItems(data.items || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load works.");
        } finally {
            setLoading(false);
        }
    }, [page, search, categoryFilter, keyProjectFilter]);

    useEffect(() => {
        loadWorks();
    }, [loadWorks]);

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
            description: item.description || "",
            slug: item.slug || "",
            category: item.category || "Campaigns",
            industry: item.industry || "",
            isKeyProject: Boolean(item.isKeyProject),
            video: item.video || "",
            image: item.image || "",
            featuredVisual: item.featuredVisual || "",
            posters: Array.isArray(item.posters) ? item.posters : [],
            eventBanners: Array.isArray(item.eventBanners) ? item.eventBanners : [],
            result: item.result || "",
            testimonial: item.testimonial || "",
            highlights: Array.isArray(item.highlights)
                ? item.highlights.map((h) => ({
                      icon: h.icon || "",
                      title: h.title || "",
                      description: h.description || "",
                  }))
                : [],
            summaryPoints: Array.isArray(item.summaryPoints)
                ? item.summaryPoints.map((s) => ({
                      title: s.title || "",
                      description: s.description || "",
                  }))
                : [],
        });
        setFormError("");
        setShowForm(true);
    };

    const addHighlight = () => {
        setForm((prev) => ({
            ...prev,
            highlights: [...prev.highlights, { icon: "", title: "", description: "" }],
        }));
    };

    const updateHighlight = (index, field, value) => {
        setForm((prev) => ({
            ...prev,
            highlights: prev.highlights.map((item, idx) =>
                idx === index ? { ...item, [field]: value } : item
            ),
        }));
    };

    const removeHighlight = (index) => {
        setForm((prev) => ({
            ...prev,
            highlights: prev.highlights.filter((_, idx) => idx !== index),
        }));
    };

    const addSummaryPoint = () => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: [...prev.summaryPoints, { title: "", description: "" }],
        }));
    };

    const updateSummaryPoint = (index, field, value) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((item, idx) =>
                idx === index ? { ...item, [field]: value } : item
            ),
        }));
    };

    const removeSummaryPoint = (index) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.filter((_, idx) => idx !== index),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError("");
        setFeedback("");

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category,
            industry: form.industry.trim(),
            isKeyProject: Boolean(form.isKeyProject),
            video: form.video.trim(),
            image: form.image.trim(),
            featuredVisual: form.featuredVisual.trim(),
            posters: form.posters.map((u) => u.trim()).filter(Boolean),
            eventBanners: form.eventBanners.map((u) => u.trim()).filter(Boolean),
            result: form.result.trim(),
            testimonial: form.testimonial.trim(),
            highlights: form.highlights.map((h) => ({
                icon: h.icon.trim(),
                title: h.title.trim(),
                description: h.description.trim(),
            })),
            summaryPoints: form.summaryPoints.map((s) => ({
                title: s.title.trim(),
                description: s.description.trim(),
            })),
        };
        if (form.slug.trim()) payload.slug = form.slug.trim();

        try {
            if (editingId) {
                await adminCmsApi.works.update(editingId, payload);
                setFeedback("Work updated successfully.");
            } else {
                await adminCmsApi.works.create(payload);
                setFeedback("Work created successfully.");
            }
            setShowForm(false);
            loadWorks();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to save work.");
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await adminCmsApi.works.remove(deleteTarget._id);
            setDeleteTarget(null);
            setFeedback("Work deleted successfully.");
            loadWorks();
        } catch (err) {
            setDeleteError(err.response?.data?.message || "Failed to delete work.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Works</h1>
                    <p className="mt-1 text-sm text-neutral-400">
                        Manage portfolio projects, media galleries, highlights, and summary points.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                >
                    <Plus className="h-4 w-4" />
                    Add Work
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
                    className="space-y-6 rounded-xl border border-neutral-800 bg-neutral-900 p-6"
                >
                    <h2 className="text-base font-semibold text-white">
                        {editingId ? "Edit Work" : "New Work"}
                    </h2>

                    {formError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                        </div>
                    )}

                    {/* Basic Fields */}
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
                            <label className={labelClass}>Category *</label>
                            <select
                                className={inputClass}
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                            >
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Industry</label>
                            <input
                                className={inputClass}
                                value={form.industry}
                                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                                placeholder="FMCG, Automotive, Healthcare..."
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Description *</label>
                            <textarea
                                required
                                rows={3}
                                className={inputClass}
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                            />
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-2">
                            <input
                                id="work-key-project"
                                type="checkbox"
                                checked={form.isKeyProject}
                                onChange={(e) =>
                                    setForm({ ...form, isKeyProject: e.target.checked })
                                }
                            />
                            <label htmlFor="work-key-project" className="text-sm text-neutral-300">
                                Is Key Project
                            </label>
                        </div>
                    </div>

                    {/* Media Fields */}
                    <div className="grid gap-4 border-t border-neutral-800 pt-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Image URL / Path *</label>
                            <input
                                required
                                className={inputClass}
                                value={form.image}
                                onChange={(e) => setForm({ ...form, image: e.target.value })}
                            />
                            <MediaUrlNote />
                            {form.image.trim() && (
                                <img
                                    src={form.image.trim()}
                                    alt="Project preview"
                                    className="mt-2 h-24 w-40 rounded-lg border border-neutral-700 object-cover"
                                />
                            )}
                        </div>
                        <div>
                            <label className={labelClass}>Featured Visual URL / Path</label>
                            <input
                                className={inputClass}
                                value={form.featuredVisual}
                                onChange={(e) =>
                                    setForm({ ...form, featuredVisual: e.target.value })
                                }
                            />
                            <MediaUrlNote />
                            {form.featuredVisual.trim() && (
                                <img
                                    src={form.featuredVisual.trim()}
                                    alt="Featured visual preview"
                                    className="mt-2 h-24 w-40 rounded-lg border border-neutral-700 object-cover"
                                />
                            )}
                        </div>
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Video URL / Path</label>
                            <input
                                className={inputClass}
                                value={form.video}
                                onChange={(e) => setForm({ ...form, video: e.target.value })}
                                placeholder="/projects/sample-tvc.mp4 or https://..."
                            />
                            <MediaUrlNote />
                        </div>

                        <MultiImageField
                            label="Posters (multiple images)"
                            values={form.posters}
                            onChange={(next) => setForm((prev) => ({ ...prev, posters: next }))}
                        />
                        <MultiImageField
                            label="Event Banners (multiple images)"
                            values={form.eventBanners}
                            onChange={(next) =>
                                setForm((prev) => ({ ...prev, eventBanners: next }))
                            }
                        />
                    </div>

                    {/* Text Fields */}
                    <div className="grid gap-4 border-t border-neutral-800 pt-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Result</label>
                            <textarea
                                rows={3}
                                className={inputClass}
                                value={form.result}
                                onChange={(e) => setForm({ ...form, result: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Testimonial</label>
                            <textarea
                                rows={3}
                                className={inputClass}
                                value={form.testimonial}
                                onChange={(e) => setForm({ ...form, testimonial: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-3 border-t border-neutral-800 pt-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-white">Highlights</h3>
                            <button
                                type="button"
                                onClick={addHighlight}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add Highlight
                            </button>
                        </div>

                        {form.highlights.length === 0 ? (
                            <p className="text-xs text-neutral-500">No highlights added.</p>
                        ) : (
                            <div className="space-y-3">
                                {form.highlights.map((entry, idx) => (
                                    <div
                                        key={idx}
                                        className="grid gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3 sm:grid-cols-12"
                                    >
                                        <div className="sm:col-span-3">
                                            <label className={labelClass}>Icon *</label>
                                            <input
                                                required
                                                className={inputClass}
                                                value={entry.icon}
                                                onChange={(e) =>
                                                    updateHighlight(idx, "icon", e.target.value)
                                                }
                                                placeholder="award"
                                            />
                                        </div>
                                        <div className="sm:col-span-3">
                                            <label className={labelClass}>Title *</label>
                                            <input
                                                required
                                                className={inputClass}
                                                value={entry.title}
                                                onChange={(e) =>
                                                    updateHighlight(idx, "title", e.target.value)
                                                }
                                            />
                                        </div>
                                        <div className="sm:col-span-5">
                                            <label className={labelClass}>Description *</label>
                                            <input
                                                required
                                                className={inputClass}
                                                value={entry.description}
                                                onChange={(e) =>
                                                    updateHighlight(
                                                        idx,
                                                        "description",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="flex items-end justify-end sm:col-span-1">
                                            <button
                                                type="button"
                                                onClick={() => removeHighlight(idx)}
                                                className="cursor-pointer rounded-md border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15"
                                                title="Remove highlight"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Summary Points */}
                    <div className="space-y-3 border-t border-neutral-800 pt-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-white">Summary Points</h3>
                            <button
                                type="button"
                                onClick={addSummaryPoint}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-700"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add Summary Point
                            </button>
                        </div>

                        {form.summaryPoints.length === 0 ? (
                            <p className="text-xs text-neutral-500">No summary points added.</p>
                        ) : (
                            <div className="space-y-3">
                                {form.summaryPoints.map((entry, idx) => (
                                    <div
                                        key={idx}
                                        className="grid gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3 sm:grid-cols-12"
                                    >
                                        <div className="sm:col-span-4">
                                            <label className={labelClass}>Title *</label>
                                            <input
                                                required
                                                className={inputClass}
                                                value={entry.title}
                                                onChange={(e) =>
                                                    updateSummaryPoint(idx, "title", e.target.value)
                                                }
                                            />
                                        </div>
                                        <div className="sm:col-span-7">
                                            <label className={labelClass}>Description *</label>
                                            <input
                                                required
                                                className={inputClass}
                                                value={entry.description}
                                                onChange={(e) =>
                                                    updateSummaryPoint(
                                                        idx,
                                                        "description",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="flex items-end justify-end sm:col-span-1">
                                            <button
                                                type="button"
                                                onClick={() => removeSummaryPoint(idx)}
                                                className="cursor-pointer rounded-md border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15"
                                                title="Remove summary point"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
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
                            {saving ? "Saving…" : editingId ? "Update Work" : "Create Work"}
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
                            placeholder="Search works…"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <select
                        className={`${inputClass} sm:w-44`}
                        value={categoryFilter}
                        onChange={(e) => {
                            setCategoryFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All categories</option>
                        {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <select
                        className={`${inputClass} sm:w-44`}
                        value={keyProjectFilter}
                        onChange={(e) => {
                            setKeyProjectFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All projects</option>
                        <option value="true">Key projects</option>
                        <option value="false">Standard projects</option>
                    </select>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="py-10 text-center text-sm text-neutral-400">Loading works…</p>
                ) : items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-neutral-400">No works found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-800 text-xs text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-3 pr-4">Image</th>
                                    <th className="py-3 pr-4">Title</th>
                                    <th className="py-3 pr-4">Category</th>
                                    <th className="py-3 pr-4">Industry</th>
                                    <th className="py-3 pr-4">Key Project</th>
                                    <th className="py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {items.map((item) => (
                                    <tr key={item._id} className="hover:bg-white/[0.02]">
                                        <td className="py-3 pr-4">
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="h-10 w-16 rounded-md border border-neutral-800 object-cover"
                                            />
                                        </td>
                                        <td className="py-3 pr-4 font-medium text-white">
                                            {item.title}
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-300">
                                            {item.category}
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-400">
                                            {item.industry || "—"}
                                        </td>
                                        <td className="py-3 pr-4">
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                                    item.isKeyProject
                                                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                                                        : "border-neutral-700 bg-neutral-800/60 text-neutral-400"
                                                }`}
                                            >
                                                {item.isKeyProject ? "Yes" : "No"}
                                            </span>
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
                label="Work"
                busy={deleting}
                error={deleteError}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
