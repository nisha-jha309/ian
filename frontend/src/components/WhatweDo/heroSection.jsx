import aboutHero from "../../assets/images/whatWeDo/Awards hero.webp"
import { resolveCmsMedia } from "../../hooks/usePublicPage";

export default function HeroSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const bgSrc = resolveCmsMedia(c.backgroundImage, aboutHero);
    const bgAlt = c.backgroundAlt || "Abstract dark waves background";
    const heading = c.heading || "EVERYTHING A BRAND NEEDS\nTO MOVE FORWARD";
    const subtitle =
        c.subtitle ??
        "Strategy, creativity, media and execution connected through one accountable agency team.";

    return (
        <section className="relative flex h-[calc(100svh-64px)] w-full items-center justify-center overflow-hidden bg-[#111111] font-['Outfit',sans-serif] sm:h-[calc(100svh-72px)] lg:h-[calc(100svh-80px)]">
            {/* Background Image (Agar animated wave video ho toh <img> ko <video> se replace kar sakte ho) */}
            <img
                src={bgSrc}
                alt={bgAlt}
                className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Subtle Dark Overlay for Text Readability */}
            <div className="absolute inset-0 bg-black/60" />

            {/* Centered Content */}
            <div className="relative z-10 mx-auto w-full max-w-[1820px] px-4 text-center sm:px-6 lg:px-8">
                <h1 className="mx-auto max-w-[1200px] whitespace-pre-line text-[28px] leading-[1.15] font-normal tracking-tight text-white uppercase sm:text-[42px] md:text-[52px] lg:text-[64px] xl:text-[74px] 2xl:text-[84px]">
                    {heading}
                </h1>

                {subtitle && (
                    <p className="mx-auto mt-4 max-w-[660px] font-['Inter',sans-serif] text-xs leading-relaxed font-light text-white/75 sm:mt-5 sm:text-sm md:text-base lg:text-[17px]">
                        {subtitle}
                    </p>
                )}
            </div>
        </section>
    );
}