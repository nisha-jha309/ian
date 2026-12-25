import leader1 from "../../assets/images/about/leadership1.webp";
import leader2 from "../../assets/images/about/leadership2.webp";
import leader3 from "../../assets/images/about/leadership3.webp";
import { resolveCmsMedia } from "../../hooks/usePublicPage";

const fallbackImages = [leader1, leader2, leader3];

const defaultLeaders = [
    {
        name: "Harshita Adlakha",
        role: "International Sales Director",
        image: leader1,
        featured: false,
    },
    {
        name: "Ajay Adlakha",
        role: "Founder and Managing Director",
        image: leader2,
        featured: true,
    },
    {
        name: "Satyendra Malik",
        role: "Chief Executive Officer",
        image: leader3,
        featured: false,
    },
];

export default function LeadershipSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const heading = c.heading || "LEADERSHIP";
    const leaders =
        Array.isArray(c.leaders) && c.leaders.length > 0
            ? c.leaders.map((leader, idx) => ({
                  name: leader.name || "",
                  role: leader.role || "",
                  image: resolveCmsMedia(
                      leader.image,
                      fallbackImages[idx % fallbackImages.length]
                  ),
                  featured: Boolean(leader.featured),
              }))
            : defaultLeaders;

    return (
        <section className="w-full bg-[#191919] font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 pt-6 pb-16 sm:px-6 sm:pb-24 md:px-10 lg:px-16 lg:pb-28 xl:px-[100px]">
                {/* Heading */}
                <h2 className="mb-10 font-['Outfit',sans-serif] text-[34px] leading-none font-semibold tracking-tight uppercase sm:mb-14 sm:text-[46px] lg:text-[56px]">
                    {heading}
                </h2>

                {/* 3-Column Equal Width Layout (Center card taller on desktop) */}
                <div className="grid grid-cols-1 items-start gap-8 sm:grid-cols-3 lg:gap-7 xl:gap-9">
                    {leaders.map((leader) => (
                        <div
                            key={leader.name}
                            className="group flex flex-col"
                        >
                            <div
                                className={`w-full overflow-hidden rounded-2xl bg-[#EFECE6] ${leader.featured
                                        ? "aspect-[4/4.2] sm:aspect-[4/4.8] lg:aspect-[4/5]"
                                        : "aspect-[4/4.2]"
                                    }`}
                            >
                                <img
                                    src={leader.image}
                                    alt={leader.name}
                                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                            </div>

                            <div className="mt-4">
                                <h3 className="font-['Outfit',sans-serif] text-base font-medium text-white sm:text-lg lg:text-xl">
                                    {leader.name}
                                </h3>
                                <p className="mt-0.5 text-xs font-light text-white/65 sm:text-sm">
                                    {leader.role}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}