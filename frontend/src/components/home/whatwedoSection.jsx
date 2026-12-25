import { Link } from "react-router-dom";
import mplyLogo from "../../assets/images/home/whatwedo/mply.webp";
import mplySpace from "../../assets/images/home/whatwedo/mplySpace.webp";
import voomediaLogo from "../../assets/images/home/whatwedo/voomedia.webp";
import voomediaSpace from "../../assets/images/home/whatwedo/vooSpace.webp";
import {
    ArrowUpRight,
    Lightbulb,
    Megaphone,
    MonitorSmartphone,
    Clapperboard,
    Store,
    Signpost,
} from "lucide-react";
import { resolveCmsMedia } from "../../hooks/usePublicPage";

const ICON_MAP = {
    Lightbulb,
    Megaphone,
    MonitorSmartphone,
    Clapperboard,
    Store,
    Signpost,
};

const defaultServices = [
    {
        icon: Lightbulb,
        title: "Brand & Creative",
        description:
            "Brand strategy, positioning, identity, campaigns, design and content that help brands become distinctive and memorable.",
    },
    {
        icon: Megaphone,
        title: "Media",
        description:
            "Media strategy, planning and buying across television, print, radio, outdoor, cinema, digital and emerging platforms.",
    },
    {
        icon: MonitorSmartphone,
        title: "Digital & Social",
        description:
            "Social media, performance marketing, digital campaigns, content, influencers and online reputation management.",
    },
    {
        icon: Clapperboard,
        title: "Films & Content",
        description:
            "Advertising films, corporate films, product videos, digital content, animation and AI-assisted production.",
    },
    {
        icon: Store,
        title: "Experiences & Activations",
        description:
            "Events, exhibitions, product launches, retail experiences, consumer engagement and rural marketing programmes.",
    },
    {
        icon: Signpost,
        title: "Production & Adaptation",
        description:
            "Print production, packaging, POSM, localisation and multi-format campaign execution across markets.",
    },
];

const defaultProducts = [
    {
        id: "mply",
        logo: mplyLogo,
        logoAlt: "MPLY - Create Once. Multiply Everywhere.",
        headingLine1: "Create Once.",
        headingLine2: "Multiply Everywhere.",
        description:
            "MPLY is a Human + AI creative adaptation product that transforms one approved master creative into the sizes, formats, Indian languages and market versions a campaign requires.",
        buttonText: "EXPLORE MPLY",
        link: "/products/mply",
        image: mplySpace,
    },
    {
        id: "voomedia",
        logo: voomediaLogo,
        logoAlt: "Voomedia - Connect more",
        headingLine1: "Media Operation",
        headingLine2: "Made Clearer.",
        description:
            "Voomedia brings greater structure, control and visibility to media planning, releases, execution and campaign reporting.",
        buttonText: "EXPLORE VOOMEDIA",
        link: "/products/voomedia",
        image: voomediaSpace,
    },
];

const STICKY_BASE_TOP = 96;
const STICKY_STEP = 20;

export default function WhatWeDoSection({ section }) {
    if (section?.isVisible === false) return null;

    const c = section?.content || {};
    const eyebrow = c.eyebrow || "WHAT WE DO";
    const heading = c.heading || "FROM THE FIRST\nTHOUGHT TO THE\nFINAL EXECUTION.";
    const description =
        c.description ||
        "Infinity brings together the capabilities brands need to communicate effectively across audiences, markets and mediums.";
    const ctaLabel = c.ctaLabel || "EXPLORE WHAT WE DO";
    const ctaLink = c.ctaLink || "/what-we-do";
    const services =
        Array.isArray(c.services) && c.services.length > 0
            ? c.services.map((svc) => ({
                  icon: ICON_MAP[svc.icon] || Lightbulb,
                  title: svc.title || "",
                  description: svc.description || "",
              }))
            : defaultServices;
    const productsHeading =
        c.productsHeading || "BUILT FROM REAL\nAGENCY EXPERIENCE";
    const productsDescription =
        c.productsDescription ||
        "Alongside our advertising services, Infinity develops focused products that solve specific marketing and operational challenges.";
    const products =
        Array.isArray(c.products) && c.products.length > 0
            ? c.products.map((prod, idx) => {
                  const fallback = defaultProducts[idx] || defaultProducts[0];
                  return {
                      id: prod.id || prod.headingLine1 || idx,
                      logo: resolveCmsMedia(prod.logo, fallback.logo),
                      logoAlt: prod.logoAlt || fallback.logoAlt,
                      headingLine1: prod.headingLine1 || fallback.headingLine1,
                      headingLine2: prod.headingLine2 ?? fallback.headingLine2,
                      description: prod.description || fallback.description,
                      buttonText: prod.buttonText || fallback.buttonText,
                      link: prod.link || fallback.link,
                      image: resolveCmsMedia(prod.image, fallback.image),
                  };
              })
            : defaultProducts;

    return (
        <section className="w-full overflow-x-clip bg-[#212121] font-['Inter',sans-serif] text-white">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[80px]">
                {/* ================= PART 1: WHAT WE DO ================= */}
                <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start lg:gap-10">
                    <div className="w-full lg:w-[42%]">
                        <p className="mb-3 font-['Outfit',sans-serif] text-xs font-medium tracking-wider text-white/80 uppercase sm:text-sm">
                            {eyebrow}
                        </p>
                        <h2 className="whitespace-pre-line text-[32px] leading-[1.12] font-normal tracking-tight uppercase sm:text-[42px] lg:text-[44px] xl:text-[56px]">
                            {heading}
                        </h2>
                    </div>

                    <div className="w-full lg:w-[34%] lg:pt-8">
                        <p className="max-w-[440px] text-sm leading-relaxed font-light text-white/80 sm:text-base xl:text-[18px]">
                            {description}
                        </p>
                    </div>

                    <div className="flex shrink-0 lg:justify-end lg:pt-8">
                        <Link
                            to={ctaLink}
                            className="group inline-flex items-center gap-2 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-white uppercase transition-colors duration-200 hover:text-[#FECC00] sm:text-sm"
                        >
                            <span>{ctaLabel}</span>
                            <ArrowUpRight
                                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                strokeWidth={2}
                            />
                        </Link>
                    </div>
                </div>

                {/* 6 Services Grid */}
                <div className="mt-12 grid grid-cols-1 gap-8 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3 xl:mt-20 xl:grid-cols-6 xl:gap-6">
                    {services.map((service) => {
                        const Icon = service.icon;
                        return (
                            <div
                                key={service.title}
                                className="group flex flex-col items-start"
                            >
                                <Icon
                                    className="mb-4 h-9 w-9 text-[#FECC00] transition-transform duration-300 group-hover:-translate-y-1 sm:h-10 sm:w-10"
                                    strokeWidth={1.5}
                                />
                                <h3 className="mb-2.5 text-base font-medium text-white sm:text-[17px]">
                                    {service.title}
                                </h3>
                                <p className="text-xs leading-relaxed font-light text-white/65 sm:text-[13px]">
                                    {service.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* ================= PART 2: BUILT FROM REAL AGENCY EXPERIENCE ================= */}
                <div className="mt-20 sm:mt-24 lg:mt-32">
                    <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-14">
                        <h2 className="whitespace-pre-line text-[28px] leading-tight font-normal tracking-wide uppercase sm:text-[38px] lg:text-[46px]">
                            {productsHeading}
                        </h2>
                        <p className="mt-3 text-xs leading-relaxed font-light text-white/70 sm:mt-4 sm:text-sm lg:text-base">
                            {productsDescription}
                        </p>
                    </div>

                    {/* Sticky Stacking Product Cards */}
                    <div className="mx-auto flex max-w-[1100px] flex-col">
                        {products.map((product, index) => {
                            const isLast = index === products.length - 1;
                            const stickyTop = STICKY_BASE_TOP + index * STICKY_STEP;

                            return (
                                <div
                                    key={product.id}
                                    className="sticky"
                                    style={{
                                        top: `${stickyTop}px`,
                                        zIndex: index + 1,
                                        paddingBottom: isLast ? "0px" : "24vh",
                                    }}
                                >
                                    <article className="group w-full rounded-2xl border-t border-black/15 bg-[#F7F7F5] p-5 text-[#111111] shadow-[0_-18px_45px_rgba(0,0,0,0.45)] sm:rounded-3xl sm:p-7 lg:p-8">
                                        <div className="mb-3 sm:mb-4">
                                            <img
                                                src={product.logo}
                                                alt={product.logoAlt}
                                                className="h-7 w-auto object-contain sm:h-8 lg:h-9"
                                            />
                                        </div>

                                        <h3 className="text-[26px] leading-[1.06] font-semibold tracking-tight text-[#111111] sm:text-[36px] lg:text-[44px]">
                                            {product.headingLine1}
                                            <br />
                                            {product.headingLine2}
                                        </h3>

                                        <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end lg:mt-6 lg:gap-8">
                                            <div className="flex w-full flex-col items-start md:w-[48%]">
                                                <p className="text-sm leading-relaxed font-normal text-[#444444]">
                                                    {product.description}
                                                </p>

                                                <Link
                                                    to={product.link}
                                                    className="mt-4 inline-flex items-center justify-center rounded-full border border-[#111111] bg-[#FECC00] px-5 py-2 font-['Outfit',sans-serif] text-xs font-semibold tracking-wider text-[#111111] uppercase transition-colors duration-200 hover:bg-[#111111] hover:text-[#FECC00] sm:mt-5 sm:px-6 sm:py-2.5"
                                                >
                                                    {product.buttonText}
                                                </Link>
                                            </div>

                                            <div className="w-full overflow-hidden rounded-xl bg-[#EAEAE6] md:w-[46%]">
                                                <img
                                                    src={product.image}
                                                    alt={product.logoAlt}
                                                    className="aspect-[16/9] max-h-[260px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                />
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}