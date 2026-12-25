import person1 from "../../assets/images/career/ourPeople1.webp"
import person2 from "../../assets/images/career/ourPeople2.webp"
import person3 from "../../assets/images/career/ourPeople3.webp"
import { resolveCmsMedia } from "../../hooks/usePublicPage";

export default function OurPeopleSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const heading = c.heading || "OUR PEOPLE";
    const description =
        c.description ||
        "Collaboration is alive and well at Infinity. We champion ideas, challenge perspectives and build things people actually use. Across strategy, design, storytelling, data and content, together we can create impactful work that shapes the future of experience.";
    const gallery = Array.isArray(c.galleryImages) ? c.galleryImages : [];
    const img1 = resolveCmsMedia(gallery[0]?.image, person1);
    const alt1 = gallery[0]?.alt || "Infinity office corridor";
    const img2 = resolveCmsMedia(gallery[1]?.image, person2);
    const alt2 = gallery[1]?.alt || "Team collaboration";
    const img3 = resolveCmsMedia(gallery[2]?.image, person3);
    const alt3 = gallery[2]?.alt || "Office studio space";

    return (
        <section className="w-full bg-black font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-[90px] xl:px-[80px]">
                {/* Top-Left Header & Description */}
                <div className="max-w-[540px]">
                    <h2 className="font-['Outfit',sans-serif] text-[28px] leading-tight font-normal tracking-tight uppercase sm:text-[38px] lg:text-[46px]">
                        {heading}
                    </h2>
                    <p className="mt-3 text-xs leading-relaxed font-light text-white/75 sm:mt-4 sm:text-sm lg:text-[15px]">
                        {description}
                    </p>
                </div>

                {/* Staggered 3-Image Gallery (Ascending heights on desktop) */}
                <div className="mx-auto mt-10 grid max-w-[1280px] grid-cols-1 items-start gap-4 sm:mt-14 sm:grid-cols-3 sm:gap-5 lg:gap-6">
                    <div className="overflow-hidden">
                        <img
                            src={img1}
                            alt={alt1}
                            className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105 sm:aspect-auto sm:h-[200px] md:h-[230px] lg:h-[260px] xl:h-[300px]"
                        />
                    </div>

                    <div className="overflow-hidden">
                        <img
                            src={img2}
                            alt={alt2}
                            className="aspect-[4/4] w-full object-cover transition-transform duration-500 hover:scale-105 sm:aspect-auto sm:h-[280px] md:h-[330px] lg:h-[380px] xl:h-[430px]"
                        />
                    </div>

                    <div className="overflow-hidden">
                        <img
                            src={img3}
                            alt={alt3}
                            className="aspect-[4/5] w-full object-cover transition-transform duration-500 hover:scale-105 sm:aspect-auto sm:h-[360px] md:h-[430px] lg:h-[500px] xl:h-[560px]"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}