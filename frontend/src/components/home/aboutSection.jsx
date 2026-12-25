import { Link } from "react-router-dom";

const defaultHighlights = [
    { title: "25+ YEARS IN", subtitle: "ADVERTISING" },
    { title: "INS-ACCREDITED", subtitle: "AGENCY" },
    { title: "PAN-INDIA", subtitle: "CAPABILITIES" },
    { title: "MULTI-DISCIPLINARY", subtitle: "TEAM" },
];

const defaultParagraphs = [
    "Infinity began with a simple belief: advertising must understand people before it can influence them.",
    "For nearly three decades, we have helped Indian and international brands communicate across audiences, categories, markets and mediums. Our experience spans creative campaigns, media, digital, films, events, rural marketing, production and national execution.",
    "The media landscape has transformed. Our curiosity, accountability and commitment to the work have not.",
];

export default function AboutSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const eyebrow = c.eyebrow || "ABOUT INFINITY";
    const heading = c.heading || "NEARLY THREE\nDECADES IN\nADVERTISING.";
    const italicQuote =
        c.italicQuote ?? "Still Looking for the\nNext Great Idea.";
    const paragraphs =
        Array.isArray(c.paragraphs) && c.paragraphs.length > 0
            ? c.paragraphs
            : defaultParagraphs;
    const highlights =
        Array.isArray(c.highlights) && c.highlights.length > 0
            ? c.highlights
            : defaultHighlights;
    const ctaLabel = c.ctaLabel || "DISCOVER INFINITY";
    const ctaLink = c.ctaLink || "/about";

    return (
        <section className="w-full bg-[#F5F5F5] font-['Inter',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[80px]">
                <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start lg:gap-14 xl:gap-20">
                    {/* Left Column */}
                    <div className="w-full lg:w-[40%]">
                        <p className="mb-3 text-xs font-normal tracking-wider text-[#222222] uppercase sm:text-sm">
                            {eyebrow}
                        </p>

                        <h2 className="whitespace-pre-line text-[36px] leading-[1.08] font-normal tracking-tight uppercase sm:text-[48px] md:text-[54px] lg:text-[48px] xl:text-[62px] 2xl:text-[72px]">
                            {heading}
                        </h2>

                        {italicQuote && (
                            <p className="mt-5 whitespace-pre-line text-[24px] leading-[1.2] font-light italic text-[#111111] sm:mt-6 sm:text-[32px] lg:text-[30px] xl:text-[38px]">
                                {italicQuote}
                            </p>
                        )}
                    </div>

                    {/* Right Column */}
                    <div className="flex w-full flex-col lg:w-[56%] lg:pt-6">
                        {/* Paragraphs (Inter) */}
                        <div className="space-y-5 text-sm leading-relaxed font-normal text-[#333333] sm:text-base lg:text-[15px] xl:text-[17px] xl:leading-[1.65]">
                            {paragraphs.map((text, idx) => (
                                <p key={idx}>{text}</p>
                            ))}
                        </div>

                        {/* Highlights Row (Titillium Web Bold + Outfit Semibold #878787) */}
                        <div className="mt-8 grid grid-cols-2 gap-y-6 sm:mt-10 lg:flex lg:flex-wrap lg:items-center lg:gap-y-4">
                            {highlights.map((item, index) => (
                                <div
                                    key={`${item.title}-${index}`}
                                    className={`flex flex-col pr-4 sm:pr-6 ${index !== 0
                                            ? "lg:border-l lg:border-[#222222] lg:pl-6"
                                            : ""
                                        }`}
                                >
                                    <span className="font-['Titillium_Web',sans-serif] text-sm leading-snug font-bold tracking-tight text-[#111111] uppercase sm:text-base xl:text-[18px]">
                                        {item.title}
                                    </span>
                                    <span className="font-['Outfit',sans-serif] text-sm leading-snug font-semibold text-[#878787] uppercase sm:text-base xl:text-[17px]">
                                        {item.subtitle}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* CTA Button (Outfit Semibold, #FECC00 bg) */}
                        <div className="mt-8 sm:mt-10">
                            <Link
                                to={ctaLink}
                                className="inline-flex items-center justify-center rounded-full border border-[#111111] bg-[#FECC00] px-7 py-3 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:bg-[#111111] hover:text-[#FECC00] sm:px-8 sm:py-3.5"
                            >
                                {ctaLabel}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}