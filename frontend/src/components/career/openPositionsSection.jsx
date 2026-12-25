import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const departments = [
    "All",
    "Client Partnership",
    "Creative",
    "Managed Services",
    "Program Delivery",
    "Strategy",
    "Talent",
    "Technology & Data",
];

export default function OpenPositionsSection({ section }) {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDept, setSelectedDept] = useState("All");

    const heading = section?.content?.heading || "YOUR NEXT JOB.";
    const emptyMessage =
        section?.content?.emptyMessage ||
        "No open roles right now. Check back soon!";
    const sectionItems = Array.isArray(section?.items) ? section.items : null;
    const limit = section?.cmsConfig?.limit || 50;

    useEffect(() => {
        if (section?.isVisible === false) return;

        if (sectionItems) {
            setJobs(
                sectionItems.map((item) => ({
                    id: item._id || item.slug,
                    slug: item.slug || "",
                    title: item.title || "",
                    department: item.department || "",
                    applicationStatus: item.applicationStatus || "open",
                }))
            );
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);

        axios
            .get(`${API_BASE_URL}/public/jobs`, {
                params: { page: 1, limit, sortBy: "displayOrder", sortOrder: "asc" },
            })
            .then(({ data }) => {
                if (cancelled) return;
                const items = Array.isArray(data?.items) ? data.items : [];
                setJobs(
                    items.map((item) => ({
                        id: item._id || item.slug,
                        slug: item.slug || "",
                        title: item.title || "",
                        department: item.department || "",
                        applicationStatus: item.applicationStatus || "open",
                    }))
                );
            })
            .catch(() => {
                if (!cancelled) setJobs([]);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [section?.isVisible, sectionItems, limit]);

    if (section?.isVisible === false) return null;

    const filteredJobs =
        selectedDept === "All"
            ? jobs
            : jobs.filter((job) => job.department === selectedDept);

    return (
        <section className="w-full bg-white font-['Inter',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-[90px] xl:px-[80px]">
                {/* Header + Role Count */}
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <h2 className="font-['Outfit',sans-serif] text-[34px] leading-none font-semibold tracking-tight uppercase sm:text-[50px] lg:text-[64px]">
                        {heading}
                    </h2>
                    <span className="text-xs font-medium text-[#FECC00] sm:text-sm">
                        {filteredJobs.length} {filteredJobs.length === 1 ? "role" : "roles"}
                    </span>
                </div>

                {/* Filter Pills */}
                <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-8 sm:gap-2.5">
                    {departments.map((dept) => {
                        const isActive = selectedDept === dept;
                        return (
                            <button
                                key={dept}
                                type="button"
                                onClick={() => setSelectedDept(dept)}
                                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 sm:px-5 sm:py-2 ${isActive
                                    ? "bg-[#111111] text-white"
                                    : "bg-[#F3F3F3] text-[#444444] hover:bg-[#FECC00] hover:text-[#111111]"
                                    }`}
                            >
                                {dept}
                            </button>
                        );
                    })}
                </div>

                {/* Job Cards List */}
                <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:gap-4">
                    {loading ? (
                        <div className="rounded-xl bg-[#F5F3EE] px-6 py-10 text-center text-sm text-[#666666]">
                            Loading open roles…
                        </div>
                    ) : filteredJobs.length > 0 ? (
                        filteredJobs.map((job) => (
                            <div
                                key={job.id}
                                className="group flex flex-col justify-between gap-4 rounded-xl bg-[#F5F3EE] px-5 py-5 transition-all duration-200 hover:bg-[#EFECE4] sm:flex-row sm:items-center sm:px-7 sm:py-6 lg:px-8"
                            >
                                <div>
                                    <h3 className="font-['Outfit',sans-serif] text-lg font-medium text-[#111111] sm:text-xl lg:text-2xl">
                                        {job.title}
                                    </h3>
                                    <p className="mt-1 text-xs font-normal text-[#666666] sm:text-sm">
                                        {job.department}
                                    </p>
                                </div>

                                {job.applicationStatus === "closed" ? (
                                    <span className="inline-flex w-fit shrink-0 items-center font-['Outfit',sans-serif] text-xs font-semibold text-[#888888] sm:text-sm">
                                        Closed
                                    </span>
                                ) : (
                                    <Link
                                        to={`/careers/apply/${job.slug}`}
                                        className="inline-flex w-fit shrink-0 items-center font-['Outfit',sans-serif] text-xs font-semibold text-[#111111] underline underline-offset-4 transition-colors duration-200 group-hover:text-[#B89300] sm:text-sm"
                                    >
                                        Apply Now
                                    </Link>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="rounded-xl bg-[#F5F3EE] px-6 py-10 text-center text-sm text-[#666666]">
                            {selectedDept === "All"
                                ? emptyMessage
                                : `No open roles in ${selectedDept} right now. Check back soon!`}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}