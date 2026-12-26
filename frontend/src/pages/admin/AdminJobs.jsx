import { useCallback, useEffect, useRef, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    AlertCircle,
    Eye,
    EyeOff,
    Bold,
    Italic,
    Underline,
    List,
    ListOrdered,
} from "lucide-react";
import { adminCmsApi } from "../../api/adminApi";
import {
    ConfirmDeleteModal,
    PaginationBar,
    StatusBadge,
    inputClass,
    labelClass,
} from "../../components/admin/CmsUi";

const DEPARTMENTS = [
    "Client Partnership",
    "Creative",
    "Managed Services",
    "Program Delivery",
    "Strategy",
    "Talent",
    "Technology & Data",
];
const EMPLOYMENT_TYPES = ["full-time", "part-time", "contract", "internship", "remote"];
const APPLICATION_STATUSES = ["open", "closed"];

const EMPTY_FORM = {
    title: "",
    slug: "",
    shortDescription: "",
    location: "",
    department: "Creative",
    experience: "",
    employmentType: "full-time",
    aboutRole: "",
    responsibilities: "",
    skills: "",
    qualifications: "",
    whatWeOffer: "",
    displayOrder: 0,
    isActive: true,
    applicationStatus: "open",
};

function RichTextEditor({ label, required, value, onChange }) {
    const editorRef = useRef(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || "";
        }
    }, [value]);

    const applyFormat = (command) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, null);
        onChange(editorRef.current.innerHTML);
    };

    const toolbarBtn =
        "cursor-pointer rounded p-1.5 text-neutral-300 transition hover:bg-neutral-800 hover:text-white";

    return (
        <div>
            <label className={labelClass}>
                {label} {required ? "*" : ""}
            </label>
            <div className="overflow-hidden rounded-lg border border-neutral-700 bg-neutral-950 focus-within:border-neutral-400">
                <div className="flex flex-wrap items-center gap-1 border-b border-neutral-800 bg-neutral-900 px-2 py-1.5">
                    <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyFormat("bold")}
                        className={toolbarBtn}
                        title="Bold"
                    >
                        <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyFormat("italic")}
                        className={toolbarBtn}
                        title="Italic"
                    >
                        <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyFormat("underline")}
                        className={toolbarBtn}
                        title="Underline"
                    >
                        <Underline className="h-3.5 w-3.5" />
                    </button>
                    <span className="mx-1 h-4 w-px bg-neutral-700" />
                    <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyFormat("insertUnorderedList")}
                        className={toolbarBtn}
                        title="Bullet list"
                    >
                        <List className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyFormat("insertOrderedList")}
                        className={toolbarBtn}
                        title="Numbered list"
                    >
                        <ListOrdered className="h-3.5 w-3.5" />
                    </button>
                </div>
                <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(e) => onChange(e.currentTarget.innerHTML)}
                    className="min-h-[120px] max-h-[320px] overflow-y-auto px-3.5 py-2.5 text-sm text-white outline-none [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                />
            </div>
        </div>
    );
}

function hasTextContent(html) {
    return (
        String(html || "")
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;/gi, " ")
            .trim().length > 0
    );
}

export default function AdminJobs() {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [activeFilter, setActiveFilter] = useState("");
    const [appStatusFilter, setAppStatusFilter] = useState("");
    const [sortBy, setSortBy] = useState("displayOrder");
    const [sortOrder, setSortOrder] = useState("asc");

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

    const loadJobs = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 10, sortBy, sortOrder };
            if (search.trim()) params.search = search.trim();
            if (departmentFilter) params.department = departmentFilter;
            if (activeFilter) params.isActive = activeFilter;
            if (appStatusFilter) params.applicationStatus = appStatusFilter;
            const { data } = await adminCmsApi.jobs.list(params);
            setItems(data.items || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load jobs.");
        } finally {
            setLoading(false);
        }
    }, [page, search, departmentFilter, activeFilter, appStatusFilter, sortBy, sortOrder]);

    useEffect(() => {
        loadJobs();
    }, [loadJobs]);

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
            shortDescription: item.shortDescription || "",
            location: item.location || "",
            department: item.department || "Creative",
            experience: item.experience || "",
            employmentType: item.employmentType || "full-time",
            aboutRole: item.aboutRole || "",
            responsibilities: item.responsibilities || "",
            skills: item.skills || "",
            qualifications: item.qualifications || "",
            whatWeOffer: item.whatWeOffer || "",
            displayOrder: item.displayOrder ?? 0,
            isActive: Boolean(item.isActive),
            applicationStatus: item.applicationStatus || "open",
        });
        setFormError("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");
        setFeedback("");

        if (!form.title.trim()) {
            setFormError("Job title is required.");
            return;
        }
        if (!form.shortDescription.trim()) {
            setFormError("Short description is required.");
            return;
        }
        if (!hasTextContent(form.aboutRole)) {
            setFormError("About the Role is required.");
            return;
        }
        if (!hasTextContent(form.responsibilities)) {
            setFormError("Key Responsibilities is required.");
            return;
        }

        const displayOrder = Number(form.displayOrder);
        if (!Number.isInteger(displayOrder) || displayOrder < 0) {
            setFormError("Display order must be a non-negative integer.");
            return;
        }

        setSaving(true);
        const payload = {
            title: form.title.trim(),
            shortDescription: form.shortDescription.trim(),
            location: form.location.trim(),
            department: form.department,
            experience: form.experience.trim(),
            employmentType: form.employmentType,
            aboutRole: form.aboutRole.trim(),
            responsibilities: form.responsibilities.trim(),
            skills: form.skills.trim(),
            qualifications: form.qualifications.trim(),
            whatWeOffer: form.whatWeOffer.trim(),
            displayOrder,
            isActive: Boolean(form.isActive),
            applicationStatus: form.applicationStatus,
        };
        if (form.slug.trim()) payload.slug = form.slug.trim();

        try {
            if (editingId) {
                await adminCmsApi.jobs.update(editingId, payload);
                setFeedback("Job posting updated successfully.");
            } else {
                await adminCmsApi.jobs.create(payload);
                setFeedback("Job posting created successfully.");
            }
            setShowForm(false);
            loadJobs();
        } catch (err) {
            setFormError(err.response?.data?.message || "Failed to save job.");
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
            await adminCmsApi.jobs.update(item._id, { isActive: nextState });
            setFeedback(
                nextState
                    ? `${item.title} is now visible (unhidden).`
                    : `${item.title} has been hidden.`
            );
            loadJobs();
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update job status.");
        } finally {
            setTogglingId(null);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await adminCmsApi.jobs.remove(deleteTarget._id);
            setDeleteTarget(null);
            setFeedback("Job posting deleted successfully.");
            loadJobs();
        } catch (err) {
            setDeleteError(err.response?.data?.message || "Failed to delete job.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Jobs</h1>
                    <p className="mt-1 text-sm text-neutral-400">
                        Manage open positions, rich-text descriptions, visibility, and application status.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                >
                    <Plus className="h-4 w-4" />
                    Add Job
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
                        {editingId ? "Edit Job" : "New Job"}
                    </h2>

                    {formError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                        </div>
                    )}

                    {/* 1. Basic Information */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Job Title *</label>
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
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Short Description *</label>
                            <textarea
                                required
                                rows={2}
                                className={inputClass}
                                value={form.shortDescription}
                                onChange={(e) =>
                                    setForm({ ...form, shortDescription: e.target.value })
                                }
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Department *</label>
                            <select
                                className={inputClass}
                                value={form.department}
                                onChange={(e) => setForm({ ...form, department: e.target.value })}
                            >
                                {DEPARTMENTS.map((d) => (
                                    <option key={d} value={d}>
                                        {d}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Employment Type</label>
                            <select
                                className={inputClass}
                                value={form.employmentType}
                                onChange={(e) =>
                                    setForm({ ...form, employmentType: e.target.value })
                                }
                            >
                                {EMPLOYMENT_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Location</label>
                            <input
                                className={inputClass}
                                value={form.location}
                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                                placeholder="New Delhi / Hybrid"
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Experience</label>
                            <input
                                className={inputClass}
                                value={form.experience}
                                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                                placeholder="2–4 years"
                            />
                        </div>
                    </div>

                    {/* 2. Job Description (Rich Text) */}
                    <div className="space-y-4 border-t border-neutral-800 pt-5">
                        <h3 className="text-sm font-semibold text-white">Job Description</h3>
                        <RichTextEditor
                            label="About the Role"
                            required
                            value={form.aboutRole}
                            onChange={(val) => setForm((prev) => ({ ...prev, aboutRole: val }))}
                        />
                        <RichTextEditor
                            label="Key Responsibilities"
                            required
                            value={form.responsibilities}
                            onChange={(val) =>
                                setForm((prev) => ({ ...prev, responsibilities: val }))
                            }
                        />
                        <RichTextEditor
                            label="Key Skills & Competencies"
                            value={form.skills}
                            onChange={(val) => setForm((prev) => ({ ...prev, skills: val }))}
                        />
                        <RichTextEditor
                            label="Qualifications"
                            value={form.qualifications}
                            onChange={(val) =>
                                setForm((prev) => ({ ...prev, qualifications: val }))
                            }
                        />
                        <RichTextEditor
                            label="What We Offer"
                            value={form.whatWeOffer}
                            onChange={(val) => setForm((prev) => ({ ...prev, whatWeOffer: val }))}
                        />
                    </div>

                    {/* 3. Job Management */}
                    <div className="grid gap-4 border-t border-neutral-800 pt-5 sm:grid-cols-3">
                        <div>
                            <label className={labelClass}>Display Order</label>
                            <input
                                type="number"
                                min={0}
                                step={1}
                                className={inputClass}
                                value={form.displayOrder}
                                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Application Status</label>
                            <select
                                className={inputClass}
                                value={form.applicationStatus}
                                onChange={(e) =>
                                    setForm({ ...form, applicationStatus: e.target.value })
                                }
                            >
                                {APPLICATION_STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                        {s === "open" ? "Open" : "Closed"}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                            <input
                                id="job-active"
                                type="checkbox"
                                checked={form.isActive}
                                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                            />
                            <label htmlFor="job-active" className="text-sm text-neutral-300">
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
                            {saving ? "Saving…" : editingId ? "Update Job" : "Create Job"}
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="relative sm:col-span-2 lg:col-span-1">
                        <Search className="absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
                        <input
                            className={`${inputClass} pl-9`}
                            placeholder="Search jobs…"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <select
                        className={inputClass}
                        value={departmentFilter}
                        onChange={(e) => {
                            setDepartmentFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All departments</option>
                        {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                                {d}
                            </option>
                        ))}
                    </select>
                    <select
                        className={inputClass}
                        value={activeFilter}
                        onChange={(e) => {
                            setActiveFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All statuses</option>
                        <option value="true">Unhidden</option>
                        <option value="false">Hidden</option>
                    </select>
                    <select
                        className={inputClass}
                        value={appStatusFilter}
                        onChange={(e) => {
                            setAppStatusFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All application states</option>
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                    </select>
                    <select
                        className={inputClass}
                        value={`${sortBy}:${sortOrder}`}
                        onChange={(e) => {
                            const [field, order] = e.target.value.split(":");
                            setSortBy(field);
                            setSortOrder(order);
                            setPage(1);
                        }}
                    >
                        <option value="displayOrder:asc">Order (asc)</option>
                        <option value="displayOrder:desc">Order (desc)</option>
                        <option value="title:asc">Title (A–Z)</option>
                        <option value="createdAt:desc">Newest first</option>
                    </select>
                </div>

                {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="py-10 text-center text-sm text-neutral-400">Loading jobs…</p>
                ) : items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-neutral-400">No jobs found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-800 text-xs text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-3 pr-4">Title</th>
                                    <th className="py-3 pr-4">Department</th>
                                    <th className="py-3 pr-4">Location</th>
                                    <th className="py-3 pr-4">Display Order</th>
                                    <th className="py-3 pr-4">Status</th>
                                    <th className="py-3 pr-4">Applications</th>
                                    <th className="py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {items.map((item) => (
                                    <tr key={item._id} className="hover:bg-white/[0.02]">
                                        <td className="py-3 pr-4">
                                            <p className="font-medium text-white">{item.title}</p>
                                            <p className="text-xs capitalize text-neutral-500">
                                                {item.employmentType}
                                                {item.experience ? ` • ${item.experience}` : ""}
                                            </p>
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-300">
                                            {item.department}
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-400">
                                            {item.location || "—"}
                                        </td>
                                        <td className="py-3 pr-4 text-neutral-300">
                                            {item.displayOrder}
                                        </td>
                                        <td className="py-3 pr-4">
                                            <StatusBadge
                                                status={item.isActive ? "unhidden" : "hidden"}
                                            />
                                        </td>
                                        <td className="py-3 pr-4">
                                            <StatusBadge status={item.applicationStatus} />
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
                label="Job"
                busy={deleting}
                error={deleteError}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
