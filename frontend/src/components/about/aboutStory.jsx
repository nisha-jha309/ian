const defaultValues = [
    {
        title: "WE STAY\nCURIOUS",
        description:
            "Experience counts only when it remains open to change.",
    },
    {
        title: "WE RESPECT\nTHE IDEA",
        description:
            "Every execution brings clarity and discipline to the central thought.",
    },
    {
        title: "WE UNDERSTAND\nINDIA",
        description:
            "We build brands across metros and regional markets, understanding diverse cultures, languages and consumer realities.",
    },
    {
        title: "WE TAKE\nRESPONSIBILITY",
        description:
            "Thinking and execution are equally important. We remain accountable for the final outcome of our work.",
    },
];

const defaultStoryParagraphs = [
    "Infinity was founded in 1999 with the ambition to build an agency that combined creative thinking with the ability to deliver in the real world.",
    "Since then, we have worked with Indian and international brands across automotive, construction equipment, consumer durables, healthcare, technology, FMCG, real estate, government and institutional categories.",
    "From campaigns and media to digital, films, experiences and national execution, we have continued to evolve with the industry while remaining accountable for the quality of the final work.",
];

export default function AboutStorySection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const heading = c.heading || "WE ARE\nINFINITY.";
    const introStatement =
        c.introStatement ||
        "an independent advertising agency built in India and working across ideas, media, markets and execution.";
    const storyHeading = c.storyHeading || "OUR STORY";
    const storyParagraphs =
        Array.isArray(c.storyParagraphs) && c.storyParagraphs.length > 0
            ? c.storyParagraphs
            : defaultStoryParagraphs;
    const values =
        Array.isArray(c.values) && c.values.length > 0
            ? c.values
            : defaultValues;

    return (
        <section className="w-full bg-[#191919] font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-14 sm:px-6 sm:py-20 md:px-10 lg:px-16 lg:py-24 xl:px-[100px]">
                {/* Top Intro Row */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
                    <div className="lg:col-span-4">
                        <h1 className="whitespace-pre-line font-['Outfit',sans-serif] text-[36px] leading-[1.05] font-semibold tracking-tight uppercase sm:text-[48px] lg:text-[56px] xl:text-[64px]">
                            {heading}
                        </h1>
                    </div>

                    <div className="lg:col-span-8">
                        <p className="max-w-[780px] font-['Outfit',sans-serif] text-xl leading-snug font-light text-white/90 sm:text-2xl md:text-3xl lg:text-[32px] xl:text-[38px]">
                            {introStatement}
                        </p>
                    </div>
                </div>

                {/* Our Story Row (Aligned under right column on desktop) */}
                <div className="mt-12 grid grid-cols-1 lg:mt-20 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-8 lg:col-start-5">
                        <h2 className="font-['Outfit',sans-serif] text-lg font-medium tracking-wider text-white uppercase sm:text-xl lg:text-2xl">
                            {storyHeading}
                        </h2>

                        <div className="mt-5 max-w-[740px] space-y-5 text-sm leading-relaxed font-light text-white/75 sm:text-base lg:text-[16px] lg:leading-[1.7]">
                            {storyParagraphs.map((paragraph, idx) => (
                                <p key={idx}>{paragraph}</p>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 4 Value Cards */}
                <div className="mt-14 grid grid-cols-1 gap-4 sm:mt-20 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                    {values.map((item) => (
                        <div
                            key={item.title}
                            className="flex min-h-[210px] flex-col justify-between rounded-xl bg-[#EFECE6] p-6 text-[#111111] transition-all duration-300 hover:-translate-y-1 hover:bg-[#FECC00] sm:min-h-[240px] sm:p-7 lg:min-h-[270px]"
                        >
                            <h3 className="whitespace-pre-line font-['Outfit',sans-serif] text-lg leading-tight font-semibold tracking-tight uppercase sm:text-xl">
                                {item.title}
                            </h3>
                            <p className="mt-8 text-xs leading-relaxed font-normal text-[#444444] sm:text-sm">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}