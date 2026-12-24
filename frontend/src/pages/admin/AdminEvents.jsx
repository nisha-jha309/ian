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

const MAX_STATS_PER_POINT = 3;

const EMPTY_FORM = {
    name: "",
    displayOrder: "",
    isActive: true,
    banners: [],
    summaryPoints: [],
};

function createEmptySummaryPoint(contentType = "description") {
    return {
        title: "",
        contentType,
        description: "",
        resultStats: contentType === "resultStats" ? [{ title: "", number: "" }] : [],
    };
}

export default function AdminEvents() {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [visibilityFilter, setVisibilityFilter] = useState("");
    const [togglingId, setTogglingId] = useState(null);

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

    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 10, sortBy: "displayOrder", sortOrder: "asc" };
            if (search.trim()) params.search = search.trim();
            if (visibilityFilter) params.isActive = visibilityFilter;
            const { data } = await adminCmsApi.events.list(params);
            setItems(data.items || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load events.");
        } finally {
            setLoading(false);
        }
    }, [page, search, visibilityFilter]);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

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
            displayOrder: item.displayOrder ?? "",
            isActive: item.isActive !== false,
            banners: Array.isArray(item.banners) ? item.banners : [],
            summaryPoints: Array.isArray(item.summaryPoints)
                ? item.summaryPoints.map((pt) => ({
                      title: pt.title || "",
                      contentType: pt.contentType || "description",
                      description: pt.contentType === "description" ? pt.description || "" : "",
                      resultStats:
                          pt.contentType === "resultStats" && Array.isArray(pt.resultStats)
                              ? pt.resultStats.slice(0, MAX_STATS_PER_POINT).map((s) => ({
                                    title: s.title || "",
                                    number: s.number || "",
                                }))
                              : [],
                  }))
                : [],
        });
        setFormError("");
        setShowForm(true);
    };

    const addSummaryPoint = () => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: [...prev.summaryPoints, createEmptySummaryPoint("description")],
        }));
    };

    const removeSummaryPoint = (index) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.filter((_, idx) => idx !== index),
        }));
    };

    const updateSummaryPointTitle = (index, title) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((pt, idx) =>
                idx === index ? { ...pt, title } : pt
            ),
        }));
    };

    const updateSummaryPointDescription = (index, description) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((pt, idx) =>
                idx === index ? { ...pt, description } : pt
            ),
        }));
    };

    const handleSwitchContentType = (index, nextType) => {
        const current = form.summaryPoints[index];
        if (!current || current.contentType === nextType) return;

        const hasDescriptionData =
            current.contentType === "description" && current.description.trim().length > 0;
        const hasStatsData =
            current.contentType === "resultStats" &&
            current.resultStats.some((s) => s.title.trim() || s.number.trim());

        if (hasDescriptionData || hasStatsData) {
            const confirmed = window.confirm(
                `Switching to ${
                    nextType === "description" ? "Description" : "Result Stats"
                } will clear the data currently entered for this Summary Point. Continue?`
            );
            if (!confirmed) return;
        }

        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((pt, idx) =>
                idx === index
                    ? {
                          ...pt,
                          contentType: nextType,
                          description: "",
                          resultStats:
                              nextType === "resultStats" ? [{ title: "", number: "" }] : [],
                      }
                    : pt
            ),
        }));
    };

    const addStat = (pointIndex) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((pt, idx) => {
                if (idx !== pointIndex || pt.resultStats.length >= MAX_STATS_PER_POINT) {
                    return pt;
                }
                return {
                    ...pt,
                    resultStats: [...pt.resultStats, { title: "", number: "" }],
                };
            }),
        }));
    };

    const updateStat = (pointIndex, statIndex, field, value) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((pt, idx) => {
                if (idx !== pointIndex) return pt;
                return {
                    ...pt,
                    resultStats: pt.resultStats.map((stat, sIdx) =>
                        sIdx === statIndex ? { ...stat, [field]: value } : stat
                    ),
                };
            }),
        }));
    };

    const removeStat = (pointIndex, statIndex) => {
        setForm((prev) => ({
            ...prev,
            summaryPoints: prev.summaryPoints.map((pt, idx) => {
                if (idx !== pointIndex) return pt;
                return {
                    ...pt,
                    resultStats: pt.resultStats.filter((_, sIdx) => sIdx !== statIndex),
                };
            }),
        }));
    };

    const validateAndBuildPayload = () => {
        const name = form.name.trim();
        if (!name) {
            return { error: "Event name is required." };
        }

        const displayOrder = Number(form.displayOrder);
        if (!Number.isInteger(displayOrder) || displayOrder < 1) {
            return { error: "Display order must be a positive integer (1 or greater)." };
        }

        const banners = form.banners.map((u) => u.trim()).filter(Boolean);
        const summaryPoints = [];

        for (let i = 0; i < form.summaryPoints.length; i++) {
            const pt = form.summaryPoints[i];
            const title = pt.title.trim();
            if (!title) {
                return { error: `Summary Point #${i + 1} requires a Title.` };
            }

            if (pt.contentType === "description") {
                const description = pt.description.trim();
                if (!description) {
                    return {
                        error: `Summary Point "${title}" requires a Description.`,
                    };
                }
                summaryPoints.push({
                    title,
                    contentType: "description",
                    description,
                });
            } else if (pt.contentType === "resultStats") {
                const stats = pt.resultStats.map((s) => ({
                    title: s.title.trim(),
                    number: s.number.trim(),
                }));
                if (stats.length === 0) {
                    return {
                        error: `Summary Point "${title}" requires at least 1 Result Stat.`,
                    };
                }
                if (stats.length > MAX_STATS_PER_POINT) {
                    return {
                        error: `Summary Point "${title}" allows a maximum of ${MAX_STATS_PER_POINT} Result Stats.`,
                    };
                }
                for (let j = 0; j < stats.length; j++) {
                    if (!stats[j].title || !stats[j].number) {
                        return {
                            error: `Stat #${j + 1} in "${title}" requires both Title and Number.`,
                        };
                    }
                }
                summaryPoints.push({
                    title,
                    contentType: "resultStats",
                    resultStats: stats,
                });
            }
        }

        return {
            payload: {
                name,
                displayOrder,
                isActive: Boolean(form.isActive),
                banners,
                summaryPoints,
            },
        };
    };

    const handleToggleVisibility = async (item) => {
        setTogglingId(item._id);
        setError("");
        setFeedback("");
        try {
            const nextState = !item.isActive;
            await adminCmsApi.events.update(item._id, { isActive: nextState });
            setFeedback(
                nextState
                    ? `${item.name} is now visible on the website.`
                    : `${item.name} is now hidden from the website.`
            );
            loadEvents();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update event visibility.");
        } finally {
            setTogglingId(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");
        setFeedback("");

        const { payload, error: validationError } = validateAndBuildPayload();
        if (validationError) {
            setFormError(validationError);
            return;
        }

        setSaving(true);
        try {
            if (editingId) {
                await adminCmsApi.events.update(editingId, payload);
                setFeedback("Event updated successfully.");
            } else {
                await adminCmsApi.events.create(payload);
                setFeedback("Event created successfully.");
            }
            setShowForm(false);
            loadEvents();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to save event.");
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await adminCmsApi.events.remove(deleteTarget._id);
            setDeleteTarget(null);
            setFeedback("Event deleted successfully.");
            loadEvents();
        } catch (err) {
            setDeleteError(err.response?.data?.message || "Failed to delete event.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Events</h1>
                    <p className="mt-1 text-sm text-neutral-400">
                        Manage events, banner images, and summary points.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                >
                    <Plus className="h-4 w-4" />
                    Add Event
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
                        {editingId ? "Edit Event" : "New Event"}
                    </h2>

                    {formError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                        </div>
                    )}

                    {/* 1. Name, Display Order & Visibility */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label htmlFor="event-name" className={labelClass}>
                                Name *
                            </label>
                            <input
                                id="event-name"
                                required
                                className={inputClass}
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="Delhi Daredevil IPL Road Show"
                            />
                        </div>
                        <div>
                            <label htmlFor="event-order" className={labelClass}>
                                Display Order * (unique positive integer)
                            </label>
                            <input
                                id="event-order"
                                type="number"
                                min={1}
                                step={1}
                                required
                                className={inputClass}
                                value={form.displayOrder}
                                onChange={(e) =>
                                    setForm({ ...form, displayOrder: e.target.value })
                                }
                                placeholder="1"
                            />
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                            <input
                                id="event-active"
                                type="checkbox"
                                checked={form.isActive}
                                onChange={(e) =>
                                    setForm({ ...form, isActive: e.target.checked })
                                }
                            />
                            <label htmlFor="event-active" className="text-sm text-neutral-300">
                                Visible on public website (uncheck to hide)
                            </label>
                        </div>
                    </div>

                    {/* 2. Banners */}
                    <div className="border-t border-neutral-800 pt-5">
                        <MediaPicker
                            label="Banners (multiple images)"
                            value={form.banners.filter((v) => OBJECT_ID_RE.test(v))}
                            onChange={(mediaIds) =>
                                setForm((prev) => ({
                                    ...prev,
                                    banners: [
                                        ...prev.banners.filter((v) => !OBJECT_ID_RE.test(v)),
                                        ...mediaIds,
                                    ],
                                }))
                            }
                            multiple={true}
                            acceptedTypes={["image"]}
                            defaultFolder="events"
                        />
                        {form.banners.some((v) => !OBJECT_ID_RE.test(v)) && (
                            <p className="mt-1.5 text-xs text-amber-300">
                                Contains legacy URL banner(s) that remain preserved.
                            </p>
                        )}
                    </div>

                    {/* 3. Summary Points */}
                    <div className="space-y-4 border-t border-neutral-800 pt-5">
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
                            <div className="space-y-4">
                                {form.summaryPoints.map((pt, pointIdx) => (
                                    <div
                                        key={pointIdx}
                                        className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4"
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                            <div className="flex-1">
                                                <label className={labelClass}>Title *</label>
                                                <input
                                                    required
                                                    className={inputClass}
                                                    value={pt.title}
                                                    onChange={(e) =>
                                                        updateSummaryPointTitle(
                                                            pointIdx,
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Brief / Solution / Results"
                                                />
                                            </div>

                                            <div className="sm:w-52">
                                                <label className={labelClass}>Content Type *</label>
                                                <select
                                                    className={inputClass}
                                                    value={pt.contentType}
                                                    onChange={(e) =>
                                                        handleSwitchContentType(
                                                            pointIdx,
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="description">Description</option>
                                                    <option value="resultStats">Result Stats</option>
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeSummaryPoint(pointIdx)}
                                                className="inline-flex w-fit cursor-pointer items-center justify-center rounded-lg border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15"
                                                title="Remove summary point"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        {pt.contentType === "description" ? (
                                            <div>
                                                <label className={labelClass}>Description *</label>
                                                <textarea
                                                    required
                                                    rows={3}
                                                    className={inputClass}
                                                    value={pt.description}
                                                    onChange={(e) =>
                                                        updateSummaryPointDescription(
                                                            pointIdx,
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </div>
                                        ) : (
                                            <div className="space-y-2.5">
                                                <div className="flex items-center justify-between">
                                                    <label className={labelClass}>
                                                        Result Stats ({pt.resultStats.length}/
                                                        {MAX_STATS_PER_POINT})
                                                    </label>
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            pt.resultStats.length >=
                                                            MAX_STATS_PER_POINT
                                                        }
                                                        onClick={() => addStat(pointIdx)}
                                                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                        Add Stat
                                                    </button>
                                                </div>

                                                {pt.resultStats.length === 0 ? (
                                                    <p className="text-xs text-amber-300">
                                                        Add at least 1 stat (maximum 3).
                                                    </p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {pt.resultStats.map((stat, statIdx) => (
                                                            <div
                                                                key={statIdx}
                                                                className="grid gap-2 sm:grid-cols-12"
                                                            >
                                                                <div className="sm:col-span-6">
                                                                    <input
                                                                        required
                                                                        className={inputClass}
                                                                        value={stat.title}
                                                                        onChange={(e) =>
                                                                            updateStat(
                                                                                pointIdx,
                                                                                statIdx,
                                                                                "title",
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        placeholder="Stat Title (e.g. Cities)"
                                                                    />
                                                                </div>
                                                                <div className="sm:col-span-5">
                                                                    <input
                                                                        required
                                                                        className={inputClass}
                                                                        value={stat.number}
                                                                        onChange={(e) =>
                                                                            updateStat(
                                                                                pointIdx,
                                                                                statIdx,
                                                                                "number",
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        placeholder="Number (e.g. 14)"
                                                                    />
                                                                </div>
                                                                <div className="flex items-center justify-end sm:col-span-1">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            removeStat(
                                                                                pointIdx,
                                                                                statIdx
                                                                            )
                                                                        }
                                                                        className="cursor-pointer rounded-md border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15"
                                                                        title="Remove stat"
                                                                    >
                                                                        <Trash2 className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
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
                            {saving ? "Saving…" : editingId ? "Update Event" : "Create Event"}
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
                            placeholder="Search events by name…"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <select
                        className={`${inputClass} sm:w-44`}
                        value={visibilityFilter}
                        onChange={(e) => {
                            setVisibilityFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All visibility</option>
                        <option value="true">Visible</option>
                        <option value="false">Hidden</option>
                    </select>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="py-10 text-center text-sm text-neutral-400">Loading events…</p>
                ) : items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-neutral-400">No events found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-800 text-xs text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-3 pr-4">Order</th>
                                    <th className="py-3 pr-4">Name</th>
                                    <th className="py-3 pr-4">Banners</th>
                                    <th className="py-3 pr-4">Summary Points</th>
                                    <th className="py-3 pr-4">Visibility</th>
                                    <th className="py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {items.map((item) => (
                                    <tr key={item._id} className="hover:bg-white/[0.02]">
                                        <td className="py-3 pr-4 text-neutral-300">
                                            {item.displayOrder}
                                        </td>
                                        <td className="py-3 pr-4 font-medium text-white">
                                            {item.name}
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-300">
                                            {Array.isArray(item.banners) ? item.banners.length : 0}
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-300">
                                            {Array.isArray(item.summaryPoints)
                                                ? item.summaryPoints.length
                                                : 0}
                                        </td>
                                        <td className="py-3 pr-4">
                                            <StatusBadge
                                                status={item.isActive ? "active" : "inactive"}
                                            />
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
                label="Event"
                busy={deleting}
                error={deleteError}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
