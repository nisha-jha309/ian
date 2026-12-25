import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const KEY_PROJECT_SPANS = [
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-5",
    "lg:col-span-4",
    "lg:col-span-3",
];

export default function KeyProjectsSection({ section }) {
    const [projects, setProjects] = useState([]);
    const [activeCategory, setActiveCategory] = useState("ALL");

    const heading = section?.content?.heading || "KEY\nPROJECTS";
    const sectionItems = Array.isArray(section?.items) ? section.items : null;
    const limit = section?.cmsConfig?.limit || 50;

    useEffect(() => {
        if (section?.isVisible === false) return;

        if (sectionItems) {
            setProjects(
                sectionItems.map((item, idx) => ({
                    id: item._id || item.slug,
                    slug: item.slug || "",
                    title: item.title || "",
                    category: (item.category || "").toUpperCase(),
                    image: resolveMediaUrl(item.image),
                    span: KEY_PROJECT_SPANS[idx % KEY_PROJECT_SPANS.length],
                }))
            );
            return;
        }

        let cancelled = false;

        axios
            .get(`${API_BASE_URL}/public/works`, {
                params: { page: 1, limit, isKeyProject: true },
            })
            .then(({ data }) => {
                if (cancelled) return;
                const items = Array.isArray(data?.items) ? data.items : [];
                setProjects(
                    items.map((item, idx) => ({
                        id: item._id || item.slug,
                        slug: item.slug || "",
                        title: item.title || "",
                        category: (item.category || "").toUpperCase(),
                        image: resolveMediaUrl(item.image),
                        span: KEY_PROJECT_SPANS[idx % KEY_PROJECT_SPANS.length],
                    }))
                );
            })
            .catch(() => {
                if (!cancelled) setProjects([]);
            });

        return () => {
            cancelled = true;
        };
    }, [section?.isVisible, sectionItems, limit]);

    const categories = useMemo(() => {
        const dynamic = [...new Set(projects.map((p) => p.category).filter(Boolean))];
        return dynamic.length > 0 ? dynamic : ["CAMPAIGNS", "FILMS"];
    }, [projects]);

    if (section?.isVisible === false) return null;

    const filteredProjects =
        activeCategory === "ALL"
            ? projects
            : projects.filter((project) => project.category === activeCategory);

    return (
        <section className="w-full bg-[#F5F5F5] font-['Outfit',sans-serif] text-[#111111]">
            {/* Desktop: px-[80px] py-[80px] | Responsive on smaller devices */}
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-[80px] lg:py-[80px]">
                {/* Header & Category Pills */}
                <div className="mb-8 flex flex-col items-center text-center sm:mb-10 lg:mb-12">
                    <h2 className="whitespace-pre-line text-[32px] leading-[1.08] font-normal tracking-wide uppercase sm:text-[44px] lg:text-[56px]">
                        {heading}
                    </h2>

                    {/* Filter Pills */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-5">
                        {categories.map((cat) => {
                            const isActive = activeCategory === cat;
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() =>
                                        setActiveCategory(isActive ? "ALL" : cat)
                                    }
                                    className={`cursor-pointer rounded-full px-4 py-1.5 text-[10px] font-medium tracking-wider uppercase transition-colors duration-200 sm:px-5 sm:text-xs ${isActive
                                        ? "bg-[#FECC00] text-[#111111]"
                                        : "bg-[#111111] text-white hover:bg-[#FECC00] hover:text-[#111111]"
                                        }`}
                                >
                                    {cat}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Responsive Bento Grid */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12 lg:gap-4">
                    {filteredProjects.map((project) => (
                        <Link
                            key={project.id}
                            to={`/work/${project.slug}`}
                            className={`group relative block aspect-[16/10] w-full overflow-hidden bg-[#222222] sm:aspect-auto sm:h-[220px] lg:h-[260px] xl:h-[310px] 2xl:h-[350px] ${activeCategory === "ALL" ? project.span : "lg:col-span-4"
                                }`}
                        >
                            <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            />

                            {/* Subtle Hover Overlay */}
                            <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/25" />
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}