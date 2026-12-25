import joinTeam from "../../assets/images/career/joinTeam.webp"
import { resolveCmsMedia } from "../../hooks/usePublicPage";

export default function JoinTeamSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const heading = c.heading || "BUILD THE FUTURE OF\nMARKETING";
    const highlightedWord = c.highlightedWord ?? "WITH US";
    const imageSrc = resolveCmsMedia(c.image, joinTeam);
    const imageAlt = c.imageAlt || "Team member at Infinity";
    const subheading = c.subheading || "JOIN THE TEAM";
    const description =
        c.description ||
        "At Infinity, you'll create with bold thinkers across the entire customer experience to solve meaningful challenges for the world's leading brands. Here, ambition is measured not only by the standard of our craft, but by the impact we make for our clients, our communities and each other.";

    return (
        <section className="w-full bg-black font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-[90px] xl:px-[80px]">
                <div className="mx-auto max-w-[1100px]">
                    {/* Section Heading */}
                    <h2 className="whitespace-pre-line font-['Outfit',sans-serif] text-[26px] leading-[1.18] font-normal tracking-tight uppercase sm:text-[36px] md:text-[44px] lg:text-[52px]">
                        {heading}{" "}
                        {highlightedWord && (
                            <span className="text-[#FECC00]">{highlightedWord}</span>
                        )}
                    </h2>

                    {/* Image + Text Row */}
                    <div className="mt-10 grid grid-cols-1 items-center gap-8 sm:mt-14 md:grid-cols-12 md:gap-10 lg:gap-14">
                        {/* Left Image */}
                        <div className="overflow-hidden md:col-span-5">
                            <img
                                src={imageSrc}
                                alt={imageAlt}
                                className="aspect-[4/4.5] w-full object-cover"
                            />
                        </div>

                        {/* Right Text */}
                        <div className="md:col-span-7">
                            <h3 className="font-['Outfit',sans-serif] text-base font-medium tracking-wider text-white uppercase sm:text-lg lg:text-xl">
                                {subheading}
                            </h3>
                            <p className="mt-3 max-w-[520px] text-xs leading-relaxed font-light text-white/75 sm:mt-4 sm:text-sm lg:text-[15px] lg:leading-[1.7]">
                                {description}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}