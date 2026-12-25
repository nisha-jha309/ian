import { Link } from "react-router-dom";
import intro1 from "../../assets/images/home/intro/intro1.webp"
import intro2 from "../../assets/images/home/intro/intro2.webp"
import intro3 from "../../assets/images/home/intro/intro3.webp"
import { resolveCmsMedia } from "../../hooks/usePublicPage";

export default function IntroSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const word1 = c.word1 || "IDEAS";
    const word2 = c.word2 || "THAT";
    const word3 = c.word3 || "MOVE BRANDS";
    const word4 = c.word4 || "FORWARD";
    const mediaList = Array.isArray(c.inlineMedia) ? c.inlineMedia : [];
    const img1 = resolveCmsMedia(mediaList[0], intro1);
    const img2 = resolveCmsMedia(mediaList[1], intro2);
    const img3 = resolveCmsMedia(mediaList[2], intro3);
    const description =
        c.description ||
        "Infinity is an independent advertising agency bringing strategy, creativity, media and execution together to help brands make a greater impact across India.";
    const ctaLabel = c.ctaLabel || "VIEW OUR WORK";
    const ctaLink = c.ctaLink || "/work";

    return (
        <section className="w-full bg-white font-['Outfit',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[80px]">
                <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start lg:gap-12 xl:gap-16">
                    {/* Left Side: Headline + Inline Media (Outfit Semibold) */}
                    <div className="flex w-full flex-col gap-3 sm:gap-4 lg:w-[64%] lg:gap-5">
                        {/* Line 1: IDEAS [img] THAT */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4 lg:flex-nowrap lg:gap-x-5">
                            <span className="text-[36px] leading-none font-semibold tracking-tight uppercase sm:text-[52px] md:text-[64px] lg:text-[58px] xl:text-[74px] 2xl:text-[88px]">
                                {word1}
                            </span>

                            <div className="h-[34px] w-[96px] shrink-0 overflow-hidden rounded-[8px] sm:h-[48px] sm:w-[150px] md:h-[58px] md:w-[190px] lg:h-[54px] lg:w-[170px] xl:h-[68px] xl:w-[220px] 2xl:h-[78px] 2xl:w-[260px]">
                                {/* Replace src with your actual image or video */}
                                <img
                                    src={img1}
                                    alt="Creative campaign"
                                    className="h-full w-full object-cover"
                                />
                            </div>

                            <span className="text-[36px] leading-none font-semibold tracking-tight uppercase sm:text-[52px] md:text-[64px] lg:text-[58px] xl:text-[74px] 2xl:text-[88px]">
                                {word2}
                            </span>
                        </div>

                        {/* Line 2: [img] MOVE BRANDS */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4 lg:flex-nowrap lg:gap-x-5">
                            <div className="h-[34px] w-[72px] shrink-0 overflow-hidden rounded-[8px] sm:h-[48px] sm:w-[110px] md:h-[58px] md:w-[135px] lg:h-[54px] lg:w-[125px] xl:h-[68px] xl:w-[155px] 2xl:h-[78px] 2xl:w-[180px]">
                                <img
                                    src={img2}
                                    alt="Brand storytelling"
                                    className="h-full w-full object-cover"
                                />
                            </div>

                            <span className="text-[36px] leading-none font-semibold tracking-tight uppercase sm:text-[52px] md:text-[64px] lg:text-[58px] xl:text-[74px] 2xl:text-[88px]">
                                {word3}
                            </span>
                        </div>

                        {/* Line 3: FORWARD [img] */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4 lg:flex-nowrap lg:gap-x-5">
                            <span className="text-[36px] leading-none font-semibold tracking-tight uppercase sm:text-[52px] md:text-[64px] lg:text-[58px] xl:text-[74px] 2xl:text-[88px]">
                                {word4}
                            </span>

                            <div className="h-[34px] w-[110px] shrink-0 overflow-hidden rounded-[8px] sm:h-[48px] sm:w-[170px] md:h-[58px] md:w-[220px] lg:h-[54px] lg:w-[195px] xl:h-[68px] xl:w-[250px] 2xl:h-[78px] 2xl:w-[300px]">
                                <img
                                    src={img3}
                                    alt="Advertising film"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Description (Outfit Light) + CTA Button (Outfit Semibold) */}
                    <div className="flex w-full flex-col items-start lg:w-[32%] lg:pt-2">
                        <p className="max-w-[440px] text-base leading-relaxed font-light text-[#111111] sm:text-lg lg:text-[19px] xl:text-[22px] xl:leading-[1.55]">
                            {description}
                        </p>

                        <Link
                            to={ctaLink}
                            className="mt-6 inline-flex items-center justify-center rounded-full border border-[#111111] px-6 py-2.5 text-[11px] font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:border-[#FECC00] hover:bg-[#FECC00] sm:mt-8 sm:px-7 sm:py-3 sm:text-xs"
                        >
                            {ctaLabel}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}