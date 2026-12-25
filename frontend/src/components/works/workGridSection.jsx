import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const BENTO_SPANS = [
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-6",
    "lg:col-span-4",
    "lg:col-span-2",
    "lg:col-span-4",
    "lg:col-span-6",
    "lg:col-span-2",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
];

const DEFAULT_CATEGORIES = [
    "Campaigns",
    "Films",
    "Brand & Creative",
    "Digital",
    "Other",
];

export default function WorkGridSection() {
    const [works, setWorks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("All Categories");
    const [selectedIndustry, setSelectedIndustry] = useState("All Industries");
    const [visibleCount, setVisibleCount] = useState(18);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

        axios
            .get(`${API_BASE_URL}/public/works`, {
                params: { page: 1, limit: 50 },
            })
            .then(({ data }) => {
                if (cancelled) return;
                const items = Array.isArray(data?.items) ? data.items : [];
                setWorks(
                    items.map((item, idx) => ({
                        id: item._id || item.slug,
                        slug: item.slug || "",
                        title: item.title || "",
                        description: item.description || "",
                        category: item.category || "",
                        industry: item.industry || "",
                        image: resolveMediaUrl(item.image),
                        span: BENTO_SPANS[idx % BENTO_SPANS.length],
                    }))
                );
            })
            .catch(() => {
                if (!cancelled) setWorks([]);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const categories = useMemo(() => {
        const dynamic = works.map((w) => w.category).filter(Boolean);
        return ["All Categories", ...new Set([...DEFAULT_CATEGORIES, ...dynamic])];
    }, [works]);

    const industries = useMemo(() => {
        const dynamic = works.map((w) => w.industry).filter(Boolean);
        return ["All Industries", ...new Set(dynamic)];
    }, [works]);

    const isFiltered =
        selectedCategory !== "All Categories" ||
        selectedIndustry !== "All Industries";

    const filteredWorks = works.filter((item) => {
        const matchCategory =
            selectedCategory === "All Categories" ||
            item.category === selectedCategory;
        const matchIndustry =
            selectedIndustry === "All Industries" ||
            item.industry === selectedIndustry;
        return matchCategory && matchIndustry;
    });

    const visibleWorks = filteredWorks.slice(0, visibleCount);
    const hasMore = visibleCount < filteredWorks.length;

    return (
        <section className="w-full bg-white font-['Outfit',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-[80px] lg:py-20">
                {/* Centered Header & 2 Dark Filter Pills */}
                <div className="mb-8 flex flex-col items-center text-center sm:mb-10 lg:mb-12">
                    <h1 className="text-[36px] leading-none font-normal tracking-wide text-[#111111] uppercase sm:text-[48px] lg:text-[60px]">
                        WORKS
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:mt-5">
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                aria-label="Filter by category"
                                className="cursor-pointer appearance-none rounded-full bg-[#111111] py-1.5 pr-8 pl-4 text-[11px] font-medium tracking-wider text-white uppercase outline-none transition-colors duration-200 hover:bg-[#FECC00] hover:text-[#111111] sm:text-xs"
                            >
                                {categories.map((cat) => (
                                    <option
                                        key={cat}
                                        value={cat}
                                        className="bg-[#111111] text-white"
                                    >
                                        {cat}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-current" />
                        </div>

                        <div className="relative">
                            <select
                                value={selectedIndustry}
                                onChange={(e) => setSelectedIndustry(e.target.value)}
                                aria-label="Filter by industry"
                                className="cursor-pointer appearance-none rounded-full bg-[#111111] py-1.5 pr-8 pl-4 text-[11px] font-medium tracking-wider text-white uppercase outline-none transition-colors duration-200 hover:bg-[#FECC00] hover:text-[#111111] sm:text-xs"
                            >
                                {industries.map((ind) => (
                                    <option
                                        key={ind}
                                        value={ind}
                                        className="bg-[#111111] text-white"
                                    >
                                        {ind}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-current" />
                        </div>
                    </div>
                </div>

                {/* 12-Column Responsive Bento Grid */}
                {visibleWorks.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-12 lg:gap-4">
                        {visibleWorks.map((work) => (
                            <Link
                                key={work.id}
                                to={`/work/${work.slug}`}
                                className={`group relative block aspect-[16/10] w-full overflow-hidden bg-[#1A1A1A] sm:aspect-auto sm:h-[210px] md:h-[230px] lg:h-[220px] xl:h-[270px] 2xl:h-[310px] ${isFiltered ? "lg:col-span-4" : work.span
                                    }`}
                            >
                                {/* Base Image */}
                                <img
                                    src={work.image}
                                    alt={work.title}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                />

                                {/* Hover Yellow Overlay (Reference Style) */}
                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#FECC00] px-5 py-4 text-center text-[#111111] opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 sm:px-7">
                                    <div className="flex max-w-[92%] translate-y-2 flex-col items-center transition-transform duration-300 ease-out group-hover:translate-y-0">
                                        <h2 className="line-clamp-1 text-xl leading-tight font-medium tracking-wide text-[#111111] uppercase sm:text-2xl xl:text-[28px]">
                                            {work.title}
                                        </h2>

                                        <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug font-medium tracking-wide text-[#111111] uppercase sm:text-xs xl:text-[13px]">
                                            {work.description}
                                        </p>

                                        <span className="mt-2 line-clamp-1 text-[10px] font-normal tracking-normal text-[#111111]/85 sm:text-[11px] xl:text-xs">
                                            {work.category} · {work.industry}
                                        </span>

                                        <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-[10px] font-semibold tracking-wider text-[#FECC00] uppercase transition-transform duration-200 group-hover:scale-105 sm:text-[11px]">
                                            View Work
                                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : loading ? (
                    <div className="py-16 text-center text-sm text-[#555555]">
                        Loading works…
                    </div>
                ) : (
                    <div className="py-16 text-center text-sm text-[#555555]">
                        No projects match the selected filters.
                    </div>
                )}

                {/* Bottom Yellow Pill Button */}
                <div className="mt-10 flex justify-center sm:mt-12 lg:mt-14">
                    <button
                        type="button"
                        onClick={() =>
                            hasMore
                                ? setVisibleCount((prev) => prev + 18)
                                : (setSelectedCategory("All Categories"),
                                    setSelectedIndustry("All Industries"))
                        }
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#111111] bg-[#FECC00] px-7 py-2.5 text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:bg-[#111111] hover:text-[#FECC00] sm:px-8 sm:py-3"
                    >
                        VIEW ALL WORK
                    </button>
                </div>
            </div>
        </section>
    );
}