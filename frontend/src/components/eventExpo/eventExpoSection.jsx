import React from "react";

const EventExpoSection = ({ event }) => {
    const { title, images, summary } = event;
    const hasDetails = summary?.details && summary.details.length > 0;
    const hasResults = summary?.results && summary.results.length > 0;

    return (
        <section className="w-full bg-[#f4f4f4] text-black overflow-hidden">
            {/* Event Header Title */}
            <div className="max-w-6xl mx-auto px-4 py-10 md:py-14 text-center">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-light tracking-wider uppercase whitespace-pre-line leading-tight text-neutral-900">
                    {title}
                </h2>
            </div>

            {/* Stacked Images (Single full-width images, including pre-merged collage images) */}
            <div className="w-full flex flex-col">
                {images.map((img, index) => (
                    <div
                        key={index}
                        className={`w-full ${img.wrapperClass ? img.wrapperClass : ""}`}
                    >
                        <img
                            src={img.src}
                            alt={img.alt}
                            loading="lazy"
                            className="w-full h-auto block object-cover max-w-[1440px] mx-auto"
                        />
                    </div>
                ))}
            </div>

            {/* Executive Summary Section */}
            {(hasDetails || hasResults) && (
                <div className="w-full">
                    {/* Light Title Strip */}
                    <div className="bg-[#f4f4f4] py-8 md:py-12 px-4 text-center">
                        <h3 className="text-xl sm:text-2xl md:text-3xl font-light tracking-widest uppercase text-neutral-900 leading-snug">
                            EXECUTIVE
                            <br />
                            SUMMARY
                        </h3>
                    </div>

                    {/* Dark Summary Cards Container */}
                    <div className="bg-[#0a0a0a] text-white py-10 md:py-14 px-4 sm:px-6">
                        <div className="max-w-4xl mx-auto flex flex-col gap-4 md:gap-5">
                            {/* Dynamic Detail Rows (Brief, Solution, Branding Rights, etc.) */}
                            {hasDetails &&
                                summary.details.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="border border-neutral-800 bg-[#111111] rounded-md px-5 py-5 md:px-8 md:py-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8"
                                    >
                                        <div className="sm:w-1/3 md:w-1/4 shrink-0">
                                            <span className="text-lg md:text-xl font-normal text-neutral-100 whitespace-pre-line leading-tight">
                                                {item.label}
                                            </span>
                                        </div>
                                        <div className="sm:w-2/3 md:w-3/4">
                                            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                                                {item.text}
                                            </p>
                                        </div>
                                    </div>
                                ))}

                            {/* Dynamic Results Row */}
                            {hasResults && (
                                <div className="border border-neutral-800 bg-[#111111] rounded-md px-5 py-5 md:px-8 md:py-6 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
                                    <div className="sm:w-1/3 md:w-1/4 shrink-0">
                                        <span className="text-lg md:text-xl font-normal text-neutral-100">
                                            Results
                                        </span>
                                    </div>
                                    <div className="sm:w-2/3 md:w-3/4 grid grid-cols-2 sm:grid-cols-3 gap-6 md:gap-8">
                                        {summary.results.map((stat, idx) => (
                                            <div key={idx} className="flex flex-col">
                                                <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#facc15] leading-none">
                                                    {stat.value}
                                                </span>
                                                <span className="text-[11px] sm:text-xs text-neutral-400 uppercase tracking-wide mt-1.5">
                                                    {stat.label}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default EventExpoSection;