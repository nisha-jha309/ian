import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowUpRight } from "lucide-react";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function formatInsightDate(value) {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function mapInsight(item) {
    const content = Array.isArray(item?.content) ? item.content : [];
    return {
        id: item?._id || item?.slug,
        slug: item?.slug || "",
        title: item?.title || "",
        category: item?.category || "",
        date: formatInsightDate(item?.publishedAt || item?.createdAt),
        readTime: item?.readTime || "",
        author: item?.author || "",
        image: resolveMediaUrl(item?.coverImage),
        excerpt: item?.excerpt || content[0] || "",
    };
}

export default function Insights() {
    const [insights, setInsights] = useState([]);
    const [visibleCount, setVisibleCount] = useState(6);

    useEffect(() => {
        let cancelled = false;

        axios
            .get(`${API_BASE_URL}/public/insights`, {
                params: { page: 1, limit: 50, sortBy: "displayOrder", sortOrder: "asc" },
            })
            .then(({ data }) => {
                if (cancelled) return;
                const items = Array.isArray(data?.items) ? data.items : [];
                setInsights(items.map(mapInsight));
            })
            .catch(() => {
                if (!cancelled) setInsights([]);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const visiblePosts = insights.slice(0, visibleCount);
    const hasMore = visibleCount < insights.length;

    // Group posts into alternating 3-card bento blocks
    const blocks = [];
    for (let i = 0; i < visiblePosts.length; i += 3) {
        blocks.push(visiblePosts.slice(i, i + 3));
    }

    return (
        <main className="w-full bg-[#111111] font-['Outfit',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-20 md:px-8 lg:px-10 lg:pb-24">
                {/* Giant Yellow INSIGHTS Header */}
                <header className="mb-8 sm:mb-10 lg:mb-12">
                    <h1 className="text-[52px] leading-none font-semibold tracking-tight text-[#FECC00] uppercase sm:text-[84px] md:text-[108px] lg:text-[136px] xl:text-[164px]">
                        INSIGHTS
                    </h1>
                </header>

                {/* Alternating Bento Blocks */}
                <div className="flex flex-col gap-5 sm:gap-6">
                    {blocks.map((block, blockIndex) => {
                        const isEvenBlock = blockIndex % 2 === 0;

                        // Even block: [Tall Left] + [2 Stacked Right]
                        // Odd block:  [2 Stacked Left] + [Tall Right]
                        const tallPost = isEvenBlock ? block[0] : block[2];
                        const stackedPosts = isEvenBlock
                            ? block.slice(1, 3)
                            : block.slice(0, 2);

                        return (
                            <div
                                key={blockIndex}
                                className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12"
                            >
                                {/* Tall Vertical Card */}
                                {tallPost && (
                                    <div
                                        className={`lg:col-span-4 ${isEvenBlock ? "lg:order-1" : "lg:order-2"
                                            }`}
                                    >
                                        <VerticalInsightCard post={tallPost} />
                                    </div>
                                )}

                                {/* 2 Stacked Horizontal Cards */}
                                {stackedPosts.length > 0 && (
                                    <div
                                        className={`flex flex-col gap-5 sm:gap-6 lg:col-span-8 ${isEvenBlock ? "lg:order-2" : "lg:order-1"
                                            }`}
                                    >
                                        {stackedPosts.map((post) => (
                                            <HorizontalInsightCard key={post.id} post={post} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom CTA Button */}
                <div className="mt-10 flex justify-center sm:mt-12 lg:mt-16">
                    <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 6)}
                        disabled={!hasMore}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-white/70 px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FECC00] hover:bg-[#FECC00] hover:text-[#111111] disabled:cursor-default disabled:opacity-60 sm:px-8 sm:py-3.5"
                    >
                        {hasMore ? "SEE MORE NEWS" : "ALL INSIGHTS LOADED"}
                    </button>
                </div>
            </div>
        </main>
    );
}

function VerticalInsightCard({ post }) {
    return (
        <Link
            to={`/insights/${post.slug}`}
            className="group grid h-full grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#1E1E1E] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#FECC00]/60 hover:bg-[#242424] hover:shadow-[0_14px_35px_rgba(254,204,0,0.08)] md:grid-cols-12 lg:flex lg:flex-col"
        >
            <div className="relative aspect-[16/10] w-full overflow-hidden md:col-span-5 md:aspect-auto md:h-full lg:aspect-[16/11] lg:h-auto lg:shrink-0">
                <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6 md:col-span-7 xl:p-7">
                <div className="flex items-start justify-between gap-3">
                    <h2 className="line-clamp-2 text-base leading-snug font-semibold text-white uppercase transition-colors duration-200 group-hover:text-[#FECC00] sm:text-lg xl:text-xl">
                        {post.title}
                    </h2>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-[#FECC00] group-hover:bg-[#FECC00] group-hover:text-[#111111]">
                        <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={2}
                        />
                    </span>
                </div>

                <p className="mt-3 text-[11px] font-light tracking-wider text-white/50 uppercase">
                    CATEGORIES: {post.category}
                </p>

                <p className="mt-1 text-xs font-light text-white/70">
                    {post.date}
                    <span className="mx-2 text-white/30">|</span>
                    {post.readTime}
                    <span className="mx-2 text-white/30">|</span>
                    {post.author}
                </p>

                <p className="mt-4 line-clamp-4 text-xs leading-relaxed font-light text-white/75 transition-colors duration-200 group-hover:text-white/90 sm:text-sm">
                    {post.excerpt}
                </p>
            </div>
        </Link>
    );
}

function HorizontalInsightCard({ post }) {
    return (
        <Link
            to={`/insights/${post.slug}`}
            className="group grid flex-1 grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#1E1E1E] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#FECC00]/60 hover:bg-[#242424] hover:shadow-[0_14px_35px_rgba(254,204,0,0.08)] md:grid-cols-12"
        >
            <div className="relative aspect-[16/10] w-full overflow-hidden md:col-span-5 md:aspect-auto md:h-full lg:col-span-6 lg:min-h-[230px] xl:min-h-[260px]">
                <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
            </div>

            <div className="flex flex-col justify-center p-5 sm:p-6 md:col-span-7 lg:col-span-6 xl:p-7">
                <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base leading-snug font-semibold text-white uppercase transition-colors duration-200 group-hover:text-[#FECC00] sm:text-lg xl:text-xl">
                        {post.title}
                    </h2>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-[#FECC00] group-hover:bg-[#FECC00] group-hover:text-[#111111]">
                        <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={2}
                        />
                    </span>
                </div>

                <p className="mt-3 text-[11px] font-light tracking-wider text-white/50 uppercase">
                    CATEGORIES: {post.category}
                </p>

                <p className="mt-1 text-xs font-light text-white/70">
                    {post.date}
                    <span className="mx-2 text-white/30">|</span>
                    {post.readTime}
                    <span className="mx-2 text-white/30">|</span>
                    {post.author}
                </p>

                <p className="mt-4 line-clamp-3 text-xs leading-relaxed font-light text-white/75 transition-colors duration-200 group-hover:text-white/90 sm:text-sm">
                    {post.excerpt}
                </p>
            </div>
        </Link>
    );
}