import { useState } from "react";
import { Link } from "react-router-dom";
import keyProject1 from "../../assets/images/whatWeDo/keyProject1.webp"
import keyProject2 from "../../assets/images/whatWeDo/keyProject2.webp"
import keyProject3 from "../../assets/images/whatWeDo/keyProject3.webp"
import keyProject4 from "../../assets/images/whatWeDo/keyProject4.webp"
import keyProject5 from "../../assets/images/whatWeDo/keyProject5.webp"
import keyProject6 from "../../assets/images/whatWeDo/keyProject6.webp"

const categories = ["CAMPAIGNS", "FILMS"];

const projects = [
    // Row 1 (3 equal columns)
    {
        id: 1,
        title: "JCB Heavy Machinery",
        category: "CAMPAIGNS",
        image: keyProject1,
        span: "lg:col-span-4",
    },
    {
        id: 2,
        title: "Corporate Launch Event",
        category: "CAMPAIGNS",
        image: keyProject2,
        span: "lg:col-span-4",
    },
    {
        id: 3,
        title: "300,000 Milestone Campaign",
        category: "CAMPAIGNS",
        image: keyProject3,
        span: "lg:col-span-4",
    },

    // Row 2 (Asymmetric: Wide + Medium + Square)
    {
        id: 4,
        title: "HMD Healthcare",
        category: "FILMS",
        image: keyProject4,
        span: "lg:col-span-5",
    },
    {
        id: 5,
        title: "Surya Campaign",
        category: "FILMS",
        image: keyProject5,
        span: "lg:col-span-4",
    },
    {
        id: 6,
        title: "Gravity Product Showcase",
        category: "CAMPAIGNS",
        image: keyProject6,
        span: "lg:col-span-3",
    },
];

export default function KeyProjectsSection() {
    const [activeCategory, setActiveCategory] = useState("ALL");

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
                    <h2 className="text-[32px] leading-[1.08] font-normal tracking-wide uppercase sm:text-[44px] lg:text-[56px]">
                        KEY
                        <br />
                        PROJECTS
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
                            to={`/work/${project.id}`}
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