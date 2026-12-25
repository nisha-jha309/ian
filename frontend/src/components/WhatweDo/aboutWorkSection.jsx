const defaultCapabilities = [
    {
        number: "01",
        title: "Brand & Creative",
        description:
            "We help brands define what they stand for and translate that thinking into identities, campaigns and communication people can recognise and remember.",
        items: [
            "Brand strategy",
            "Brand positioning",
            "Brand identity",
            "Integrated campaigns",
            "Advertising and communication design",
            "Copy and content",
            "Employer and internal branding",
            "Creative production systems",
        ],
    },
    {
        number: "02",
        title: "Media",
        description:
            "We combine audience understanding, market intelligence and media experience to help brands make more effective investment decisions.",
        items: [
            "Media strategy",
            "Media planning",
            "Television",
            "Print",
            "Radio",
            "Outdoor",
            "Cinema",
            "Digital media",
            "Monitoring and reporting",
        ],
    },
    {
        number: "03",
        title: "Digital & Social",
        description:
            "We help brands remain visible, relevant and responsive across the platforms people use every day.",
        items: [
            "Digital strategy",
            "Social media management",
            "Performance marketing",
            "Search marketing",
            "Influencer marketing",
            "Online reputation management",
            "Digital campaigns",
            "Content planning and production",
        ],
    },
    {
        number: "04",
        title: "Films & Content",
        description:
            "From television commercials to fifteen-second Reels, we create stories suited to the audience, platform and purpose.",
        items: [
            "Advertising films",
            "Corporate films",
            "Product videos",
            "Digital films",
            "Social content",
            "Animation",
            "Motion graphics",
            "AI-assisted production",
        ],
    },
    {
        number: "05",
        title: "Experiences & Activations",
        description:
            "We help brands move from communication to participation through experiences delivered across diverse markets.",
        items: [
            "Events",
            "Exhibitions",
            "Product launches",
            "Retail activation",
            "Consumer engagement",
            "Dealer engagement",
            "Rural marketing",
            "On-ground campaigns",
        ],
    },
    {
        number: "06",
        title: "Production & Adaptation",
        description:
            "We manage the detailed work required to take campaigns accurately and consistently across formats, languages and markets.",
        items: [
            "Print production",
            "Packaging",
            "POSM",
            "Marketing collateral",
            "Creative adaptation",
            "Localisation",
            "Indian-language versions",
            "Multi-format rollout",
        ],
    },
];

export default function AboutWorkSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const leftIntro =
        c.leftIntro ||
        "When human imagination meets AI intelligence, possibilities expand. Together, they inspire bolder ideas, unlock smarter solutions, and create brand experiences that feel more meaningful, personal, and impactful.";
    const headline =
        c.headline ||
        "HUMAN CREATIVITY AND AI\nINTELLIGENCE WORKING TOGETHER\nTO CREATE SMARTER, MORE\nMEANINGFUL BRAND EXPERIENCES.";
    const capabilities =
        Array.isArray(c.capabilities) && c.capabilities.length > 0
            ? c.capabilities
            : defaultCapabilities;

    return (
        <section className="w-full bg-[#EFEFEF] font-['Inter',sans-serif] text-[#111111]">
            {/* Desktop: px-[80px] py-[80px] | Responsive on smaller devices */}
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-[80px] lg:py-[80px]">
                {/* Top Intro Row */}
                <div className="flex flex-col justify-between gap-8 pb-12 sm:pb-16 lg:flex-row lg:items-start lg:gap-12 lg:pb-20">
                    {/* Left Small Paragraph */}
                    <div className="w-full lg:w-[24%] lg:pt-2">
                        <p className="max-w-[340px] text-xs leading-relaxed font-normal text-[#444444] sm:text-sm">
                            {leftIntro}
                        </p>
                    </div>

                    {/* Right Large Headline */}
                    <div className="w-full lg:w-[70%] lg:text-right">
                        <h2 className="whitespace-pre-line font-['Outfit',sans-serif] text-[28px] leading-[1.12] font-normal tracking-tight text-[#111111] uppercase sm:text-[38px] md:text-[46px] lg:text-[44px] xl:text-[56px] 2xl:text-[64px]">
                            {headline}
                        </h2>
                    </div>
                </div>

                {/* 6 Numbered Capability Rows */}
                <div className="divide-y divide-black/10 border-t border-black/10">
                    {capabilities.map((cap) => (
                        <div
                            key={cap.number}
                            className="grid grid-cols-1 gap-5 py-8 sm:py-10 lg:grid-cols-12 lg:gap-8 lg:py-12"
                        >
                            {/* Col 1: Number + Title */}
                            <div className="lg:col-span-4">
                                <span className="block text-sm font-normal text-[#444444] sm:text-base">
                                    {cap.number}
                                </span>
                                <h3 className="mt-1 text-lg font-semibold text-[#111111] sm:text-xl lg:text-[22px]">
                                    {cap.title}
                                </h3>
                            </div>

                            {/* Col 2: Description */}
                            <div className="lg:col-span-5 lg:pr-8">
                                <p className="max-w-[460px] text-sm leading-relaxed font-normal text-[#444444] sm:text-[15px]">
                                    {cap.description}
                                </p>
                            </div>

                            {/* Col 3: Bullet List */}
                            <div className="lg:col-span-3">
                                <ul className="grid grid-cols-1 gap-y-2 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1 lg:gap-y-2">
                                    {cap.items.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-start gap-2.5 text-xs leading-snug font-normal text-[#333333] sm:text-sm"
                                        >
                                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#333333]" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}