import { useEffect, useMemo, useRef, useState } from "react";
import {
    Upload,
    Images,
    Search,
    X,
    Check,
    Trash2,
    ArrowUp,
    ArrowDown,
    Film,
    Image as ImageIcon,
    AlertCircle,
    RotateCcw,
    RefreshCw,
} from "lucide-react";
import { adminMediaApi, resolveMediaUrl } from "../../../api/adminApi";
import {
    PaginationBar,
    inputClass,
    labelClass,
} from "../CmsUi";

const FOLDERS = [
    { value: "general", label: "General" },
    { value: "clients", label: "Clients" },
    { value: "works", label: "Works" },
    { value: "insights", label: "Insights" },
    { value: "events", label: "Events" },
    { value: "page-management", label: "Page Management" },
];

const MIME_BY_RESOURCE_TYPE = {
    image: ["image/jpeg", "image/png", "image/webp"],
    video: ["video/mp4", "video/webm"],
};

function dedupeIds(ids) {
    const seen = new Set();
    const out = [];
    for (const id of ids) {
        if (typeof id === "string" && id && !seen.has(id)) {
            seen.add(id);
            out.push(id);
        }
    }
    return out;
}

function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getPreviewThumb(item) {
    if (!item) return "";
    if (item.resourceType === "video") return resolveMediaUrl(item.url);
    return resolveMediaUrl(item.variants?.thumbnail?.url || item.url);
}

export default function MediaPicker({
    value = null,
    onChange,
    multiple = false,
    acceptedTypes = ["image"],
    defaultFolder = "general",
    label = "",
    helperText = "",
    disabled = false,
}) {
    // Normalize accepted resource types strictly to supported backend values.
    const allowedTypes = useMemo(() => {
        const filtered = Array.isArray(acceptedTypes)
            ? acceptedTypes.filter((t) => t === "image" || t === "video")
            : ["image"];
        return filtered.length > 0 ? Array.from(new Set(filtered)) : ["image"];
    }, [acceptedTypes]);

    const acceptAttr = useMemo(
        () =>
            allowedTypes
                .flatMap((t) => MIME_BY_RESOURCE_TYPE[t] || [])
                .join(","),
        [allowedTypes]
    );

    const allowedMimeSet = useMemo(
        () =>
            new Set(
                allowedTypes.flatMap((t) => MIME_BY_RESOURCE_TYPE[t] || [])
            ),
        [allowedTypes]
    );

    const selectedIds = useMemo(() => {
        if (multiple) {
            return Array.isArray(value) ? dedupeIds(value) : [];
        }
        return typeof value === "string" && value ? [value] : [];
    }, [value, multiple]);

    // Cache resolved media metadata by ID (status: "loaded" | "missing").
    const [mediaCache, setMediaCache] = useState({});
    const inFlightRef = useRef(new Set());

    // Modal state
    const [open, setOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("library"); // "library" | "upload"

    // Library tab state
    const [libraryItems, setLibraryItems] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [folderFilter, setFolderFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [libraryLoading, setLibraryLoading] = useState(false);
    const [libraryError, setLibraryError] = useState("");
    const [draftSelection, setDraftSelection] = useState([]);

    const effectiveTypeFilter =
        allowedTypes.length === 1
            ? allowedTypes[0]
            : allowedTypes.includes(typeFilter)
              ? typeFilter
              : "";

    // Upload tab state
    const fileInputRef = useRef(null);
    const [uploadFolder, setUploadFolder] = useState(
        FOLDERS.some((f) => f.value === defaultFolder) ? defaultFolder : "general"
    );
    const [pendingFiles, setPendingFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadError, setUploadError] = useState("");
    const [failedUploads, setFailedUploads] = useState([]);

    // Resolve any preselected Media IDs that are not yet cached.
    useEffect(() => {
        const missingFromCache = selectedIds.filter(
            (id) => !mediaCache[id] && !inFlightRef.current.has(id)
        );
        if (missingFromCache.length === 0) return;

        let cancelled = false;
        missingFromCache.forEach((id) => inFlightRef.current.add(id));

        Promise.all(
            missingFromCache.map(async (id) => {
                try {
                    const { data } = await adminMediaApi.getById(id);
                    return { id, status: "loaded", data: data?.data || null };
                } catch {
                    return { id, status: "missing", data: null };
                }
            })
        ).then((results) => {
            results.forEach((res) => inFlightRef.current.delete(res.id));
            if (cancelled) return;
            setMediaCache((prev) => {
                const next = { ...prev };
                for (const res of results) {
                    next[res.id] = res.data
                        ? { status: "loaded", data: res.data }
                        : { status: "missing", data: null };
                }
                return next;
            });
        });

        return () => {
            cancelled = true;
        };
    }, [selectedIds, mediaCache]);

    useEffect(() => {
        if (!open || activeTab !== "library") return;

        let cancelled = false;

        async function fetchLibrary() {
            setLibraryLoading(true);
            setLibraryError("");
            try {
                const params = { page, limit: 12 };
                if (search.trim()) params.search = search.trim();
                if (folderFilter) params.folder = folderFilter;

                // Enforce acceptedTypes strictly on server query.
                if (allowedTypes.length === 1) {
                    params.resourceType = allowedTypes[0];
                } else if (effectiveTypeFilter) {
                    params.resourceType = effectiveTypeFilter;
                }

                const { data } = await adminMediaApi.list(params);
                if (cancelled) return;

                const fetched = Array.isArray(data?.items) ? data.items : [];
                setLibraryItems(fetched);
                setPagination(data?.pagination || null);

                if (fetched.length > 0) {
                    setMediaCache((prev) => {
                        const next = { ...prev };
                        for (const item of fetched) {
                            next[item.id] = { status: "loaded", data: item };
                        }
                        return next;
                    });
                }
            } catch (err) {
                if (cancelled) return;
                setLibraryError(
                    err.response?.data?.message || "Failed to load Media Library."
                );
            } finally {
                if (!cancelled) {
                    setLibraryLoading(false);
                }
            }
        }

        fetchLibrary();

        return () => {
            cancelled = true;
        };
    }, [open, activeTab, page, search, folderFilter, effectiveTypeFilter, allowedTypes]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape" && !uploading) {
                setOpen(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, uploading]);

    const emitChange = (nextIds) => {
        if (typeof onChange !== "function") return;
        const clean = dedupeIds(nextIds);
        onChange(multiple ? clean : clean[0] || null);
    };

    const openModal = (initialTab = "library") => {
        if (disabled) return;
        setActiveTab(initialTab);
        setDraftSelection(selectedIds);
        setUploadError("");
        setFailedUploads([]);
        setOpen(true);
    };

    const handleRemove = (id) => {
        if (disabled) return;
        emitChange(selectedIds.filter((itemId) => itemId !== id));
    };

    const handleMove = (index, direction) => {
        if (disabled || !multiple) return;
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= selectedIds.length) return;
        const next = [...selectedIds];
        const [moved] = next.splice(index, 1);
        next.splice(targetIndex, 0, moved);
        emitChange(next);
    };

    const handleSelectFromLibrary = (item) => {
        if (!allowedTypes.includes(item.resourceType)) return;

        setMediaCache((prev) => ({
            ...prev,
            [item.id]: { status: "loaded", data: item },
        }));

        if (!multiple) {
            emitChange([item.id]);
            setOpen(false);
            return;
        }

        setDraftSelection((prev) =>
            prev.includes(item.id)
                ? prev.filter((id) => id !== item.id)
                : [...prev, item.id]
        );
    };

    const handleConfirmMultiple = () => {
        emitChange(draftSelection);
        setOpen(false);
    };

    const addPendingFiles = (fileList) => {
        const incoming = Array.from(fileList || []);
        if (incoming.length === 0) return;

        const accepted = [];
        const rejectedNames = [];

        for (const file of incoming) {
            const mime = String(file.type || "").toLowerCase();
            if (allowedMimeSet.has(mime)) {
                accepted.push(file);
            } else {
                rejectedNames.push(file.name);
            }
        }

        if (rejectedNames.length > 0) {
            setUploadError(
                `Unsupported file type for this field (${allowedTypes.join(
                    " / "
                )} only): ${rejectedNames.join(", ")}`
            );
        } else {
            setUploadError("");
        }

        if (accepted.length > 0) {
            setPendingFiles((prev) =>
                multiple ? [...prev, ...accepted] : [accepted[0]]
            );
        }
    };

    const performUpload = async (filesToUpload) => {
        if (filesToUpload.length === 0) return;
        setUploading(true);
        setProgress(0);
        setUploadError("");
        setFailedUploads([]);

        const formData = new FormData();
        formData.append("folder", uploadFolder);

        const onProgress = (evt) => {
            if (evt.total) {
                setProgress(Math.round((evt.loaded / evt.total) * 100));
            }
        };

        try {
            let uploadedItems = [];
            let failedList = [];

            if (filesToUpload.length === 1) {
                formData.append("file", filesToUpload[0]);
                const { data } = await adminMediaApi.uploadSingle(
                    formData,
                    onProgress
                );
                if (data?.data) uploadedItems = [data.data];
            } else {
                filesToUpload.forEach((f) => formData.append("files", f));
                const { data } = await adminMediaApi.uploadMultiple(
                    formData,
                    onProgress
                );
                uploadedItems = Array.isArray(data?.data) ? data.data : [];
                failedList = Array.isArray(data?.failed) ? data.failed : [];
            }

            if (uploadedItems.length > 0) {
                setMediaCache((prev) => {
                    const next = { ...prev };
                    for (const item of uploadedItems) {
                        next[item.id] = { status: "loaded", data: item };
                    }
                    return next;
                });

                const newIds = uploadedItems
                    .filter((item) => allowedTypes.includes(item.resourceType))
                    .map((item) => item.id);

                if (multiple) {
                    const merged = dedupeIds([...selectedIds, ...newIds]);
                    emitChange(merged);
                    setDraftSelection(merged);
                } else if (newIds[0]) {
                    emitChange([newIds[0]]);
                }
            }

            if (failedList.length > 0) {
                const failedNames = new Set(
                    failedList.map((f) => f.originalName)
                );
                setPendingFiles(
                    filesToUpload.filter((f) => failedNames.has(f.name))
                );
                setFailedUploads(failedList);
            } else {
                setPendingFiles([]);
                if (!multiple || uploadedItems.length > 0) {
                    setOpen(false);
                }
            }
        } catch (err) {
            setUploadError(
                err.response?.data?.message ||
                    "Upload failed. Please check the file format and size."
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-2">
            {label && <label className={labelClass}>{label}</label>}

            {/* Selected Previews */}
            {selectedIds.length > 0 && (
                <div
                    className={
                        multiple
                            ? "grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
                            : "max-w-sm"
                    }
                >
                    {selectedIds.map((id, idx) => {
                        const cached = mediaCache[id];
                        const isResolving = !cached;
                        const item = cached?.status === "loaded" ? cached.data : null;
                        const isMissing = cached?.status === "missing";

                        return (
                            <div
                                key={id}
                                className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-2.5"
                            >
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
                                    {isResolving ? (
                                        <div className="h-full w-full animate-pulse bg-neutral-800" />
                                    ) : isMissing ? (
                                        <AlertCircle className="h-5 w-5 text-amber-400" />
                                    ) : item?.resourceType === "video" ? (
                                        <Film className="h-5 w-5 text-neutral-300" />
                                    ) : item ? (
                                        <img
                                            src={getPreviewThumb(item)}
                                            alt={item.altText || item.originalName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon className="h-5 w-5 text-neutral-600" />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    {isResolving ? (
                                        <div className="space-y-1.5">
                                            <div className="h-3 w-28 animate-pulse rounded bg-neutral-800" />
                                            <div className="h-2.5 w-16 animate-pulse rounded bg-neutral-800/70" />
                                        </div>
                                    ) : isMissing ? (
                                        <>
                                            <p className="truncate text-xs font-medium text-amber-300">
                                                Media unavailable
                                            </p>
                                            <p className="truncate font-mono text-[10px] text-neutral-500">
                                                {id}
                                            </p>
                                        </>
                                    ) : item ? (
                                        <>
                                            <p className="truncate text-xs font-medium text-white">
                                                {item.originalName}
                                            </p>
                                            <p className="mt-0.5 text-[11px] uppercase text-neutral-500">
                                                {item.format} • {formatFileSize(item.size)}
                                            </p>
                                        </>
                                    ) : null}
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                    {multiple && (
                                        <>
                                            <button
                                                type="button"
                                                disabled={disabled || idx === 0}
                                                onClick={() => handleMove(idx, -1)}
                                                className="cursor-pointer rounded border border-neutral-800 p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                                title="Move up"
                                                aria-label="Move item up"
                                            >
                                                <ArrowUp className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={
                                                    disabled ||
                                                    idx === selectedIds.length - 1
                                                }
                                                onClick={() => handleMove(idx, 1)}
                                                className="cursor-pointer rounded border border-neutral-800 p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                                                title="Move down"
                                                aria-label="Move item down"
                                            >
                                                <ArrowDown className="h-3.5 w-3.5" />
                                            </button>
                                        </>
                                    )}

                                    {!multiple && (
                                        <button
                                            type="button"
                                            disabled={disabled}
                                            onClick={() => openModal("library")}
                                            className="cursor-pointer rounded border border-neutral-700 p-1 text-neutral-300 hover:bg-neutral-800 hover:text-white disabled:opacity-40"
                                            title="Replace media"
                                            aria-label="Replace media"
                                        >
                                            <RefreshCw className="h-3.5 w-3.5" />
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        disabled={disabled}
                                        onClick={() => handleRemove(id)}
                                        className="cursor-pointer rounded border border-red-500/30 p-1 text-red-300 hover:bg-red-500/15 disabled:opacity-40"
                                        title="Remove media"
                                        aria-label="Remove media"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Action Triggers */}
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => openModal("library")}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-100 transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Images className="h-3.5 w-3.5" />
                    {selectedIds.length === 0
                        ? multiple
                            ? "Select Media"
                            : "Choose Media"
                        : multiple
                          ? "Add from Library"
                          : "Replace from Library"}
                </button>
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => openModal("upload")}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-800 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Upload className="h-3.5 w-3.5" />
                    Upload New
                </button>
            </div>

            {helperText && (
                <p className="text-xs text-neutral-500">{helperText}</p>
            )}

            {/* Modal */}
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Media Picker"
                >
                    <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-neutral-700 bg-neutral-900 shadow-2xl">
                        {/* Header & Tabs */}
                        <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("library")}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                        activeTab === "library"
                                            ? "bg-white text-neutral-950"
                                            : "text-neutral-300 hover:bg-neutral-800"
                                    }`}
                                >
                                    <Images className="h-3.5 w-3.5" />
                                    Media Library
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("upload")}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                        activeTab === "upload"
                                            ? "bg-white text-neutral-950"
                                            : "text-neutral-300 hover:bg-neutral-800"
                                    }`}
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    Upload New
                                </button>
                            </div>
                            <button
                                type="button"
                                disabled={uploading}
                                onClick={() => setOpen(false)}
                                className="cursor-pointer rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-40"
                                aria-label="Close Media Picker"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {activeTab === "library" ? (
                                <div className="space-y-4">
                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="relative flex-1">
                                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
                                            <input
                                                className={`${inputClass} pl-9`}
                                                placeholder="Search media…"
                                                value={search}
                                                onChange={(e) => {
                                                    setSearch(e.target.value);
                                                    setPage(1);
                                                }}
                                            />
                                        </div>
                                        {allowedTypes.length > 1 && (
                                            <select
                                                className={`${inputClass} sm:w-36`}
                                                value={effectiveTypeFilter}
                                                onChange={(e) => {
                                                    setTypeFilter(e.target.value);
                                                    setPage(1);
                                                }}
                                            >
                                                <option value="">All allowed</option>
                                                {allowedTypes.map((t) => (
                                                    <option key={t} value={t}>
                                                        {t === "image" ? "Images" : "Videos"}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        <select
                                            className={`${inputClass} sm:w-44`}
                                            value={folderFilter}
                                            onChange={(e) => {
                                                setFolderFilter(e.target.value);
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
                                    </div>

                                    {libraryError && (
                                        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                            <span>{libraryError}</span>
                                        </div>
                                    )}

                                    {libraryLoading ? (
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                            {Array.from({ length: 8 }).map((_, idx) => (
                                                <div
                                                    key={idx}
                                                    className="aspect-square animate-pulse rounded-xl border border-neutral-800 bg-neutral-800/50"
                                                />
                                            ))}
                                        </div>
                                    ) : libraryItems.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-neutral-700 py-12 text-center text-xs text-neutral-400">
                                            No matching {allowedTypes.join("/")} media found.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                            {libraryItems.map((item) => {
                                                const isSelected = multiple
                                                    ? draftSelection.includes(item.id)
                                                    : selectedIds.includes(item.id);
                                                const isVideo = item.resourceType === "video";

                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => handleSelectFromLibrary(item)}
                                                        className={`group relative cursor-pointer overflow-hidden rounded-xl border text-left transition ${
                                                            isSelected
                                                                ? "border-emerald-400 ring-2 ring-emerald-400/40"
                                                                : "border-neutral-800 hover:border-neutral-600"
                                                        } bg-neutral-950`}
                                                    >
                                                        <div className="relative aspect-square overflow-hidden bg-neutral-900">
                                                            {isVideo ? (
                                                                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-neutral-400">
                                                                    <Film className="h-7 w-7" />
                                                                    <span className="text-[10px] uppercase">
                                                                        {item.format}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <img
                                                                    src={getPreviewThumb(item)}
                                                                    alt={item.altText || item.originalName}
                                                                    loading="lazy"
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            )}
                                                            {isSelected && (
                                                                <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-neutral-950">
                                                                    <Check className="h-3.5 w-3.5" />
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="truncate px-2.5 py-2 text-xs text-neutral-200">
                                                            {item.originalName}
                                                        </p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    <PaginationBar
                                        pagination={pagination}
                                        onPageChange={setPage}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="picker-upload-folder" className={labelClass}>
                                            Folder / Category
                                        </label>
                                        <select
                                            id="picker-upload-folder"
                                            disabled={uploading}
                                            className={inputClass}
                                            value={uploadFolder}
                                            onChange={(e) => setUploadFolder(e.target.value)}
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
                                            if (!uploading) addPendingFiles(e.dataTransfer.files);
                                        }}
                                        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
                                            isDragging
                                                ? "border-white bg-white/5"
                                                : "border-neutral-700 bg-neutral-950/60"
                                        }`}
                                    >
                                        <Upload className="h-8 w-8 text-neutral-400" />
                                        <p className="mt-3 text-sm font-medium text-neutral-200">
                                            Drag and drop {allowedTypes.join(" / ")} file
                                            {multiple ? "s" : ""} here
                                        </p>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            multiple={multiple}
                                            accept={acceptAttr}
                                            className="hidden"
                                            onChange={(e) => {
                                                addPendingFiles(e.target.files);
                                                e.target.value = "";
                                            }}
                                        />
                                        <button
                                            type="button"
                                            disabled={uploading}
                                            onClick={() => fileInputRef.current?.click()}
                                            className="mt-4 cursor-pointer rounded-lg border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
                                        >
                                            Select File{multiple ? "s" : ""}
                                        </button>
                                    </div>

                                    {uploadError && (
                                        <div
                                            role="alert"
                                            className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                                        >
                                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                            <span>{uploadError}</span>
                                        </div>
                                    )}

                                    {failedUploads.length > 0 && (
                                        <div className="space-y-1 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                                            <p className="font-semibold">Failed uploads:</p>
                                            <ul className="list-disc pl-4">
                                                {failedUploads.map((f, idx) => (
                                                    <li key={`${f.originalName}-${idx}`}>
                                                        <strong>{f.originalName}:</strong> {f.message}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {pendingFiles.length > 0 && (
                                        <ul className="max-h-40 space-y-1.5 overflow-y-auto">
                                            {pendingFiles.map((file, idx) => (
                                                <li
                                                    key={`${file.name}-${idx}`}
                                                    className="flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs"
                                                >
                                                    <span className="truncate text-neutral-200">
                                                        {file.name} ({formatFileSize(file.size)})
                                                    </span>
                                                    <button
                                                        type="button"
                                                        disabled={uploading}
                                                        onClick={() =>
                                                            setPendingFiles((prev) =>
                                                                prev.filter((_, i) => i !== idx)
                                                            )
                                                        }
                                                        className="cursor-pointer p-1 text-neutral-400 hover:text-red-300"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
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
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-neutral-800 px-6 py-3.5">
                            <span className="text-xs text-neutral-400">
                                {activeTab === "library" && multiple
                                    ? `${draftSelection.length} selected`
                                    : `Allowed: ${allowedTypes.join(", ")}`}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={uploading}
                                    onClick={() => setOpen(false)}
                                    className="cursor-pointer rounded-lg border border-neutral-700 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-800 disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                {activeTab === "library" && multiple && (
                                    <button
                                        type="button"
                                        onClick={handleConfirmMultiple}
                                        className="cursor-pointer rounded-lg bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200"
                                    >
                                        Use Selected ({draftSelection.length})
                                    </button>
                                )}
                                {activeTab === "upload" &&
                                    (failedUploads.length > 0 && pendingFiles.length > 0 ? (
                                        <button
                                            type="button"
                                            disabled={uploading}
                                            onClick={() => performUpload(pendingFiles)}
                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 disabled:opacity-50"
                                        >
                                            <RotateCcw className="h-3.5 w-3.5" />
                                            Retry Failed
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={uploading || pendingFiles.length === 0}
                                            onClick={() => performUpload(pendingFiles)}
                                            className="cursor-pointer rounded-lg bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {uploading ? "Uploading…" : "Upload & Select"}
                                        </button>
                                    ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
