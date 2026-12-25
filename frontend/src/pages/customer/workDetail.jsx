import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Play, X, ArrowLeft, Building2, Compass, Users } from "lucide-react";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const highlightIcons = [Building2, Compass, Users];

function mapWorkDetail(item) {
    if (!item) return null;

    const highlights = Array.isArray(item.highlights)
        ? item.highlights.map((h) => ({
            label: h.title || h.label || "",
            value: h.description || h.value || "",
        }))
        : [];

    const details = Array.isArray(item.summaryPoints)
        ? item.summaryPoints.map((p) => ({
            heading: p.title || p.heading || "",
            text: p.description || p.text || "",
        }))
        : [];

    const eventBanners = Array.isArray(item.eventBanners)
        ? item.eventBanners
            .filter(Boolean)
            .map((url, idx) => ({
                id: `${item._id || item.slug}-banner-${idx}`,
                image: resolveMediaUrl(url),
                alt: `${item.title} Event Banner ${idx + 1}`,
            }))
        : [];

    const posters = Array.isArray(item.posters)
        ? item.posters
            .filter(Boolean)
            .map((url, idx) => ({
                id: `${item._id || item.slug}-poster-${idx}`,
                image: resolveMediaUrl(url),
                alt: `${item.title} Poster ${idx + 1}`,
            }))
        : [];

    const testimonial =
        typeof item.testimonial === "string" && item.testimonial.trim()
            ? { quote: item.testimonial.trim(), author: "", role: "" }
            : item.testimonial && typeof item.testimonial === "object" && item.testimonial.quote
                ? item.testimonial
                : null;

    return {
        id: item._id || item.slug,
        slug: item.slug || "",
        title: item.title || "",
        description: item.description || "",
        category: item.category || "",
        industry: item.industry || "",
        image: resolveMediaUrl(item.image),
        heroImage: resolveMediaUrl(item.image),
        heroVideo: item.video ? resolveMediaUrl(item.video) : "",
        executiveSummary: item.description || "",
        featuredVisual: item.featuredVisual ? resolveMediaUrl(item.featuredVisual) : "",
        highlights: highlights.length > 0 ? highlights : null,
        details: details.length > 0 ? details : null,
        eventBanners,
        posters,
        results: item.result || "",
        testimonial,
    };
}

export default function WorkDetail() {
    const { slug } = useParams();
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [work, setWork] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        window.scrollTo(0, 0);
        setIsVideoOpen(false);
        let cancelled = false;
        setLoading(true);

        axios
            .get(`${API_BASE_URL}/public/works/${encodeURIComponent(slug || "")}`)
            .then(({ data }) => {
                if (cancelled) return;
                setWork(mapWorkDetail(data?.data));
            })
            .catch(() => {
                if (!cancelled) setWork(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setIsVideoOpen(false);
        };
        if (isVideoOpen) {
            document.body.style.overflow = "hidden";
            window.addEventListener("keydown", handleKeyDown);
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isVideoOpen]);

    if (loading) {
        return (
            <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F5F5F5] px-4 text-center font-['Outfit',sans-serif]">
                <p className="text-sm text-[#555555]">Loading project…</p>
            </main>
        );
    }

    if (!work) {
        return (
            <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F5F5F5] px-4 text-center font-['Outfit',sans-serif]">
                <h1 className="text-2xl font-semibold text-[#111111] sm:text-3xl">
                    Project Not Found
                </h1>
                <Link
                    to="/work"
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#FECC00] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-[#FECC00]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Works
                </Link>
            </main>
        );
    }

    // Default fallbacks agar kisi project me optional fields abhi fill nahi hui hain
    const highlights = work.highlights || [
        { label: "INDUSTRY", value: work.industry || "Consumer Brand" },
        { label: "CAMPAIGN FOCUS", value: work.category || "Integrated Campaign" },
        { label: "AUDIENCE", value: "Pan-India Consumers & Retail Markets" },
    ];

    const caseStudyBlocks = work.details || [
        { heading: "The\nChallenge", text: work.description },
        {
            heading: "The\nInsight",
            text: "Understanding real audience behavior across metros and regional markets to craft communication that feels genuinely relatable.",
        },
        {
            heading: "The\nIdea",
            text: "Building a unified, memorable creative platform designed to stand out across television, outdoor, retail, and digital.",
        },
        {
            heading: "What\nWe Did",
            text: "Executed an end-to-end rollout spanning brand films, event banners, retail posters, and high-frequency digital adaptations.",
        },
    ];

    return (
        <>
            <main className="w-full overflow-x-hidden bg-[#F5F5F5] font-['Inter',sans-serif] text-[#111111]">
                {/* ================= 1. TOP TITLE + FULL-WIDTH HERO VIDEO ================= */}
                <section className="w-full bg-[#F5F5F5]">
                    <div className="mx-auto w-full max-w-[1820px] px-4 py-6 text-center sm:px-6 sm:py-8 lg:py-10">
                        <h1 className="font-['Outfit',sans-serif] text-xl font-medium tracking-wider text-[#111111] uppercase sm:text-2xl md:text-3xl lg:text-[34px]">
                            {work.title}
                        </h1>
                    </div>

                    <div className="group relative aspect-[16/9] w-full overflow-hidden bg-[#111111] sm:aspect-[16/8.2]">
                        <img
                            src={work.heroImage || work.image}
                            alt={work.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/25" />

                        {work.heroVideo && (
                            <button
                                type="button"
                                onClick={() => setIsVideoOpen(true)}
                                aria-label="Play campaign film"
                                className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#FECC00] text-[#111111] shadow-xl transition-transform duration-300 hover:scale-110 sm:h-16 sm:w-16 lg:h-[72px] lg:w-[72px]"
                            >
                                <Play className="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6 lg:h-7 lg:w-7" />
                            </button>
                        )}
                    </div>
                </section>

                {/* ================= 2. EXECUTIVE SUMMARY (DARK SECTION) ================= */}
                <section className="mt-4 w-full bg-[#111111] text-white sm:mt-6">
                    <div className="mx-auto w-full max-w-[1040px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                        {/* Centered Heading + Intro */}
                        <div className="mx-auto max-w-[700px] text-center">
                            <h2 className="font-['Outfit',sans-serif] text-[28px] leading-[1.12] font-light tracking-wide text-white uppercase sm:text-[38px] lg:text-[46px]">
                                EXECUTIVE
                                <br />
                                SUMMARY
                            </h2>
                            <p className="mt-4 text-xs leading-relaxed font-light text-white/75 sm:mt-5 sm:text-sm lg:text-[15px]">
                                {work.executiveSummary || work.description}
                            </p>
                        </div>

                        {/* 3 Yellow Info Cards with Icons (3 cols + 6 cols + 3 cols) */}
                        <div className="mt-10 grid grid-cols-1 gap-3.5 sm:mt-12 sm:grid-cols-12 sm:gap-4">
                            {highlights.map((item, idx) => {
                                const Icon = highlightIcons[idx % highlightIcons.length];
                                return (
                                    <div
                                        key={item.label}
                                        className={`flex flex-col rounded-md bg-[#FECC00] p-4 text-[#111111] sm:p-5 ${idx === 1 ? "sm:col-span-6" : "sm:col-span-3"
                                            }`}
                                    >
                                        <Icon className="mb-2.5 h-5 w-5 text-[#111111]" strokeWidth={1.7} />
                                        <span className="font-['Outfit',sans-serif] text-[11px] font-semibold tracking-wider text-[#111111] uppercase sm:text-xs">
                                            {item.label}
                                        </span>
                                        <p className="mt-1.5 text-[11px] leading-relaxed font-normal text-[#111111]/85 sm:text-xs">
                                            {item.value}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* 4 Bordered Case Study Cards (The Challenge, The Insight, The Idea, What We Did) */}
                        <div className="mt-8 flex flex-col gap-4 sm:mt-10 sm:gap-5">
                            {caseStudyBlocks.map((block) => (
                                <div
                                    key={block.heading}
                                    className="grid grid-cols-1 items-start gap-3 rounded-lg border border-white/15 bg-[#151515]/60 px-5 py-6 transition-colors duration-200 hover:border-white/30 sm:grid-cols-12 sm:gap-8 sm:px-8 sm:py-8"
                                >
                                    <div className="sm:col-span-4">
                                        <h3 className="whitespace-pre-line font-['Outfit',sans-serif] text-xl leading-tight font-light text-white sm:text-2xl lg:text-[28px]">
                                            {block.heading}
                                        </h3>
                                    </div>
                                    <div className="sm:col-span-8">
                                        <p className="text-xs leading-relaxed font-light text-white/75 sm:text-sm lg:text-[15px] lg:leading-[1.7]">
                                            {block.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ================= 3. FULL-WIDTH FEATURED CAMPAIGN KEY VISUAL ================= */}
                {work.featuredVisual && (
                    <section className="w-full bg-white py-6 sm:py-8 lg:py-10">
                        <div className="mx-auto w-full max-w-[1820px] px-3 sm:px-6 lg:px-10">
                            <div className="w-full overflow-hidden bg-white shadow-xs">
                                <img
                                    src={work.featuredVisual}
                                    alt={`${work.title} Key Visual`}
                                    loading="lazy"
                                    className="w-full object-cover"
                                />
                            </div>
                        </div>
                    </section>
                )}

                {/* ================= 4. EVENT BANNERS (3 STACKED FRAMED BANNERS) ================= */}
                {work.eventBanners?.length > 0 && (
                    <section className="w-full bg-[#F5F5F5] pt-10 pb-6 sm:pt-14 sm:pb-8 lg:pt-16">
                        <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10">
                            <h2 className="mb-6 text-center font-['Outfit',sans-serif] text-lg font-medium tracking-wider text-[#111111] uppercase sm:mb-8 sm:text-2xl lg:text-[26px]">
                                EVENT BANNERS
                            </h2>

                            <div className="flex flex-col gap-5 sm:gap-7 lg:gap-9">
                                {work.eventBanners.map((banner) => (
                                    <div
                                        key={banner.id}
                                        className="overflow-hidden bg-white p-2 shadow-xs sm:p-3.5 lg:p-5"
                                    >
                                        <img
                                            src={banner.image}
                                            alt={banner.alt || "Event Banner"}
                                            loading="lazy"
                                            className="w-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* ================= 5. POSTERS (3-COLUMN PORTRAIT GRID) ================= */}
                {work.posters?.length > 0 && (
                    <section className="w-full bg-[#F5F5F5] py-10 sm:py-14 lg:py-16">
                        <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10">
                            <h2 className="mb-6 text-center font-['Outfit',sans-serif] text-lg font-medium tracking-wider text-[#111111] uppercase sm:mb-8 sm:text-2xl lg:text-[26px]">
                                POSTERS
                            </h2>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6 lg:gap-7">
                                {work.posters.map((poster) => (
                                    <div
                                        key={poster.id}
                                        className="overflow-hidden bg-white p-2 shadow-xs transition-transform duration-300 hover:-translate-y-1 sm:p-3"
                                    >
                                        <img
                                            src={poster.image}
                                            alt={poster.alt || "Campaign Poster"}
                                            loading="lazy"
                                            className="aspect-[3/4] w-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* ================= 6. RESULTS SECTION ================= */}
                {work.results && (
                    <section className="w-full bg-[#F5F5F5] pt-6 pb-14 sm:pt-8 sm:pb-20 lg:pb-24">
                        <div className="mx-auto w-full max-w-[820px] px-4 text-center sm:px-6">
                            <h2 className="font-['Outfit',sans-serif] text-lg font-medium tracking-wider text-[#111111] uppercase sm:text-2xl lg:text-[26px]">
                                RESULTS
                            </h2>
                            <p className="mt-4 text-xs leading-relaxed font-normal text-[#444444] sm:mt-5 sm:text-sm lg:text-[15px] lg:leading-[1.75]">
                                {work.results}
                            </p>
                        </div>
                    </section>
                )}

                {/* ================= 7. TESTIMONIAL SECTION (DARK BAND) ================= */}
                {work.testimonial && (
                    <section className="w-full bg-[#222222] text-white">
                        <div className="mx-auto w-full max-w-[860px] px-4 py-12 text-center sm:px-6 sm:py-16 lg:py-20">
                            <h2 className="font-['Outfit',sans-serif] text-lg font-medium tracking-wider text-white uppercase sm:text-2xl lg:text-[26px]">
                                TESTIMONIAL
                            </h2>

                            <blockquote className="mt-5 text-xs leading-relaxed font-light text-white/80 italic sm:mt-6 sm:text-sm lg:text-[15px] lg:leading-[1.8]">
                                “{work.testimonial.quote}”
                            </blockquote>

                            {(work.testimonial.author || work.testimonial.role) && (
                                <div className="mt-5 sm:mt-6">
                                    {work.testimonial.author && (
                                        <p className="font-['Outfit',sans-serif] text-xs font-medium text-white sm:text-sm">
                                            {work.testimonial.author}
                                        </p>
                                    )}
                                    {work.testimonial.role && (
                                        <p className="mt-0.5 text-[11px] font-light text-white/60 sm:text-xs">
                                            {work.testimonial.role}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </main>

            {/* Fullscreen Video Modal */}
            {isVideoOpen && work.heroVideo && (
                <div
                    onClick={() => setIsVideoOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
                >
                    <button
                        type="button"
                        onClick={() => setIsVideoOpen(false)}
                        aria-label="Close video"
                        className="absolute top-5 right-5 cursor-pointer rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-[#FECC00] hover:text-[#111111]"
                    >
                        <X className="h-6 w-6" />
                    </button>

                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-5xl overflow-hidden rounded-xl bg-black shadow-2xl"
                    >
                        <video
                            src={work.heroVideo}
                            controls
                            autoPlay
                            className="aspect-video w-full"
                        />
                    </div>
                </div>
            )}
        </>
    );
}