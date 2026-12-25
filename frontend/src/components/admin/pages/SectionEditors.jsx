import { Plus, Trash2 } from "lucide-react";
import MediaPicker from "../media/MediaPicker";
import { inputClass, labelClass } from "../CmsUi";

const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

const SERVICE_ICONS = [
    "Lightbulb",
    "Megaphone",
    "MonitorSmartphone",
    "Clapperboard",
    "Store",
    "Signpost",
];

const REASON_ICONS = ["Brain", "Handshake", "Sparkles", "Lightbulb", "Sun"];

function TextField({ label, value, onChange, placeholder = "", required = false }) {
    return (
        <div>
            <label className={labelClass}>
                {label}
                {required ? " *" : ""}
            </label>
            <input
                type="text"
                className={inputClass}
                value={value ?? ""}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}

function TextAreaField({ label, value, onChange, rows = 3, placeholder = "", required = false }) {
    return (
        <div>
            <label className={labelClass}>
                {label}
                {required ? " *" : ""}
            </label>
            <textarea
                rows={rows}
                className={inputClass}
                value={value ?? ""}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}

function MediaField({ label, value, onChange, acceptedTypes = ["image"], defaultFolder = "pages", required = false }) {
    const strVal = typeof value === "string" ? value : "";
    const isId = OBJECT_ID_RE.test(strVal);

    return (
        <div>
            <MediaPicker
                label={`${label}${required ? " *" : ""}`}
                value={isId ? strVal : null}
                onChange={(mediaId) => onChange(mediaId || "")}
                multiple={false}
                acceptedTypes={acceptedTypes}
                defaultFolder={defaultFolder}
            />
            {strVal && !isId && (
                <p className="mt-1 text-xs text-amber-300">
                    Current path: <span className="font-mono break-all">{strVal}</span>
                </p>
            )}
        </div>
    );
}

function StringListEditor({ label, items, onChange, placeholder = "Add item…", addLabel = "Add Item", min = 0 }) {
    const list = Array.isArray(items) ? items : [];
    const updateAt = (idx, val) => {
        const next = [...list];
        next[idx] = val;
        onChange(next);
    };
    const removeAt = (idx) => {
        if (list.length <= min) return;
        onChange(list.filter((_, i) => i !== idx));
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className={labelClass}>{label}</label>
                <button
                    type="button"
                    onClick={() => onChange([...list, ""])}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
                >
                    <Plus className="h-3.5 w-3.5" />
                    {addLabel}
                </button>
            </div>
            <div className="space-y-2">
                {list.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                        <input
                            type="text"
                            className={inputClass}
                            value={item}
                            placeholder={placeholder}
                            onChange={(e) => updateAt(idx, e.target.value)}
                        />
                        <button
                            type="button"
                            disabled={list.length <= min}
                            onClick={() => removeAt(idx)}
                            className="cursor-pointer rounded-md border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                            title="Remove"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ParagraphListEditor({ label, items, onChange, addLabel = "Add Paragraph", min = 1 }) {
    const list = Array.isArray(items) ? items : [];
    const updateAt = (idx, val) => {
        const next = [...list];
        next[idx] = val;
        onChange(next);
    };
    const removeAt = (idx) => {
        if (list.length <= min) return;
        onChange(list.filter((_, i) => i !== idx));
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className={labelClass}>{label}</label>
                <button
                    type="button"
                    onClick={() => onChange([...list, ""])}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
                >
                    <Plus className="h-3.5 w-3.5" />
                    {addLabel}
                </button>
            </div>
            <div className="space-y-2">
                {list.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                        <textarea
                            rows={2}
                            className={inputClass}
                            value={item}
                            onChange={(e) => updateAt(idx, e.target.value)}
                        />
                        <button
                            type="button"
                            disabled={list.length <= min}
                            onClick={() => removeAt(idx)}
                            className="cursor-pointer rounded-md border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                            title="Remove"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Strips backend-added admin preview helper fields (*Url / *Urls) before saving.
 */
export function stripPreviewFields(value) {
    if (Array.isArray(value)) return value.map(stripPreviewFields);
    if (value && typeof value === "object") {
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            if (k.endsWith("Url") && Object.prototype.hasOwnProperty.call(value, k.slice(0, -3))) {
                continue;
            }
            if (k.endsWith("Urls") && Object.prototype.hasOwnProperty.call(value, k.slice(0, -4))) {
                continue;
            }
            out[k] = stripPreviewFields(v);
        }
        return out;
    }
    return value;
}

export default function SectionEditor({ pageKey, sectionKey, content, onChange }) {
    const key = `${pageKey}:${sectionKey}`;
    const c = content || {};
    const set = (field, val) => onChange({ ...c, [field]: val });

    // ==================== 1. HOMEPAGE ====================
    if (key === "home:hero-banner") {
        const slides = Array.isArray(c.slides) ? c.slides : [];
        const updateSlide = (idx, patch) => {
            const next = [...slides];
            next[idx] = { ...next[idx], ...patch };
            set("slides", next);
        };
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Banner Slides</h3>
                    <button
                        type="button"
                        onClick={() =>
                            set("slides", [
                                ...slides,
                                { type: "image", media: "", poster: "", alt: "", highlight: "", subtitle: "" },
                            ])
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add Slide
                    </button>
                </div>
                {slides.map((slide, idx) => (
                    <div key={idx} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-neutral-300">Slide {idx + 1}</span>
                            <button
                                type="button"
                                disabled={slides.length <= 1}
                                onClick={() => set("slides", slides.filter((_, i) => i !== idx))}
                                className="cursor-pointer rounded border border-red-500/30 p-1.5 text-red-300 hover:bg-red-500/15 disabled:opacity-40"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Slide Type</label>
                                <select
                                    className={inputClass}
                                    value={slide.type || "image"}
                                    onChange={(e) => updateSlide(idx, { type: e.target.value })}
                                >
                                    <option value="image">Image</option>
                                    <option value="video">Video</option>
                                </select>
                            </div>
                            <TextField label="Alt Text" value={slide.alt} onChange={(v) => updateSlide(idx, { alt: v })} />
                            <TextField label="Highlight Text" value={slide.highlight} onChange={(v) => updateSlide(idx, { highlight: v })} />
                            <TextField label="Subtitle" value={slide.subtitle} onChange={(v) => updateSlide(idx, { subtitle: v })} />
                        </div>
                        <MediaField
                            label={slide.type === "video" ? "Slide Video" : "Slide Image"}
                            required
                            acceptedTypes={slide.type === "video" ? ["video"] : ["image"]}
                            defaultFolder="home"
                            value={slide.media}
                            onChange={(v) => updateSlide(idx, { media: v })}
                        />
                        {slide.type === "video" && (
                            <MediaField
                                label="Poster Image (optional)"
                                acceptedTypes={["image"]}
                                defaultFolder="home"
                                value={slide.poster}
                                onChange={(v) => updateSlide(idx, { poster: v })}
                            />
                        )}
                    </div>
                ))}
            </div>
        );
    }

    if (key === "home:intro") {
        const inlineMedia = Array.isArray(c.inlineMedia) ? c.inlineMedia : ["", "", ""];
        const updateInline = (idx, val) => {
            const next = [...inlineMedia];
            next[idx] = val;
            set("inlineMedia", next);
        };
        return (
            <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="Word 1" required value={c.word1} onChange={(v) => set("word1", v)} />
                    <TextField label="Word 2" required value={c.word2} onChange={(v) => set("word2", v)} />
                    <TextField label="Word 3" required value={c.word3} onChange={(v) => set("word3", v)} />
                    <TextField label="Word 4" required value={c.word4} onChange={(v) => set("word4", v)} />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                    {[0, 1, 2].map((idx) => (
                        <MediaField
                            key={idx}
                            label={`Inline Image ${idx + 1}`}
                            required
                            defaultFolder="home"
                            value={inlineMedia[idx] || ""}
                            onChange={(v) => updateInline(idx, v)}
                        />
                    ))}
                </div>
                <TextAreaField label="Description" required value={c.description} onChange={(v) => set("description", v)} />
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="CTA Button Label" required value={c.ctaLabel} onChange={(v) => set("ctaLabel", v)} />
                    <TextField label="CTA Link" required value={c.ctaLink} onChange={(v) => set("ctaLink", v)} />
                </div>
            </div>
        );
    }

    if (key === "home:clients") {
        return (
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Heading" required value={c.heading} onChange={(v) => set("heading", v)} />
                <TextField label="Subheading" value={c.subheading} onChange={(v) => set("subheading", v)} />
            </div>
        );
    }

    if (key === "home:works" || key === "home:insights") {
        return (
            <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="Heading" required value={c.heading} onChange={(v) => set("heading", v)} />
                <TextField label="CTA Button Label" required value={c.ctaLabel} onChange={(v) => set("ctaLabel", v)} />
                <TextField label="CTA Link" required value={c.ctaLink} onChange={(v) => set("ctaLink", v)} />
            </div>
        );
    }

    if (key === "home:what-we-do") {
        const services = Array.isArray(c.services) ? c.services : [];
        const products = Array.isArray(c.products) ? c.products : [];
        const updateService = (idx, patch) => {
            const next = [...services];
            next[idx] = { ...next[idx], ...patch };
            set("services", next);
        };
        const updateProduct = (idx, patch) => {
            const next = [...products];
            next[idx] = { ...next[idx], ...patch };
            set("products", next);
        };
        return (
            <div className="space-y-6">
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-white">Part 1: What We Do</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <TextField label="Eyebrow" required value={c.eyebrow} onChange={(v) => set("eyebrow", v)} />
                        <TextField label="CTA Label" required value={c.ctaLabel} onChange={(v) => set("ctaLabel", v)} />
                        <TextField label="CTA Link" required value={c.ctaLink} onChange={(v) => set("ctaLink", v)} />
                    </div>
                    <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                    <TextAreaField label="Description" required rows={2} value={c.description} onChange={(v) => set("description", v)} />
                </div>

                <div className="space-y-3 border-t border-neutral-800 pt-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">Services ({services.length})</h3>
                        <button
                            type="button"
                            onClick={() =>
                                set("services", [...services, { icon: "Lightbulb", title: "", description: "" }])
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
                        >
                            <Plus className="h-3.5 w-3.5" /> Add Service
                        </button>
                    </div>
                    {services.map((svc, idx) => (
                        <div key={idx} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-neutral-400">Service {idx + 1}</span>
                                <button
                                    type="button"
                                    disabled={services.length <= 1}
                                    onClick={() => set("services", services.filter((_, i) => i !== idx))}
                                    className="cursor-pointer rounded border border-red-500/30 p-1 text-red-300 hover:bg-red-500/15 disabled:opacity-40"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>Icon</label>
                                    <select
                                        className={inputClass}
                                        value={svc.icon}
                                        onChange={(e) => updateService(idx, { icon: e.target.value })}
                                    >
                                        {SERVICE_ICONS.map((icon) => (
                                            <option key={icon} value={icon}>{icon}</option>
                                        ))}
                                    </select>
                                </div>
                                <TextField label="Title" required value={svc.title} onChange={(v) => updateService(idx, { title: v })} />
                            </div>
                            <TextAreaField label="Description" required rows={2} value={svc.description} onChange={(v) => updateService(idx, { description: v })} />
                        </div>
                    ))}
                </div>

                <div className="space-y-3 border-t border-neutral-800 pt-4">
                    <h3 className="text-sm font-semibold text-white">Part 2: Products</h3>
                    <TextAreaField label="Products Heading" required rows={2} value={c.productsHeading} onChange={(v) => set("productsHeading", v)} />
                    <TextAreaField label="Products Description" required rows={2} value={c.productsDescription} onChange={(v) => set("productsDescription", v)} />
                    {products.map((prod, idx) => (
                        <div key={idx} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
                            <span className="text-xs font-semibold text-neutral-300">Product {idx + 1}</span>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <TextField label="Heading Line 1" required value={prod.headingLine1} onChange={(v) => updateProduct(idx, { headingLine1: v })} />
                                <TextField label="Heading Line 2" value={prod.headingLine2} onChange={(v) => updateProduct(idx, { headingLine2: v })} />
                                <TextField label="Logo Alt" value={prod.logoAlt} onChange={(v) => updateProduct(idx, { logoAlt: v })} />
                                <TextField label="Button Text" required value={prod.buttonText} onChange={(v) => updateProduct(idx, { buttonText: v })} />
                                <TextField label="Button Link" required value={prod.link} onChange={(v) => updateProduct(idx, { link: v })} />
                            </div>
                            <TextAreaField label="Description" required rows={2} value={prod.description} onChange={(v) => updateProduct(idx, { description: v })} />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <MediaField label="Product Logo" required defaultFolder="home" value={prod.logo} onChange={(v) => updateProduct(idx, { logo: v })} />
                                <MediaField label="Product Image" required defaultFolder="home" value={prod.image} onChange={(v) => updateProduct(idx, { image: v })} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (key === "home:about") {
        const highlights = Array.isArray(c.highlights) ? c.highlights : [];
        const updateHighlight = (idx, patch) => {
            const next = [...highlights];
            next[idx] = { ...next[idx], ...patch };
            set("highlights", next);
        };
        return (
            <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="Eyebrow" required value={c.eyebrow} onChange={(v) => set("eyebrow", v)} />
                    <TextField label="CTA Label" required value={c.ctaLabel} onChange={(v) => set("ctaLabel", v)} />
                </div>
                <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                <TextAreaField label="Italic Quote" rows={2} value={c.italicQuote} onChange={(v) => set("italicQuote", v)} />
                <ParagraphListEditor label="Paragraphs" items={c.paragraphs} onChange={(v) => set("paragraphs", v)} />
                <div className="space-y-2 border-t border-neutral-800 pt-4">
                    <div className="flex items-center justify-between">
                        <label className={labelClass}>Highlights</label>
                        <button
                            type="button"
                            onClick={() => set("highlights", [...highlights, { title: "", subtitle: "" }])}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-200 hover:bg-neutral-800"
                        >
                            <Plus className="h-3.5 w-3.5" /> Add Highlight
                        </button>
                    </div>
                    {highlights.map((h, idx) => (
                        <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                            <input className={inputClass} placeholder="Title" value={h.title} onChange={(e) => updateHighlight(idx, { title: e.target.value })} />
                            <input className={inputClass} placeholder="Subtitle" value={h.subtitle} onChange={(e) => updateHighlight(idx, { subtitle: e.target.value })} />
                            <button
                                type="button"
                                disabled={highlights.length <= 1}
                                onClick={() => set("highlights", highlights.filter((_, i) => i !== idx))}
                                className="cursor-pointer rounded border border-red-500/30 p-2 text-red-300 hover:bg-red-500/15 disabled:opacity-40"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
                <TextField label="CTA Link" required value={c.ctaLink} onChange={(v) => set("ctaLink", v)} />
            </div>
        );
    }

    // ==================== 2. WHAT WE DO ====================
    if (key === "what-we-do:hero") {
        return (
            <div className="space-y-4">
                <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                <TextAreaField label="Subtitle" rows={2} value={c.subtitle} onChange={(v) => set("subtitle", v)} />
                <MediaField label="Background Image" required defaultFolder="what-we-do" value={c.backgroundImage} onChange={(v) => set("backgroundImage", v)} />
                <TextField label="Background Alt Text" value={c.backgroundAlt} onChange={(v) => set("backgroundAlt", v)} />
            </div>
        );
    }

    if (key === "what-we-do:capabilities") {
        const capabilities = Array.isArray(c.capabilities) ? c.capabilities : [];
        const updateCap = (idx, patch) => {
            const next = [...capabilities];
            next[idx] = { ...next[idx], ...patch };
            set("capabilities", next);
        };
        return (
            <div className="space-y-4">
                <TextAreaField label="Left Intro Paragraph" required rows={3} value={c.leftIntro} onChange={(v) => set("leftIntro", v)} />
                <TextAreaField label="Headline" required rows={3} value={c.headline} onChange={(v) => set("headline", v)} />
                <div className="space-y-3 border-t border-neutral-800 pt-4">
                    <h3 className="text-sm font-semibold text-white">Capabilities ({capabilities.length})</h3>
                    {capabilities.map((cap, idx) => (
                        <div key={idx} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
                            <div className="grid gap-3 sm:grid-cols-4">
                                <TextField label="Number" required value={cap.number} onChange={(v) => updateCap(idx, { number: v })} />
                                <div className="sm:col-span-3">
                                    <TextField label="Title" required value={cap.title} onChange={(v) => updateCap(idx, { title: v })} />
                                </div>
                            </div>
                            <TextAreaField label="Description" required rows={2} value={cap.description} onChange={(v) => updateCap(idx, { description: v })} />
                            <StringListEditor
                                label="Bullet Items"
                                items={cap.items}
                                min={1}
                                addLabel="Add Point"
                                onChange={(items) => updateCap(idx, { items })}
                            />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (key === "what-we-do:key-projects") {
        return <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />;
    }

    // ==================== 3. CAREERS ====================
    if (key === "careers:hero") {
        return (
            <div className="space-y-4">
                <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                <MediaField label="Background Image" required defaultFolder="careers" value={c.backgroundImage} onChange={(v) => set("backgroundImage", v)} />
                <TextField label="Background Alt Text" value={c.backgroundAlt} onChange={(v) => set("backgroundAlt", v)} />
            </div>
        );
    }

    if (key === "careers:join-team") {
        return (
            <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                    <TextField label="Highlighted Word (yellow)" value={c.highlightedWord} onChange={(v) => set("highlightedWord", v)} />
                </div>
                <TextField label="Subheading" required value={c.subheading} onChange={(v) => set("subheading", v)} />
                <TextAreaField label="Description" required rows={4} value={c.description} onChange={(v) => set("description", v)} />
                <MediaField label="Section Image" required defaultFolder="careers" value={c.image} onChange={(v) => set("image", v)} />
                <TextField label="Image Alt Text" value={c.imageAlt} onChange={(v) => set("imageAlt", v)} />
            </div>
        );
    }

    if (key === "careers:why-work") {
        const reasons = Array.isArray(c.reasons) ? c.reasons : [];
        const updateReason = (idx, patch) => {
            const next = [...reasons];
            next[idx] = { ...next[idx], ...patch };
            set("reasons", next);
        };
        return (
            <div className="space-y-4">
                <TextField label="Heading" required value={c.heading} onChange={(v) => set("heading", v)} />
                {reasons.map((r, idx) => (
                    <div key={idx} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Icon</label>
                                <select
                                    className={inputClass}
                                    value={r.icon}
                                    onChange={(e) => updateReason(idx, { icon: e.target.value })}
                                >
                                    {REASON_ICONS.map((icon) => (
                                        <option key={icon} value={icon}>{icon}</option>
                                    ))}
                                </select>
                            </div>
                            <TextField label="Title" required value={r.title} onChange={(v) => updateReason(idx, { title: v })} />
                        </div>
                        <TextAreaField label="Description (optional if using bullets)" rows={2} value={r.description} onChange={(v) => updateReason(idx, { description: v })} />
                        <StringListEditor
                            label="Bullet Points (optional)"
                            items={r.bullets}
                            addLabel="Add Bullet"
                            onChange={(bullets) => updateReason(idx, { bullets })}
                        />
                    </div>
                ))}
            </div>
        );
    }

    if (key === "careers:our-people") {
        const gallery = Array.isArray(c.galleryImages) ? c.galleryImages : [];
        const updateImg = (idx, patch) => {
            const next = [...gallery];
            next[idx] = { ...next[idx], ...patch };
            set("galleryImages", next);
        };
        return (
            <div className="space-y-4">
                <TextField label="Heading" required value={c.heading} onChange={(v) => set("heading", v)} />
                <TextAreaField label="Description" required rows={3} value={c.description} onChange={(v) => set("description", v)} />
                <div className="grid gap-4 sm:grid-cols-3">
                    {[0, 1, 2].map((idx) => (
                        <div key={idx} className="space-y-2 rounded-lg border border-neutral-800 bg-neutral-950/60 p-3">
                            <MediaField
                                label={`Gallery Image ${idx + 1}`}
                                required
                                defaultFolder="careers"
                                value={gallery[idx]?.image || ""}
                                onChange={(v) => updateImg(idx, { image: v })}
                            />
                            <TextField
                                label="Alt Text"
                                value={gallery[idx]?.alt || ""}
                                onChange={(v) => updateImg(idx, { alt: v })}
                            />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (key === "careers:open-positions") {
        return (
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Heading" required value={c.heading} onChange={(v) => set("heading", v)} />
                <TextField label="Empty State Message" value={c.emptyMessage} onChange={(v) => set("emptyMessage", v)} />
            </div>
        );
    }

    // ==================== 4. ABOUT ====================
    if (key === "about:story-values") {
        const values = Array.isArray(c.values) ? c.values : [];
        const updateVal = (idx, patch) => {
            const next = [...values];
            next[idx] = { ...next[idx], ...patch };
            set("values", next);
        };
        return (
            <div className="space-y-4">
                <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                <TextAreaField label="Intro Statement" required rows={2} value={c.introStatement} onChange={(v) => set("introStatement", v)} />
                <TextField label="Story Heading" required value={c.storyHeading} onChange={(v) => set("storyHeading", v)} />
                <ParagraphListEditor label="Story Paragraphs" items={c.storyParagraphs} onChange={(v) => set("storyParagraphs", v)} />
                <div className="space-y-3 border-t border-neutral-800 pt-4">
                    <h3 className="text-sm font-semibold text-white">Value Cards ({values.length})</h3>
                    {values.map((val, idx) => (
                        <div key={idx} className="grid gap-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-3 sm:grid-cols-2">
                            <TextAreaField label="Title" required rows={2} value={val.title} onChange={(v) => updateVal(idx, { title: v })} />
                            <TextAreaField label="Description" required rows={2} value={val.description} onChange={(v) => updateVal(idx, { description: v })} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (key === "about:leadership") {
        const leaders = Array.isArray(c.leaders) ? c.leaders : [];
        const updateLeader = (idx, patch) => {
            const next = [...leaders];
            next[idx] = { ...next[idx], ...patch };
            set("leaders", next);
        };
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex-1 pr-4">
                        <TextField label="Heading" required value={c.heading} onChange={(v) => set("heading", v)} />
                    </div>
                    <button
                        type="button"
                        onClick={() => set("leaders", [...leaders, { name: "", role: "", image: "", featured: false }])}
                        className="mt-5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800"
                    >
                        <Plus className="h-3.5 w-3.5" /> Add Leader
                    </button>
                </div>
                {leaders.map((leader, idx) => (
                    <div key={idx} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-neutral-300">Leader {idx + 1}</span>
                            <button
                                type="button"
                                disabled={leaders.length <= 1}
                                onClick={() => set("leaders", leaders.filter((_, i) => i !== idx))}
                                className="cursor-pointer rounded border border-red-500/30 p-1 text-red-300 hover:bg-red-500/15 disabled:opacity-40"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <TextField label="Name" required value={leader.name} onChange={(v) => updateLeader(idx, { name: v })} />
                            <TextField label="Role" required value={leader.role} onChange={(v) => updateLeader(idx, { role: v })} />
                        </div>
                        <label className="flex items-center gap-2 text-xs text-neutral-300">
                            <input
                                type="checkbox"
                                checked={Boolean(leader.featured)}
                                onChange={(e) => updateLeader(idx, { featured: e.target.checked })}
                            />
                            Featured (taller center card)
                        </label>
                        <MediaField label="Leader Photo" required defaultFolder="about" value={leader.image} onChange={(v) => updateLeader(idx, { image: v })} />
                    </div>
                ))}
            </div>
        );
    }

    if (key === "about:awards") {
        return (
            <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                    <TextAreaField label="Subheading" rows={2} value={c.subheading} onChange={(v) => set("subheading", v)} />
                </div>
                <MediaField label="Awards Banner Image" required defaultFolder="about" value={c.bannerImage} onChange={(v) => set("bannerImage", v)} />
                <TextField label="Banner Alt Text" value={c.bannerAlt} onChange={(v) => set("bannerAlt", v)} />
            </div>
        );
    }

    if (key === "about:book") {
        return (
            <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="Eyebrow" required value={c.eyebrow} onChange={(v) => set("eyebrow", v)} />
                    <TextField label="Author Line" value={c.authorLine} onChange={(v) => set("authorLine", v)} />
                </div>
                <TextField label="Book Title" required value={c.title} onChange={(v) => set("title", v)} />
                <MediaField label="Book Cover Image" required defaultFolder="about" value={c.bookImage} onChange={(v) => set("bookImage", v)} />
                <TextField label="Audience Title" value={c.audienceTitle} onChange={(v) => set("audienceTitle", v)} />
                <TextAreaField label="Audience Subtitle" rows={2} value={c.audienceSubtitle} onChange={(v) => set("audienceSubtitle", v)} />
                <TextAreaField label="Lead Statement" rows={2} value={c.leadText} onChange={(v) => set("leadText", v)} />
                <TextAreaField label="Description" rows={3} value={c.description} onChange={(v) => set("description", v)} />
                <StringListEditor label="Book Highlights" items={c.highlights} addLabel="Add Highlight" onChange={(v) => set("highlights", v)} />
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="Author Name" value={c.authorName} onChange={(v) => set("authorName", v)} />
                    <TextField label="Author Role" value={c.authorRole} onChange={(v) => set("authorRole", v)} />
                </div>
                <MediaField label="Author Avatar (optional)" defaultFolder="about" value={c.authorAvatar} onChange={(v) => set("authorAvatar", v)} />
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="CTA Button Label" required value={c.ctaLabel} onChange={(v) => set("ctaLabel", v)} />
                    <TextField label="CTA Link" required value={c.ctaLink} onChange={(v) => set("ctaLink", v)} />
                </div>
            </div>
        );
    }

    // ==================== 5. CONTACT ====================
    if (key === "contact:hero") {
        return (
            <div className="space-y-4">
                <TextAreaField label="Heading" required rows={2} value={c.heading} onChange={(v) => set("heading", v)} />
                <TextField label="Italic Word" value={c.italicWord} onChange={(v) => set("italicWord", v)} />
                <MediaField label="Background Image" required defaultFolder="contact" value={c.backgroundImage} onChange={(v) => set("backgroundImage", v)} />
                <TextField label="Background Alt Text" value={c.backgroundAlt} onChange={(v) => set("backgroundAlt", v)} />
            </div>
        );
    }

    if (key === "contact:contact-form") {
        return (
            <div className="space-y-4">
                <TextField label="Contact Details Heading" required value={c.detailsHeading} onChange={(v) => set("detailsHeading", v)} />
                <StringListEditor label="Address Lines" items={c.addressLines} min={1} addLabel="Add Line" onChange={(v) => set("addressLines", v)} />
                <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="Phone Label" value={c.phoneLabel} onChange={(v) => set("phoneLabel", v)} />
                    <TextField label="Phone Number" required value={c.phoneValue} onChange={(v) => set("phoneValue", v)} />
                    <TextField label="Email Label" value={c.emailLabel} onChange={(v) => set("emailLabel", v)} />
                    <TextField label="Email Address" required value={c.emailValue} onChange={(v) => set("emailValue", v)} />
                    <TextField label="Form Heading" required value={c.formHeading} onChange={(v) => set("formHeading", v)} />
                    <TextField label="Form Heading (Italic Word)" value={c.formHeadingItalic} onChange={(v) => set("formHeadingItalic", v)} />
                </div>
                <StringListEditor label="Inquiry Dropdown Options" items={c.inquiryOptions} min={1} addLabel="Add Option" onChange={(v) => set("inquiryOptions", v)} />
                <TextField label="Submit Button Label" required value={c.submitLabel} onChange={(v) => set("submitLabel", v)} />
            </div>
        );
    }

    if (key === "contact:map") {
        return (
            <div className="space-y-4">
                <TextField label="Map Iframe Title" required value={c.iframeTitle} onChange={(v) => set("iframeTitle", v)} />
                <TextField label="Google Maps Embed URL (https://)" required value={c.embedUrl} onChange={(v) => set("embedUrl", v)} />
            </div>
        );
    }

    return (
        <p className="text-sm text-neutral-400">
            No editor configured for section <code className="text-neutral-200">{key}</code>.
        </p>
    );
}
