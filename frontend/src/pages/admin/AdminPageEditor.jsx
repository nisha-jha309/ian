import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    AlertCircle,
    CheckCircle2,
    Eye,
    EyeOff,
    Loader2,
    Save,
} from "lucide-react";
import { adminCmsApi } from "../../api/adminApi";
import SectionEditor, {
    stripPreviewFields,
} from "../../components/admin/pages/SectionEditors";
import CmsConfigEditor from "../../components/admin/pages/CmsConfigEditor";

export default function AdminPageEditor() {
    const { pageKey } = useParams();

    const [page, setPage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [activeSectionKey, setActiveSectionKey] = useState("");
    const [draftContent, setDraftContent] = useState({});
    const [draftCmsConfig, setDraftCmsConfig] = useState(null);

    const [saving, setSaving] = useState(false);
    const [saveFeedback, setSaveFeedback] = useState("");
    const [saveError, setSaveError] = useState("");

    const [togglingKey, setTogglingKey] = useState(null);
    const [visibilityFeedback, setVisibilityFeedback] = useState("");
    const [visibilityError, setVisibilityError] = useState("");

    const loadPage = useCallback(async () => {
        setLoading(true);
        setLoadError("");
        try {
            const { data } = await adminCmsApi.pages.getByKey(pageKey);
            const loadedPage = data?.data || null;
            setPage(loadedPage);
            const firstSection = loadedPage?.sections?.[0];
            if (firstSection) {
                setActiveSectionKey((prev) =>
                    loadedPage.sections.some((s) => s.sectionKey === prev)
                        ? prev
                        : firstSection.sectionKey
                );
            }
        } catch (err) {
            setLoadError(
                err.response?.data?.message || "Failed to load page details."
            );
        } finally {
            setLoading(false);
        }
    }, [pageKey]);

    useEffect(() => {
        loadPage();
    }, [loadPage]);

    const activeSection =
        page?.sections?.find((s) => s.sectionKey === activeSectionKey) || null;

    useEffect(() => {
        if (!activeSection) return;
        setDraftContent(
            structuredClone(stripPreviewFields(activeSection.content || {}))
        );
        setDraftCmsConfig(
            activeSection.cmsConfig
                ? structuredClone(activeSection.cmsConfig)
                : null
        );
        setSaveFeedback("");
        setSaveError("");
    }, [activeSection?.sectionKey, activeSection?.updatedAt]);

    const handleToggleVisibility = async (section) => {
        const previousVisible = section.isVisible !== false;
        const nextVisible = !previousVisible;

        setTogglingKey(section.sectionKey);
        setVisibilityFeedback("");
        setVisibilityError("");

        // Optimistically update UI so toggle feels responsive; revert on failure.
        setPage((prev) => {
            if (!prev) return prev;
            return {
                ...prev,
                sections: prev.sections.map((s) =>
                    s.sectionKey === section.sectionKey
                        ? { ...s, isVisible: nextVisible }
                        : s
                ),
            };
        });

        try {
            const { data } = await adminCmsApi.pages.updateVisibility(
                pageKey,
                section.sectionKey,
                nextVisible
            );
            const savedSection = data?.data;
            const actualVisible =
                savedSection?.isVisible !== undefined
                    ? savedSection.isVisible !== false
                    : nextVisible;

            setPage((prev) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    sections: prev.sections.map((s) =>
                        s.sectionKey === section.sectionKey
                            ? {
                                  ...s,
                                  isVisible: actualVisible,
                                  updatedAt:
                                      savedSection?.updatedAt || s.updatedAt,
                              }
                            : s
                    ),
                };
            });

            setVisibilityFeedback(
                `"${section.label}" is now ${
                    actualVisible ? "visible" : "hidden"
                } on the live website.`
            );
        } catch (err) {
            // Revert UI strictly to the actual saved visibility state.
            setPage((prev) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    sections: prev.sections.map((s) =>
                        s.sectionKey === section.sectionKey
                            ? { ...s, isVisible: previousVisible }
                            : s
                    ),
                };
            });
            setVisibilityError(
                err.response?.data?.message ||
                    `Failed to update visibility for "${section.label}". Reverted to saved state.`
            );
        } finally {
            setTogglingKey(null);
        }
    };

    const handleSaveSection = async (e) => {
        e.preventDefault();
        if (!activeSection) return;

        setSaving(true);
        setSaveFeedback("");
        setSaveError("");

        const payload = {
            content: stripPreviewFields(draftContent),
        };
        if (
            activeSection.type === "reusable-cms-managed" &&
            draftCmsConfig
        ) {
            payload.cmsConfig = {
                module: draftCmsConfig.module,
                selectionMode: draftCmsConfig.selectionMode,
                limit: Number(draftCmsConfig.limit),
                selectedIds: Array.isArray(draftCmsConfig.selectedIds)
                    ? draftCmsConfig.selectedIds
                    : [],
            };
        }

        try {
            const { data } = await adminCmsApi.pages.updateSection(
                pageKey,
                activeSection.sectionKey,
                payload
            );
            const savedSection = data?.data;
            if (savedSection) {
                setPage((prev) => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        sections: prev.sections.map((s) =>
                            s.sectionKey === activeSection.sectionKey
                                ? savedSection
                                : s
                        ),
                    };
                });
            }
            setSaveFeedback(
                `"${activeSection.label}" saved — changes are live on the website.`
            );
        } catch (err) {
            setSaveError(
                err.response?.data?.message ||
                    "Failed to save section changes."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="rounded-xl border border-neutral-800 bg-neutral-900 py-14 text-center text-sm text-neutral-400">
                Loading page editor…
            </div>
        );
    }

    if (loadError || !page) {
        return (
            <div className="space-y-4">
                <Link
                    to="/admin/pages"
                    className="inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Pages
                </Link>
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{loadError || "Page not found."}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <Link
                        to="/admin/pages"
                        className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Pages
                    </Link>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            {page.title}
                        </h1>
                        <span className="rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-0.5 font-mono text-xs text-neutral-300">
                            {page.route}
                        </span>
                    </div>
                    <p className="mt-1 text-sm text-neutral-400">
                        Sections are displayed in their exact website order. Saving updates the live page immediately.
                    </p>
                </div>
            </div>

            {visibilityFeedback && (
                <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{visibilityFeedback}</span>
                </div>
            )}

            {visibilityError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{visibilityError}</span>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Left: Ordered Section List */}
                <aside className="space-y-2 lg:col-span-4">
                    <h2 className="px-1 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                        Page Sections ({page.sections.length})
                    </h2>
                    <div className="space-y-2">
                        {page.sections.map((section) => {
                            const isSelected =
                                section.sectionKey === activeSectionKey;
                            const isVisible = section.isVisible !== false;
                            const isToggling =
                                togglingKey === section.sectionKey;
                            const isCmsLinked =
                                section.type === "reusable-cms-managed";

                            return (
                                <div
                                    key={section.sectionKey}
                                    className={`rounded-xl border p-3 transition ${
                                        isSelected
                                            ? "border-neutral-400 bg-neutral-800/90"
                                            : "border-neutral-800 bg-neutral-900 hover:border-neutral-700"
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveSectionKey(
                                                    section.sectionKey
                                                )
                                            }
                                            className="flex flex-1 cursor-pointer flex-col items-start text-left"
                                        >
                                            <span className="text-xs text-neutral-500">
                                                {String(section.order).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </span>
                                            <span className="text-sm font-semibold text-white">
                                                {section.label}
                                            </span>
                                            <span
                                                className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase ${
                                                    isCmsLinked
                                                        ? "border-sky-500/30 bg-sky-500/15 text-sky-300"
                                                        : "border-neutral-600/40 bg-neutral-700/40 text-neutral-300"
                                                }`}
                                            >
                                                {isCmsLinked
                                                    ? "CMS Linked"
                                                    : "Page Managed"}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={isToggling}
                                            onClick={() =>
                                                handleToggleVisibility(section)
                                            }
                                            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60 ${
                                                isVisible
                                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                                                    : "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                                            }`}
                                            title={
                                                isVisible
                                                    ? "Click to hide section"
                                                    : "Click to show section"
                                            }
                                        >
                                            {isToggling ? (
                                                <>
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    Updating…
                                                </>
                                            ) : isVisible ? (
                                                <>
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Visible
                                                </>
                                            ) : (
                                                <>
                                                    <EyeOff className="h-3.5 w-3.5" />
                                                    Hidden
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </aside>

                {/* Right: Active Section Editor */}
                <section className="lg:col-span-8">
                    {activeSection ? (
                        <form
                            onSubmit={handleSaveSection}
                            className="space-y-6 rounded-xl border border-neutral-800 bg-neutral-900 p-6"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-800 pb-4">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">
                                        {activeSection.label}
                                    </h2>
                                    <p className="mt-0.5 text-xs text-neutral-400">
                                        Key:{" "}
                                        <span className="font-mono text-neutral-300">
                                            {activeSection.sectionKey}
                                        </span>
                                        {activeSection.updatedAt
                                            ? ` • Last updated ${new Date(
                                                  activeSection.updatedAt
                                              ).toLocaleString()}`
                                            : ""}
                                    </p>
                                </div>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                        activeSection.isVisible !== false
                                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                                            : "border-amber-500/30 bg-amber-500/15 text-amber-300"
                                    }`}
                                >
                                    {activeSection.isVisible !== false
                                        ? "Visible"
                                        : "Hidden"}
                                </span>
                            </div>

                            {saveFeedback && (
                                <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-200">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{saveFeedback}</span>
                                </div>
                            )}

                            {saveError && (
                                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{saveError}</span>
                                </div>
                            )}

                            <SectionEditor
                                pageKey={page.pageKey}
                                sectionKey={activeSection.sectionKey}
                                content={draftContent}
                                onChange={setDraftContent}
                            />

                            {activeSection.type === "reusable-cms-managed" &&
                                draftCmsConfig && (
                                    <CmsConfigEditor
                                        cmsConfig={draftCmsConfig}
                                        onChange={setDraftCmsConfig}
                                    />
                                )}

                            <div className="flex items-center justify-end gap-3 border-t border-neutral-800 pt-4">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-5 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:cursor-wait disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Saving…
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-10 text-center text-sm text-neutral-400">
                            Select a section to edit.
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
