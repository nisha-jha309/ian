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

export default function InsightsSection({ section }) {
    const [insights, setInsights] = useState([]);

    const heading = section?.content?.heading || "INSIGHTS";
    const ctaLabel = section?.content?.ctaLabel || "VIEW ALL INSIGHTS";
    const ctaLink = section?.content?.ctaLink || "/insights";
    const sectionItems = Array.isArray(section?.items) ? section.items : null;
    const limit = section?.cmsConfig?.limit || 3;

    useEffect(() => {
        if (section?.isVisible === false) return;

        if (sectionItems) {
            setInsights(sectionItems.map(mapInsight));
            return;
        }

        let cancelled = false;

        axios
            .get(`${API_BASE_URL}/public/insights`, {
                params: { page: 1, limit, sortBy: "displayOrder", sortOrder: "asc" },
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
    }, [section?.isVisible, sectionItems, limit]);

    if (section?.isVisible === false) return null;

    const visiblePosts = insights.slice(0, limit);
    const featuredPost = visiblePosts[0];
    const secondaryPosts = visiblePosts.slice(1);

    if (!featuredPost) return null;

    return (
        <section className="w-full bg-[#111111] font-['Outfit',sans-serif] text-white">
            {/* Desktop: pt-[140px] px-[40px] pb-[80px] | Responsive on smaller devices */}
            <div className="mx-auto w-full max-w-[1820px] px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-16 lg:px-[40px] lg:pt-[140px] lg:pb-[80px]">
                <div className="flex flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-10 xl:gap-14">
                    {/* Left Side: Vertical INSIGHTS Title on Desktop, Horizontal on Mobile */}
                    <div className="flex shrink-0 items-center lg:items-start lg:justify-center">
                        <h2 className="text-[40px] leading-none font-semibold tracking-[0.06em] text-white uppercase sm:text-[56px] lg:text-[96px] lg:[writing-mode:vertical-rl] lg:rotate-180 xl:text-[120px] 2xl:text-[138px]">
                            {heading}
                        </h2>
                    </div>

                    {/* Right Side: Cards */}
                    <div className="flex w-full flex-1 flex-col gap-5 sm:gap-6">
                        {/* Top Featured Card */}
                        <Link
                            to={`/insights/${featuredPost.slug}`}
                            className="group grid grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#1E1E1E] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#FECC00]/60 hover:bg-[#242424] hover:shadow-[0_14px_35px_rgba(254,204,0,0.08)] lg:grid-cols-12"
                        >
                            <div className="relative aspect-[16/10] w-full overflow-hidden lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[300px] xl:min-h-[340px]">
                                <img
                                    src={featuredPost.image}
                                    alt={featuredPost.title}
                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
                            </div>

                            <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6 lg:p-8 xl:p-10">
                                <div>
                                    <div className="flex items-start justify-between gap-4">
                                        <h3 className="text-lg leading-snug font-semibold text-white uppercase transition-colors duration-200 group-hover:text-[#FECC00] sm:text-xl xl:text-2xl">
                                            {featuredPost.title}
                                        </h3>
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-[#FECC00] group-hover:bg-[#FECC00] group-hover:text-[#111111]">
                                            <ArrowUpRight
                                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                                strokeWidth={2}
                                            />
                                        </span>
                                    </div>

                                    <p className="mt-3 text-[11px] font-light tracking-wider text-white/50 uppercase sm:text-xs">
                                        CATEGORIES: {featuredPost.category}
                                    </p>

                                    <p className="mt-1 text-xs font-light text-white/70 sm:text-sm">
                                        {featuredPost.date}
                                        <span className="mx-2 text-white/30">|</span>
                                        {featuredPost.readTime}
                                        <span className="mx-2 text-white/30">|</span>
                                        {featuredPost.author}
                                    </p>

                                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed font-light text-white/75 transition-colors duration-200 group-hover:text-white/90 sm:mt-5 sm:text-[15px]">
                                        {featuredPost.excerpt}
                                    </p>
                                </div>
                            </div>
                        </Link>

                        {/* Bottom 2 Cards Grid */}
                        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
                            {secondaryPosts.map((post) => (
                                <Link
                                    key={post.id}
                                    to={`/insights/${post.slug}`}
                                    className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1E1E1E] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#FECC00]/60 hover:bg-[#242424] hover:shadow-[0_14px_35px_rgba(254,204,0,0.08)]"
                                >
                                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                                        <img
                                            src={post.image}
                                            alt={post.title}
                                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
                                    </div>

                                    <div className="flex flex-1 flex-col p-5 sm:p-7 xl:p-8">
                                        <div className="flex items-start justify-between gap-4">
                                            <h3 className="text-base leading-snug font-semibold text-white uppercase transition-colors duration-200 group-hover:text-[#FECC00] sm:text-lg xl:text-xl">
                                                {post.title}
                                            </h3>
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-[#FECC00] group-hover:bg-[#FECC00] group-hover:text-[#111111]">
                                                <ArrowUpRight
                                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                                    strokeWidth={2}
                                                />
                                            </span>
                                        </div>

                                        <p className="mt-3 text-[11px] font-light tracking-wider text-white/50 uppercase sm:text-xs">
                                            CATEGORIES: {post.category}
                                        </p>

                                        <p className="mt-1 text-xs font-light text-white/70 sm:text-sm">
                                            {post.date}
                                            <span className="mx-2 text-white/30">|</span>
                                            {post.readTime}
                                            <span className="mx-2 text-white/30">|</span>
                                            {post.author}
                                        </p>

                                        <p className="mt-4 line-clamp-3 text-sm leading-relaxed font-light text-white/75 transition-colors duration-200 group-hover:text-white/90 sm:mt-5 sm:text-[15px]">
                                            {post.excerpt}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom CTA Button */}
                <div className="mt-10 flex justify-center sm:mt-12 lg:mt-14">
                    <Link
                        to={ctaLink}
                        className="inline-flex items-center justify-center rounded-full border border-white/70 px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FECC00] hover:bg-[#FECC00] hover:text-[#111111] sm:px-8 sm:py-3.5"
                    >
                        {ctaLabel}
                    </Link>
                </div>
            </div>
        </section>
    );
}