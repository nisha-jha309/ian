import work1 from "../assets/images/works/work1.webp"
import work2 from "../assets/images/works/work2.webp"
import work3 from "../assets/images/works/work3.webp"
import work4 from "../assets/images/works/work4.webp"
import work5 from "../assets/images/works/work5.webp"
import work6 from "../assets/images/works/work6.webp"
import work7 from "../assets/images/works/work7.webp"
import work8 from "../assets/images/works/work8.webp"
import work9 from "../assets/images/works/work9.webp"
import work10 from "../assets/images/works/work10.webp"
import work11 from "../assets/images/works/work11.webp"
import work12 from "../assets/images/works/work12.webp"
import work13 from "../assets/images/works/work13.webp"
import work14 from "../assets/images/works/work14.webp"
import work15 from "../assets/images/works/work15.webp"
import work16 from "../assets/images/works/work16.webp"
import work17 from "../assets/images/works/work17.webp"
import work18 from "../assets/images/works/work18.webp"
import suryaMainbanner from "../assets/images/works/workDetail/suryaMainbanner.webp"
import suryaBanner1 from "../assets/images/works/workDetail/suryaBanner1.webp"
import suryaBanner2 from "../assets/images/works/workDetail/suryaBanner2.webp"
import suryaBanner3 from "../assets/images/works/workDetail/suryaBanner3.webp"
import suryaPoster1 from "../assets/images/works/workDetail/suryaPoster1.webp"
import suryaPoster2 from "../assets/images/works/workDetail/suryaPoster2.webp"
import suryaPoster3 from "../assets/images/works/workDetail/suryaPoster3.webp"
const createCaseStudy = (item) => ({
    heroImage: item.image,
    heroVideo: "/projects/sample-tvc.mp4",
    executiveSummary: item.description,
    highlights: [
        { label: "INDUSTRY", value: item.industry },
        { label: "CAMPAIGN FOCUS", value: `${item.category} — TVC, Print, OOH & Digital` },
        { label: "AUDIENCE", value: "Pan-India Consumers & Retail Markets" },
    ],
    details: [
        {
            heading: "The\nChallenge",
            text: item.description,
        },
        {
            heading: "The\nInsight",
            text: "Understanding real audience behavior across metros and regional markets to craft communication that feels genuinely relatable.",
        },
        {
            heading: "The\nIdea",
            text: "Building a unified, memorable creative platform designed to stand out across television, outdoor, retail, and digital.",
        },
        {
            heading: "What\nWe Did",
            text: "Executed an end-to-end rollout spanning brand films, event banners, retail posters, and high-frequency digital adaptations.",
        },
    ],
    featuredVisual: suryaMainbanner,
    eventBanners: [
        { id: 1, image: suryaBanner1, alt: `${item.title} Event Banner 1` },
        { id: 2, image: suryaBanner2, alt: `${item.title} Event Banner 2` },
        { id: 3, image: suryaBanner3, alt: `${item.title} Event Banner 3` },
    ],
    posters: [
        { id: 1, image: suryaPoster1, alt: `${item.title} Poster 1` },
        { id: 2, image: suryaPoster2, alt: `${item.title} Poster 2` },
        { id: 3, image: suryaPoster3, alt: `${item.title} Poster 3` },
    ],
    results:
        "The campaign achieved strong nationwide recall across television, retail, and digital platforms—energizing the dealer ecosystem and reinforcing brand preference across key categories.",
    testimonial: {
        quote:
            "Infinity Advertising brought fresh energy and clarity to our brand story. From concept to pan-India execution across films, banners, and retail touchpoints, the team delivered seamlessly.",
        author: "Marketing Team",
        role: item.title,
    },
    ...item,
});

export const worksData = [
    // Row 1 (4 + 4 + 4)
    createCaseStudy({
        id: 1,
        slug: "youth-lifestyle-film",
        title: "YOUTH LIFESTYLE FILM",
        category: "Films",
        industry: "FMCG",
        description:
            "High-energy brand film capturing everyday celebration and modern Indian youth culture.",
        image: work1,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 2,
        slug: "auto-safety-commercial",
        title: "AUTO SAFETY COMMERCIAL",
        category: "Films",
        industry: "Automotive",
        description:
            "Relatable television and digital commercial built around road confidence and everyday reliability.",
        image: work2,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 3,
        slug: "300000-milestone-campaign",
        title: "300,000 MILESTONE CAMPAIGN",
        category: "Campaigns",
        industry: "Automotive",
        description:
            "Celebrating a landmark automotive achievement across print, outdoor, and digital touchpoints.",
        image: work3,
        span: "lg:col-span-4",
    }),

    // Row 2 (4 + 4 + 4)
    createCaseStudy({
        id: 4,
        slug: "jcb-heavy-machinery",
        title: "JCB HEAVY MACHINERY",
        category: "Campaigns",
        industry: "Tech & Infra",
        description:
            "Nationwide integrated campaign highlighting power, durability, and infrastructure leadership.",
        image: work4,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 5,
        slug: "corporate-launch-event",
        title: "CORPORATE LAUNCH EVENT",
        category: "Brand & Creative",
        industry: "Tech & Infra",
        description:
            "Stage design, brand storytelling, and experiential rollout for a flagship keynote reveal.",
        image: work5,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 6,
        slug: "suv-flagship-launch",
        title: "SUV FLAGSHIP LAUNCH",
        category: "Campaigns",
        industry: "Automotive",
        description:
            "Bold visual campaign and multi-market launch creative for a next-gen SUV.",
        image: work6,
        span: "lg:col-span-4",
    }),

    // Row 3 (6 + 4 + 2)
    createCaseStudy({
        id: 7,
        slug: "hmd-healthcare-campaign",
        title: "HMD HEALTHCARE",
        category: "Brand & Creative",
        industry: "Healthcare",
        description:
            "Trust-led medical communication highlighting precision, safety, and global healthcare standards.",
        image: work7,
        span: "lg:col-span-6",
    }),
    createCaseStudy({
        id: 8,
        slug: "surya-digital-campaign",
        title: "SURYA - CAMPAIGN",
        category: "Campaigns",
        industry: "Consumer Electricals & Lighting",
        description:
            "Vibrant integrated campaign celebrating everyday Indian households with Surya Lighting, Fans, and Appliances.",
        image: work8,
        heroImage: work8,
        heroVideo: "/projects/surya-tvc.mp4",
        span: "lg:col-span-4",
        executiveSummary:
            "For over five decades, Surya Roshni has been a trusted name across Indian households. We crafted an energetic, unified campaign—'India Bole Surya Ko Ya!'—bringing together lighting, fans, and home appliances under one joyful brand voice.",
        highlights: [
            {
                label: "INDUSTRY",
                value: "Consumer Electricals, Lighting & Home Appliances",
            },
            {
                label: "CAMPAIGN FOCUS",
                value:
                    "Integrated Brand Campaign — TVC, Print, OOH, Event Banners, Retail Posters & Digital",
            },
            {
                label: "AUDIENCE",
                value: "Modern Indian Households, Youth & Pan-India Dealer Network",
            },
        ],
        details: [
            {
                heading: "The\nChallenge",
                text: "Surya's wide product portfolio—from LED lighting to fans and appliances—needed a single, contemporary brand expression that resonated with younger families while retaining decades of consumer trust.",
            },
            {
                heading: "The\nInsight",
                text: "Consumers don't see electrical products in isolation; they experience them through everyday comfort, warmth, music, and family moments at home.",
            },
            {
                heading: "The\nIdea",
                text: "We created 'India Bole Surya Ko Ya!'—a vibrant, affirmative campaign celebrating everyday Indian life lit up and cooled by Surya.",
            },
            {
                heading: "What\nWe Did",
                text: "Developed a full 360-degree creative suite including television commercials, high-impact key visuals, event banners, dealer posters, and regional adaptations across India.",
            },
        ],
        featuredVisual: work8,
        eventBanners: [
            { id: 1, image: "/projects/surya-banner-1.jpg", alt: "Surya Event Banner 1" },
            { id: 2, image: "/projects/surya-banner-2.jpg", alt: "Surya Event Banner 2" },
            { id: 3, image: "/projects/surya-banner-3.jpg", alt: "Surya Event Banner 3" },
        ],
        posters: [
            { id: 1, image: "/projects/surya-poster-1.jpg", alt: "Surya Poster 1" },
            { id: 2, image: "/projects/surya-poster-2.jpg", alt: "Surya Poster 2" },
            { id: 3, image: "/projects/surya-poster-3.jpg", alt: "Surya Poster 3" },
        ],
        results:
            "The campaign achieved strong nationwide recall across television, retail, and digital platforms—energizing Surya's dealer ecosystem and reinforcing brand preference across key lighting and appliance categories.",
        testimonial: {
            quote:
                "Infinity Advertising brought fresh energy and clarity to our brand story. From concept to pan-India execution across films, banners, and retail touchpoints, the team delivered seamlessly.",
            author: "Marketing Team",
            role: "Surya Roshni Limited",
        },
    }),
    createCaseStudy({
        id: 9,
        slug: "urban-night-visuals",
        title: "URBAN NIGHT VISUALS",
        category: "Brand & Creative",
        industry: "Automotive",
        description:
            "Moody atmospheric campaign visuals crafted for high-impact digital placements.",
        image: work9,
        span: "lg:col-span-2",
    }),

    // Row 4 (4 + 6 + 2)
    createCaseStudy({
        id: 10,
        slug: "luxury-real-estate-launch",
        title: "LUXURY RESIDENCES LAUNCH",
        category: "Campaigns",
        industry: "Real Estate",
        description:
            "Celebrity-led real estate campaign spanning print, outdoor, and digital lead generation.",
        image: work10,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 11,
        slug: "festive-brand-story",
        title: "FESTIVE BRAND STORY",
        category: "Films",
        industry: "FMCG",
        description:
            "Heartwarming narrative film celebrating family traditions across regional markets.",
        image: work11,
        span: "lg:col-span-6",
    }),
    createCaseStudy({
        id: 12,
        slug: "performance-drive-visual",
        title: "PERFORMANCE DRIVE",
        category: "Digital",
        industry: "Automotive",
        description:
            "Dynamic aerial visual storytelling built for social reels and display ads.",
        image: work12,
        span: "lg:col-span-2",
    }),

    // Row 5 (4 + 4 + 4)
    createCaseStudy({
        id: 13,
        slug: "regional-lifestyle-film",
        title: "REGIONAL LIFESTYLE FILM",
        category: "Films",
        industry: "FMCG",
        description:
            "Authentic regional storytelling tailored for high emotional resonance.",
        image: work13,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 14,
        slug: "family-care-commercial",
        title: "FAMILY CARE COMMERCIAL",
        category: "Films",
        industry: "Healthcare",
        description:
            "Warm, relatable TVC series connecting with everyday Indian households.",
        image: work14,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 15,
        slug: "motherhood-narrative",
        title: "MOTHERHOOD NARRATIVE",
        category: "Films",
        industry: "Healthcare",
        description:
            "Emotion-driven brand film focused on care, trust, and everyday moments.",
        image: work15,
        span: "lg:col-span-4",
    }),

    // Row 6 (4 + 4 + 4)
    createCaseStudy({
        id: 16,
        slug: "wildlife-conservation-film",
        title: "WILDLIFE CONSERVATION",
        category: "Films",
        industry: "Tech & Infra",
        description:
            "Cinematic awareness film highlighting sustainability and conservation efforts.",
        image: work16,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 17,
        slug: "heritage-home-campaign",
        title: "HERITAGE HOME STORY",
        category: "Campaigns",
        industry: "Real Estate",
        description:
            "Nostalgic storytelling celebrating generations of trust and craftsmanship.",
        image: work17,
        span: "lg:col-span-4",
    }),
    createCaseStudy({
        id: 18,
        slug: "beverage-refresh-campaign",
        title: "BEVERAGE REFRESH CAMPAIGN",
        category: "Campaigns",
        industry: "FMCG",
        description:
            "Crisp product-focused visual campaign crafted for summer retail and outdoor.",
        image: work18,
        span: "lg:col-span-4",
    }),
];