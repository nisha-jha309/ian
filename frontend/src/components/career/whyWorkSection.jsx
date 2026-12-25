import { Brain, Handshake, Sparkles, Lightbulb, Sun } from "lucide-react";

const ICON_MAP = {
    Brain,
    Handshake,
    Sparkles,
    Lightbulb,
    Sun,
};

const defaultReasons = [
    {
        icon: Brain,
        title: "Build Work People Remember",
        description:
            "At Infinity, you won't just execute briefs—you'll help shape brand stories across industries. Our teams work across categories such as education, automotive, FMCG, heavy machinery, healthcare, real estate, and consumer technology, solving complex growth challenges with bold, thoughtful work.",
    },
    {
        icon: Handshake,
        title: "Life at Infinity",
        description:
            "Our culture is built on trust, curiosity, and ownership. This is a place where ideas are challenged, voices are heard, and learning never stops. Whether you're a designer shaping brand systems, a strategist defining growth roadmaps, or a technologist building platforms, you'll find space to experiment, grow, and lead.",
    },
    {
        icon: Sparkles,
        title: "What We Believe In",
        bullets: [
            "Partnership and creativity that drives measurable growth",
            "Continuous learning and skill evolution",
            "Ownership, accountability, and trust",
            "Diversity of thought, background, and experience",
            "Building careers, not just roles",
        ],
    },
    {
        icon: Lightbulb,
        title: "Learning",
        description:
            "We foster a culture where questions and curiosity are encouraged, with platforms that enhance skills and accelerate growth, including Infinity.",
    },
    {
        icon: Sun,
        title: "Impact",
        description:
            "We work together to drive meaningful results, taking pride in work with real value and purpose through programs like Impact+, our sustainable social impact initiative.",
    },
];

export default function WhyWorkSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const heading = c.heading || "WHY WORK AT INFINITY";
    const reasons =
        Array.isArray(c.reasons) && c.reasons.length > 0
            ? c.reasons.map((item) => ({
                  icon: ICON_MAP[item.icon] || Sparkles,
                  title: item.title || "",
                  description: item.description || "",
                  bullets: Array.isArray(item.bullets) ? item.bullets : [],
              }))
            : defaultReasons;

    return (
        <section className="w-full bg-white font-['Inter',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-[90px] xl:px-[80px]">
                {/* Heading */}
                <h2 className="mb-10 font-['Outfit',sans-serif] text-[28px] leading-tight font-normal tracking-tight uppercase sm:mb-14 sm:text-[38px] lg:text-[46px]">
                    {heading}
                </h2>

                {/* 5-Item Grid (3 columns on desktop: 3 top, 2 bottom) */}
                <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-14">
                    {reasons.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.title}
                                className="flex flex-col border-l border-black/15 pl-5 sm:pl-6"
                            >
                                <Icon
                                    className="mb-6 h-10 w-10 text-[#FECC00] sm:mb-8 sm:h-11 sm:w-11"
                                    strokeWidth={1.5}
                                />

                                <h3 className="mb-3 font-['Outfit',sans-serif] text-lg font-medium text-[#111111] sm:text-xl">
                                    {item.title}
                                </h3>

                                {item.description && (
                                    <p className="text-xs leading-relaxed font-normal text-[#444444] sm:text-sm">
                                        {item.description}
                                    </p>
                                )}

                                {item.bullets?.length > 0 && (
                                    <ul className="space-y-1.5 text-xs leading-relaxed font-normal text-[#444444] sm:text-sm">
                                        {item.bullets.map((point) => (
                                            <li key={point} className="flex items-start gap-2">
                                                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#444444]" />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}