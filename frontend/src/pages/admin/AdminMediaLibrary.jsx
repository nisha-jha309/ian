import { useCallback, useEffect, useRef, useState } from "react";
import {
    Upload,
    Search,
    LayoutGrid,
    List,
    Image as ImageIcon,
    Film,
    X,
    Copy,
    Check,
    Trash2,
    AlertCircle,
    RotateCcw,
} from "lucide-react";
import { adminMediaApi, resolveMediaUrl } from "../../api/adminApi";
import {
    ConfirmDeleteModal,
    PaginationBar,
    inputClass,
    labelClass,
} from "../../components/admin/CmsUi";

const FOLDERS = [
    { value: "general", label: "General" },
    { value: "clients", label: "Clients" },
    { value: "works", label: "Works" },
    { value: "insights", label: "Insights" },
    { value: "events", label: "Events" },
    { value: "page-management", label: "Page Management" },
];

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,video/mp4,video/webm";

function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso) {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return "—";
    }
}

function folderLabel(value) {
    return FOLDERS.find((f) => f.value === value)?.label || value;
}

function UploadModal({ open, onClose, onUploaded }) {
    const fileInputRef = useRef(null);
    const [folder, setFolder] = useState("general");
    const [pendingFiles, setPendingFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState("");
    const [failedEntries, setFailedEntries] = useState([]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape" && !uploading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, uploading, onClose]);

    if (!open) return null;

    const addFiles = (fileList) => {
        const incoming = Array.from(fileList || []);
        if (incoming.length === 0) return;
        setError("");
        setPendingFiles((prev) => [...prev, ...incoming]);
    };

    const removePending = (index) => {
        setPendingFiles((prev) => prev.filter((_, idx) => idx !== index));
    };

    const performUpload = async (filesToUpload) => {
        if (filesToUpload.length === 0) return;
        setUploading(true);
        setProgress(0);
        setError("");
        setFailedEntries([]);

        const formData = new FormData();
        formData.append("folder", folder);

        const onProgress = (evt) => {
            if (evt.total) {
                setProgress(Math.round((evt.loaded / evt.total) * 100));
            }
        };

        try {
            if (filesToUpload.length === 1) {
                formData.append("file", filesToUpload[0]);
                await adminMediaApi.uploadSingle(formData, onProgress);
                setPendingFiles([]);
                onUploaded("1 file uploaded successfully.");
                onClose();
                return;
            }

            filesToUpload.forEach((f) => formData.append("files", f));
            const { data } = await adminMediaApi.uploadMultiple(formData, onProgress);

            const uploadedCount = Array.isArray(data?.data) ? data.data.length : 0;
            const failedList = Array.isArray(data?.failed) ? data.failed : [];

            if (failedList.length > 0) {
                const failedNames = new Set(failedList.map((f) => f.originalName));
                setPendingFiles(filesToUpload.filter((f) => failedNames.has(f.name)));
                setFailedEntries(failedList);
                if (uploadedCount > 0) {
                    onUploaded(
                        `${uploadedCount} file(s) uploaded. ${failedList.length} file(s) failed.`
                    );
                }
            } else {
                setPendingFiles([]);
                onUploaded(`${uploadedCount} file(s) uploaded successfully.`);
                onClose();
            }
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                "Upload failed. Please check the file format and size and try again.";
            setError(msg);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-modal-title"
        >
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-neutral-700 bg-neutral-900 p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="upload-modal-title" className="text-lg font-semibold text-white">
                            Upload Media
                        </h2>
                        <p className="mt-1 text-xs text-neutral-400">
                            Supported formats: JPEG, PNG, WebP (images) and MP4, WebM (videos).
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={uploading}
                        onClick={onClose}
                        className="cursor-pointer rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-40"
                        aria-label="Close upload dialog"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-5 space-y-4">
                    <div>
                        <label htmlFor="upload-folder" className={labelClass}>
                            Folder / Category
                        </label>
                        <select
                            id="upload-folder"
                            disabled={uploading}
                            className={inputClass}
                            value={folder}
                            onChange={(e) => setFolder(e.target.value)}
                        >
                            {FOLDERS.map((f) => (
                                <option key={f.value} value={f.value}>
                                    {f.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            if (!uploading) addFiles(e.dataTransfer.files);
                        }}
                        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
                            isDragging
                                ? "border-white bg-white/5"
                                : "border-neutral-700 bg-neutral-950/60"
                        }`}
                    >
                        <Upload className="h-8 w-8 text-neutral-400" />
                        <p className="mt-3 text-sm font-medium text-neutral-200">
                            Drag and drop files here
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">or choose from your computer</p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept={ACCEPTED_TYPES}
                            className="hidden"
                            onChange={(e) => {
                                addFiles(e.target.files);
                                e.target.value = "";
                            }}
                        />
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-4 cursor-pointer rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
                        >
                            Select Files
                        </button>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
                        >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {failedEntries.length > 0 && (
                        <div className="space-y-1.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                            <p className="font-semibold">Some files could not be uploaded:</p>
                            <ul className="list-disc space-y-1 pl-4">
                                {failedEntries.map((entry, idx) => (
                                    <li key={`${entry.originalName}-${idx}`}>
                                        <strong>{entry.originalName}:</strong> {entry.message}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {pendingFiles.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-medium text-neutral-400">
                                Selected files ({pendingFiles.length})
                            </p>
                            <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                                {pendingFiles.map((file, idx) => (
                                    <li
                                        key={`${file.name}-${idx}`}
                                        className="flex items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-neutral-200">
                                                {file.name}
                                            </p>
                                            <p className="text-neutral-500">
                                                {formatFileSize(file.size)}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={uploading}
                                            onClick={() => removePending(idx)}
                                            className="cursor-pointer rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-red-300 disabled:opacity-40"
                                            aria-label={`Remove ${file.name}`}
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {uploading && (
                        <div className="space-y-1.5">
                            <div className="flex justify-between text-xs text-neutral-400">
                                <span>Uploading…</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
                                <div
                                    className="h-full rounded-full bg-white transition-all"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        disabled={uploading}
                        onClick={onClose}
                        className="cursor-pointer rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-800 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    {failedEntries.length > 0 && pendingFiles.length > 0 ? (
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => performUpload(pendingFiles)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-amber-300 disabled:opacity-50"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Retry Failed
                        </button>
                    ) : (
                        <button
                            type="button"
                            disabled={uploading || pendingFiles.length === 0}
                            onClick={() => performUpload(pendingFiles)}
                            className="cursor-pointer rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading
                                ? "Uploading…"
                                : `Upload ${pendingFiles.length || ""} File${
                                      pendingFiles.length === 1 ? "" : "s"
                                  }`}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function PreviewModal({ media, onClose, onUpdated, onRequestDelete }) {
    const [detail, setDetail] = useState(media);
    const [altText, setAltText] = useState(media?.altText || "");
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState("");
    const [saveError, setSaveError] = useState("");
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!media) return;
        setDetail(media);
        setAltText(media.altText || "");
        setSaveMsg("");
        setSaveError("");

        let cancelled = false;
        adminMediaApi
            .getById(media.id)
            .then(({ data }) => {
                if (!cancelled && data?.data) {
                    setDetail(data.data);
                    setAltText(data.data.altText || "");
                }
            })
            .catch(() => {});

        const onKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            cancelled = true;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [media, onClose]);

    if (!media || !detail) return null;

    const previewUrl = resolveMediaUrl(
        detail.resourceType === "image"
            ? detail.variants?.large?.url || detail.url
            : detail.url
    );
    const copyableUrl = resolveMediaUrl(detail.url);

    const handleCopy = async () => {
        try {
            const absolute =
                /^https?:\/\//i.test(copyableUrl) || typeof window === "undefined"
                    ? copyableUrl
                    : `${window.location.origin}${copyableUrl}`;
            await navigator.clipboard.writeText(absolute);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard unavailable
        }
    };

    const handleSaveAlt = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSaveMsg("");
        setSaveError("");
        try {
            const { data } = await adminMediaApi.update(detail.id, {
                altText: altText.trim(),
            });
            if (data?.data) {
                setDetail((prev) => ({ ...prev, ...data.data }));
                onUpdated(data.data);
            }
            setSaveMsg("Alt text saved.");
        } catch (err) {
            setSaveError(err.response?.data?.message || "Failed to update alt text.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-modal-title"
        >
            <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-neutral-700 bg-neutral-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
                    <h2
                        id="preview-modal-title"
                        className="truncate pr-4 text-base font-semibold text-white"
                    >
                        {detail.originalName}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                        aria-label="Close preview"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="grid gap-6 p-6 lg:grid-cols-5">
                    <div className="flex items-center justify-center overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 p-3 lg:col-span-3">
                        {detail.resourceType === "video" ? (
                            <video
                                src={previewUrl}
                                controls
                                className="max-h-[420px] w-full rounded-lg"
                            />
                        ) : (
                            <img
                                src={previewUrl}
                                alt={detail.altText || detail.originalName}
                                className="max-h-[420px] w-auto max-w-full rounded-lg object-contain"
                            />
                        )}
                    </div>

                    <div className="flex flex-col justify-between gap-5 lg:col-span-2">
                        <div className="space-y-4">
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                                <div>
                                    <dt className="text-neutral-500">Type</dt>
                                    <dd className="mt-0.5 capitalize text-neutral-200">
                                        {detail.resourceType}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Format</dt>
                                    <dd className="mt-0.5 uppercase text-neutral-200">
                                        {detail.format}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Dimensions</dt>
                                    <dd className="mt-0.5 text-neutral-200">
                                        {detail.width && detail.height
                                            ? `${detail.width} × ${detail.height}px`
                                            : "—"}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">File Size</dt>
                                    <dd className="mt-0.5 text-neutral-200">
                                        {formatFileSize(detail.size)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Folder</dt>
                                    <dd className="mt-0.5 text-neutral-200">
                                        {folderLabel(detail.folder)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Uploaded</dt>
                                    <dd className="mt-0.5 text-neutral-200">
                                        {formatDate(detail.createdAt)}
                                    </dd>
                                </div>
                            </dl>

                            {detail.usage && (
                                <div className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-neutral-300">
                                    {detail.usage.total > 0
                                        ? `Used in ${detail.usage.total} content record(s).`
                                        : "Not currently used in any CMS record."}
                                </div>
                            )}

                            <form onSubmit={handleSaveAlt} className="space-y-2">
                                <label htmlFor="media-alt-text" className={labelClass}>
                                    Alt Text (for accessibility & SEO)
                                </label>
                                <input
                                    id="media-alt-text"
                                    className={inputClass}
                                    maxLength={300}
                                    value={altText}
                                    onChange={(e) => setAltText(e.target.value)}
                                    placeholder="Describe this media item…"
                                />
                                {saveError && (
                                    <p className="text-xs text-red-300">{saveError}</p>
                                )}
                                {saveMsg && (
                                    <p className="text-xs text-emerald-300">{saveMsg}</p>
                                )}
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 disabled:opacity-60"
                                >
                                    {saving ? "Saving…" : "Save Alt Text"}
                                </button>
                            </form>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-800 pt-4">
                            <button
                                type="button"
                                onClick={handleCopy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-xs font-medium text-neutral-100 hover:bg-neutral-700"
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                                        URL Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copy URL
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => onRequestDelete(detail)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/25"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function AdminMediaLibrary() {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [resourceType, setResourceType] = useState("");
    const [folder, setFolder] = useState("");
    const [viewMode, setViewMode] = useState("grid");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [feedback, setFeedback] = useState("");

    const [uploadOpen, setUploadOpen] = useState(false);
    const [selectedMedia, setSelectedMedia] = useState(null);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const loadMedia = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (search.trim()) params.search = search.trim();
            if (resourceType) params.resourceType = resourceType;
            if (folder) params.folder = folder;

            const { data } = await adminMediaApi.list(params);
            setItems(data.items || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load media library.");
        } finally {
            setLoading(false);
        }
    }, [page, search, resourceType, folder]);

    useEffect(() => {
        loadMedia();
    }, [loadMedia]);

    const handleUploaded = (message) => {
        setFeedback(message);
        setPage(1);
        loadMedia();
    };

    const handleMetadataUpdated = (updatedItem) => {
        setItems((prev) =>
            prev.map((item) => (item.id === updatedItem.id ? { ...item, ...updatedItem } : item))
        );
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await adminMediaApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            setSelectedMedia(null);
            setFeedback("Media item deleted successfully.");
            loadMedia();
        } catch (err) {
            setDeleteError(err.response?.data?.message || "Failed to delete media item.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            Media Library
                        </h1>
                        {pagination && (
                            <span className="rounded-full border border-neutral-700 bg-neutral-900 px-2.5 py-0.5 text-xs text-neutral-300">
                                {pagination.total} items
                            </span>
                        )}
                    </div>
                    <p className="mt-1 text-sm text-neutral-400">
                        Upload, organize, preview, and manage images and videos for your website.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setUploadOpen(true)}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
                >
                    <Upload className="h-4 w-4" />
                    Upload Media
                </button>
            </div>

            {feedback && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
                    <span>{feedback}</span>
                    <button
                        type="button"
                        onClick={() => setFeedback("")}
                        className="cursor-pointer text-emerald-300 hover:text-white"
                        aria-label="Dismiss notification"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            <div className="space-y-5 rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
                        <input
                            className={`${inputClass} pl-9`}
                            placeholder="Search by filename or alt text…"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Filter by media type"
                            className={`${inputClass} w-36`}
                            value={resourceType}
                            onChange={(e) => {
                                setResourceType(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All types</option>
                            <option value="image">Images</option>
                            <option value="video">Videos</option>
                        </select>

                        <select
                            aria-label="Filter by folder"
                            className={`${inputClass} w-44`}
                            value={folder}
                            onChange={(e) => {
                                setFolder(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All folders</option>
                            {FOLDERS.map((f) => (
                                <option key={f.value} value={f.value}>
                                    {f.label}
                                </option>
                            ))}
                        </select>

                        <div className="inline-flex rounded-lg border border-neutral-700 bg-neutral-950 p-0.5">
                            <button
                                type="button"
                                onClick={() => setViewMode("grid")}
                                className={`cursor-pointer rounded-md p-1.5 transition ${
                                    viewMode === "grid"
                                        ? "bg-neutral-800 text-white"
                                        : "text-neutral-400 hover:text-neutral-200"
                                }`}
                                aria-label="Grid view"
                                title="Grid view"
                            >
                                <LayoutGrid className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("list")}
                                className={`cursor-pointer rounded-md p-1.5 transition ${
                                    viewMode === "list"
                                        ? "bg-neutral-800 text-white"
                                        : "text-neutral-400 hover:text-neutral-200"
                                }`}
                                aria-label="List view"
                                title="List view"
                            >
                                <List className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                    >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                        {Array.from({ length: 10 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="animate-pulse overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950"
                            >
                                <div className="aspect-square bg-neutral-800/60" />
                                <div className="space-y-2 p-3">
                                    <div className="h-3 w-3/4 rounded bg-neutral-800" />
                                    <div className="h-2.5 w-1/2 rounded bg-neutral-800/70" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-700 bg-neutral-950/40 px-6 py-14 text-center">
                        <ImageIcon className="h-10 w-10 text-neutral-600" />
                        <p className="mt-3 text-sm font-medium text-neutral-200">
                            No media found
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                            Upload images or videos to start building your library.
                        </p>
                        <button
                            type="button"
                            onClick={() => setUploadOpen(true)}
                            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200"
                        >
                            <Upload className="h-3.5 w-3.5" />
                            Upload Media
                        </button>
                    </div>
                ) : viewMode === "grid" ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                        {items.map((item) => {
                            const isVideo = item.resourceType === "video";
                            const thumbUrl = resolveMediaUrl(
                                isVideo
                                    ? item.url
                                    : item.variants?.thumbnail?.url || item.url
                            );

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelectedMedia(item)}
                                    className="group cursor-pointer overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 text-left transition hover:border-neutral-600"
                                >
                                    <div className="relative aspect-square overflow-hidden bg-neutral-900">
                                        {isVideo ? (
                                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-400">
                                                <Film className="h-8 w-8" />
                                                <span className="text-[11px] uppercase">
                                                    {item.format}
                                                </span>
                                            </div>
                                        ) : (
                                            <img
                                                src={thumbUrl}
                                                alt={item.altText || item.originalName}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition group-hover:scale-105"
                                            />
                                        )}
                                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-medium uppercase text-white">
                                            {isVideo ? (
                                                <Film className="h-2.5 w-2.5" />
                                            ) : (
                                                <ImageIcon className="h-2.5 w-2.5" />
                                            )}
                                            {item.format}
                                        </span>
                                    </div>
                                    <div className="p-2.5">
                                        <p className="truncate text-xs font-medium text-neutral-100">
                                            {item.originalName}
                                        </p>
                                        <div className="mt-1 flex items-center justify-between text-[11px] text-neutral-500">
                                            <span>{formatFileSize(item.size)}</span>
                                            <span>{formatDate(item.createdAt)}</span>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-neutral-800 text-xs text-neutral-400 uppercase">
                                <tr>
                                    <th className="py-3 pr-4">Preview</th>
                                    <th className="py-3 pr-4">Filename</th>
                                    <th className="py-3 pr-4">Folder</th>
                                    <th className="py-3 pr-4">Format</th>
                                    <th className="py-3 pr-4">Size</th>
                                    <th className="py-3 text-right">Uploaded</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {items.map((item) => {
                                    const isVideo = item.resourceType === "video";
                                    const thumbUrl = resolveMediaUrl(
                                        isVideo
                                            ? item.url
                                            : item.variants?.thumbnail?.url || item.url
                                    );
                                    return (
                                        <tr
                                            key={item.id}
                                            onClick={() => setSelectedMedia(item)}
                                            className="cursor-pointer hover:bg-white/[0.03]"
                                        >
                                            <td className="py-2.5 pr-4">
                                                <div className="flex h-10 w-14 items-center justify-center overflow-hidden rounded-md border border-neutral-800 bg-neutral-950">
                                                    {isVideo ? (
                                                        <Film className="h-4 w-4 text-neutral-400" />
                                                    ) : (
                                                        <img
                                                            src={thumbUrl}
                                                            alt={item.altText || item.originalName}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-2.5 pr-4 font-medium text-white">
                                                {item.originalName}
                                            </td>
                                            <td className="py-2.5 pr-4 text-neutral-400">
                                                {folderLabel(item.folder)}
                                            </td>
                                            <td className="py-2.5 pr-4 uppercase text-neutral-300">
                                                {item.format}
                                            </td>
                                            <td className="py-2.5 pr-4 text-neutral-400">
                                                {formatFileSize(item.size)}
                                            </td>
                                            <td className="py-2.5 text-right text-neutral-400">
                                                {formatDate(item.createdAt)}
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

            <UploadModal
                open={uploadOpen}
                onClose={() => setUploadOpen(false)}
                onUploaded={handleUploaded}
            />

            <PreviewModal
                media={selectedMedia}
                onClose={() => setSelectedMedia(null)}
                onUpdated={handleMetadataUpdated}
                onRequestDelete={(item) => {
                    setDeleteError("");
                    setDeleteTarget({ ...item, name: item.originalName });
                }}
            />

            <ConfirmDeleteModal
                target={deleteTarget}
                label="Media"
                busy={deleting}
                error={deleteError}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
