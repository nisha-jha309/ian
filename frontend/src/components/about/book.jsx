const defaultBookHighlights = [
    "An insider look at how brands build lasting consumer trust across digital, print, retail and experiential touchpoints.",
    "Proven frameworks from 25+ years of building Indian and global brands.",
    "Real-world case studies from across India—from metros to emerging markets.",
    "Bridging strategy and execution.",
];

import book from "../../assets/images/about/book.webp";
import bookOwner from "../../assets/images/about/leadership2.webp"
import { resolveCmsMedia } from "../../hooks/usePublicPage";

export default function BookSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const eyebrow = c.eyebrow || "OUR BOOK";
    const title = c.title || "WHY NOBODY CARES FOR YOUR BRAND";
    const authorLine = c.authorLine ?? "AJAY ADLAKHA | AVAILABLE NOW";
    const bookImage = resolveCmsMedia(c.bookImage, book);
    const audienceTitle = c.audienceTitle ?? "Brand Conscious Entrepreneurs";
    const audienceSubtitle =
        c.audienceSubtitle ??
        "A practical guide for founders and marketers building meaningful brands in competitive markets.";
    const leadText =
        c.leadText ??
        "We don't approach adaptation from a production-only mindset. We come from the world of brand.";
    const description =
        c.description ??
        "This book distills decades of real-world advertising experience into actionable principles—helping you cut through noise, earn attention, and build a brand people genuinely care about.";
    const bookHighlights =
        Array.isArray(c.highlights) && c.highlights.length > 0
            ? c.highlights
            : defaultBookHighlights;
    const authorName = c.authorName ?? "AJAY ADLAKHA";
    const authorRole =
        c.authorRole ?? "Managing Director, Infinity Advertising Network";
    const authorAvatar = resolveCmsMedia(c.authorAvatar, bookOwner);
    const ctaLabel = c.ctaLabel || "BUY NOW";
    const ctaLink = c.ctaLink || "#buy-now";

    return (
        <section className="w-full bg-[#181818] font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-24 xl:px-[100px]">
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
                    {/* Left: Book Mockup Image */}
                    <div className="flex justify-center lg:col-span-5">
                        <img
                            src={bookImage}
                            alt={title}
                            className="w-full max-w-[340px] object-contain sm:max-w-[420px] lg:max-w-full"
                        />
                    </div>

                    {/* Right: Book Details */}
                    <div className="flex flex-col lg:col-span-7">
                        <span className="font-['Outfit',sans-serif] text-[11px] font-medium tracking-widest text-white/60 uppercase sm:text-xs">
                            {eyebrow}
                        </span>

                        <h2 className="mt-2 font-['Outfit',sans-serif] text-[26px] leading-tight font-semibold tracking-tight text-white uppercase sm:text-[34px] lg:text-[40px] xl:text-[46px]">
                            {title}
                        </h2>

                        {authorLine && (
                            <div className="mt-3 w-fit border-b border-[#FECC00]/60 pb-2 text-[11px] tracking-wider text-white/60 uppercase sm:text-xs">
                                {authorLine}
                            </div>
                        )}

                        <div className="mt-5">
                            {audienceTitle && (
                                <h3 className="font-['Outfit',sans-serif] text-sm font-semibold text-white sm:text-base">
                                    {audienceTitle}
                                </h3>
                            )}
                            {audienceSubtitle && (
                                <p className="mt-1 text-xs font-light text-white/65 sm:text-sm">
                                    {audienceSubtitle}
                                </p>
                            )}
                        </div>

                        <div className="mt-6">
                            {leadText && (
                                <p className="font-['Outfit',sans-serif] text-base leading-snug font-normal text-white/90 sm:text-lg lg:text-xl">
                                    {leadText}
                                </p>
                            )}
                            {description && (
                                <p className="mt-2.5 text-xs leading-relaxed font-light text-white/65 sm:text-sm">
                                    {description}
                                </p>
                            )}
                        </div>

                        {/* 2x2 Feature Boxes */}
                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                            {bookHighlights.map((text, index) => (
                                <div
                                    key={index}
                                    className="rounded-lg border border-white/10 bg-[#252525] p-4 text-xs leading-relaxed font-light text-white/80 sm:text-[13px]"
                                >
                                    {text}
                                </div>
                            ))}
                        </div>

                        {/* Author Mini Row */}
                        {(authorName || authorRole) && (
                            <div className="mt-7 flex items-center gap-3.5">
                                <img
                                    src={authorAvatar}
                                    alt={authorName || "Author"}
                                    className="h-11 w-11 shrink-0 rounded-full object-cover object-top"
                                />
                                <div>
                                    {authorName && (
                                        <p className="font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-white uppercase sm:text-sm">
                                            {authorName}
                                        </p>
                                    )}
                                    {authorRole && (
                                        <p className="text-[11px] font-light text-white/60 sm:text-xs">
                                            {authorRole}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* CTA Buttons */}
                        <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
                            <a
                                href={ctaLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center rounded-full bg-[#FECC00] px-7 py-2.5 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:bg-white sm:px-8 sm:py-3"
                            >
                                {ctaLabel}
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}