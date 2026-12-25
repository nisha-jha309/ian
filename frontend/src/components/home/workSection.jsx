import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowUpRight } from "lucide-react";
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

export default function WorksSection({ section }) {
    const [works, setWorks] = useState([]);

    const heading = section?.content?.heading || "WORKS";
    const ctaLabel = section?.content?.ctaLabel || "VIEW ALL WORK";
    const ctaLink = section?.content?.ctaLink || "/work";
    const sectionItems = Array.isArray(section?.items) ? section.items : null;
    const limit = section?.cmsConfig?.limit || 18;

    useEffect(() => {
        if (section?.isVisible === false) return;

        if (sectionItems) {
            setWorks(
                sectionItems.map((item, idx) => ({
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
            return;
        }

        let cancelled = false;

        axios
            .get(`${API_BASE_URL}/public/works`, {
                params: { page: 1, limit },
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
            });

        return () => {
            cancelled = true;
        };
    }, [section?.isVisible, sectionItems, limit]);

    if (section?.isVisible === false) return null;

    const visibleWorks = works.slice(0, limit);

    return (
        <section className="w-full bg-[#F5F5F5] font-['Outfit',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[80px]">
                {/* Section Heading */}
                <div className="mb-8 text-center sm:mb-10 lg:mb-12">
                    <h2 className="text-[32px] leading-tight font-normal tracking-wide uppercase sm:text-[44px] lg:text-[56px]">
                        {heading}
                    </h2>
                </div>

                {/* Responsive Grid */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12 lg:gap-4">
                    {visibleWorks.map((item) => (
                        <Link
                            key={item.id}
                            to={`/work/${item.slug}`}
                            className={`group relative block aspect-[16/10] w-full overflow-hidden bg-[#222222] sm:aspect-auto sm:h-[220px] lg:h-[240px] xl:h-[280px] 2xl:h-[320px] ${item.span}`}
                        >
                            <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            />

                            {/* Hover Yellow Overlay (Same as WorkGridSection) */}
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#FECC00] px-5 py-4 text-center text-[#111111] opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 sm:px-7">
                                <div className="flex max-w-[92%] translate-y-2 flex-col items-center transition-transform duration-300 ease-out group-hover:translate-y-0">
                                    <h3 className="line-clamp-1 text-xl leading-tight font-medium tracking-wide text-[#111111] uppercase sm:text-2xl xl:text-[28px]">
                                        {item.title}
                                    </h3>

                                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug font-medium tracking-wide text-[#111111] uppercase sm:text-xs xl:text-[13px]">
                                        {item.description}
                                    </p>

                                    <span className="mt-2 line-clamp-1 text-[10px] font-normal tracking-normal text-[#111111]/85 sm:text-[11px] xl:text-xs">
                                        {item.category} · {item.industry}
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

                {/* Bottom CTA Button */}
                <div className="mt-10 flex justify-center sm:mt-12 lg:mt-14">
                    <Link
                        to={ctaLink}
                        className="inline-flex items-center justify-center rounded-full border border-[#111111] bg-[#FECC00] px-7 py-3 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:bg-[#111111] hover:text-[#FECC00] sm:px-8 sm:py-3.5"
                    >
                        {ctaLabel}
                    </Link>
                </div>
            </div>
        </section>
    );
}