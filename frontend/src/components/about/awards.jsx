import award from "../../assets/images/about/awards.webp"
import { resolveCmsMedia } from "../../hooks/usePublicPage";

export default function AwardsSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const heading = c.heading || "AWARDS AND\nRECOGNITION";
    const subheading = c.subheading ?? "Work That Has\nEarned Recognition.";
    const bannerImage = resolveCmsMedia(c.bannerImage, award);
    const bannerAlt = c.bannerAlt || "Infinity Advertising Awards and Recognition";

    return (
        <section className="w-full bg-[#222222] font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-24 xl:px-[100px]">
                {/* Header Row */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
                    <h2 className="whitespace-pre-line font-['Outfit',sans-serif] text-[32px] leading-[1.08] font-semibold tracking-tight uppercase sm:text-[44px] lg:text-[56px]">
                        {heading}
                    </h2>

                    {subheading && (
                        <p className="whitespace-pre-line font-['Outfit',sans-serif] text-base leading-snug font-light text-white/85 sm:text-right sm:text-xl lg:text-2xl">
                            {subheading}
                        </p>
                    )}
                </div>

                {/* Awards Showcase Banner */}
                <div className="w-full overflow-hidden rounded-xl bg-black">
                    <img
                        src={bannerImage}
                        alt={bannerAlt}
                        className="aspect-[16/10] w-full object-cover sm:aspect-[16/9]"
                    />
                </div>
            </div>
        </section>
    );
}