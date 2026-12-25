import "dotenv/config";
import mongoose from "mongoose";
import Page from "../models/Page.js";

/**
 * Initial page definitions matching the current 5 live website pages.
 * Re-running this script is strictly idempotent:
 * - Existing pages are never replaced.
 * - Existing sections (and any admin edits/visibility changes) are never overwritten.
 * - Only missing pages or newly added sectionKeys are inserted.
 */
const INITIAL_PAGES = [
    {
        pageKey: "home",
        title: "Homepage",
        route: "/",
        sections: [
            {
                sectionKey: "hero-banner",
                label: "Hero Banner",
                type: "page-managed",
                order: 1,
                isVisible: true,
                content: {
                    slides: [
                        {
                            type: "image",
                            media: "/defaults/home/hero.webp",
                            poster: "/banner/infinity-poster.jpg",
                            alt: "Infinity Advertising",
                            highlight: "28+",
                            subtitle: "Years of Existence",
                        },
                        {
                            type: "image",
                            media: "/defaults/home/hero.webp",
                            poster: "",
                            alt: "Infinity Advertising Campaign",
                            highlight: "500+",
                            subtitle: "Brands Built Across India",
                        },
                        {
                            type: "image",
                            media: "/defaults/home/hero.webp",
                            poster: "/banner/agency-poster.jpg",
                            alt: "Home Banner",
                            highlight: "",
                            subtitle: "",
                        },
                    ],
                },
            },
            {
                sectionKey: "intro",
                label: "Intro Statement",
                type: "page-managed",
                order: 2,
                isVisible: true,
                content: {
                    word1: "IDEAS",
                    word2: "THAT",
                    word3: "MOVE BRANDS",
                    word4: "FORWARD",
                    inlineMedia: [
                        "/defaults/home/intro1.webp",
                        "/defaults/home/intro2.webp",
                        "/defaults/home/intro3.webp",
                    ],
                    description:
                        "Infinity is an independent advertising agency bringing strategy, creativity, media and execution together to help brands make a greater impact across India.",
                    ctaLabel: "VIEW OUR WORK",
                    ctaLink: "/work",
                },
            },
            {
                sectionKey: "clients",
                label: "Our Clients",
                type: "reusable-cms-managed",
                order: 3,
                isVisible: true,
                content: {
                    heading: "OUR CLIENTS",
                    subheading: "Trusted by Leading Brands Across Industries",
                },
                cmsConfig: {
                    module: "clients",
                    selectionMode: "all",
                    limit: 50,
                    selectedIds: [],
                },
            },
            {
                sectionKey: "works",
                label: "Works Grid",
                type: "reusable-cms-managed",
                order: 4,
                isVisible: true,
                content: {
                    heading: "WORKS",
                    ctaLabel: "VIEW ALL WORK",
                    ctaLink: "/work",
                },
                cmsConfig: {
                    module: "works",
                    selectionMode: "latest",
                    limit: 18,
                    selectedIds: [],
                },
            },
            {
                sectionKey: "what-we-do",
                label: "What We Do & Products",
                type: "page-managed",
                order: 5,
                isVisible: true,
                content: {
                    eyebrow: "WHAT WE DO",
                    heading: "FROM THE FIRST\nTHOUGHT TO THE\nFINAL EXECUTION.",
                    description:
                        "Infinity brings together the capabilities brands need to communicate effectively across audiences, markets and mediums.",
                    ctaLabel: "EXPLORE WHAT WE DO",
                    ctaLink: "/what-we-do",
                    services: [
                        {
                            icon: "Lightbulb",
                            title: "Brand & Creative",
                            description:
                                "Brand strategy, positioning, identity, campaigns, design and content that help brands become distinctive and memorable.",
                        },
                        {
                            icon: "Megaphone",
                            title: "Media",
                            description:
                                "Media strategy, planning and buying across television, print, radio, outdoor, cinema, digital and emerging platforms.",
                        },
                        {
                            icon: "MonitorSmartphone",
                            title: "Digital & Social",
                            description:
                                "Social media, performance marketing, digital campaigns, content, influencers and online reputation management.",
                        },
                        {
                            icon: "Clapperboard",
                            title: "Films & Content",
                            description:
                                "Advertising films, corporate films, product videos, digital content, animation and AI-assisted production.",
                        },
                        {
                            icon: "Store",
                            title: "Experiences & Activations",
                            description:
                                "Events, exhibitions, product launches, retail experiences, consumer engagement and rural marketing programmes.",
                        },
                        {
                            icon: "Signpost",
                            title: "Production & Adaptation",
                            description:
                                "Print production, packaging, POSM, localisation and multi-format campaign execution across markets.",
                        },
                    ],
                    productsHeading: "BUILT FROM REAL\nAGENCY EXPERIENCE",
                    productsDescription:
                        "Alongside our advertising services, Infinity develops focused products that solve specific marketing and operational challenges.",
                    products: [
                        {
                            logo: "/defaults/home/mply.webp",
                            logoAlt: "MPLY - Create Once. Multiply Everywhere.",
                            headingLine1: "Create Once.",
                            headingLine2: "Multiply Everywhere.",
                            description:
                                "MPLY is a Human + AI creative adaptation product that transforms one approved master creative into the sizes, formats, Indian languages and market versions a campaign requires.",
                            buttonText: "EXPLORE MPLY",
                            link: "/products/mply",
                            image: "/defaults/home/mplySpace.webp",
                        },
                        {
                            logo: "/defaults/home/voomedia.webp",
                            logoAlt: "Voomedia - Connect more",
                            headingLine1: "Media Operation",
                            headingLine2: "Made Clearer.",
                            description:
                                "Voomedia brings greater structure, control and visibility to media planning, releases, execution and campaign reporting.",
                            buttonText: "EXPLORE VOOMEDIA",
                            link: "/products/voomedia",
                            image: "/defaults/home/vooSpace.webp",
                        },
                    ],
                },
            },
            {
                sectionKey: "about",
                label: "About Infinity",
                type: "page-managed",
                order: 6,
                isVisible: true,
                content: {
                    eyebrow: "ABOUT INFINITY",
                    heading: "NEARLY THREE\nDECADES IN\nADVERTISING.",
                    italicQuote: "Still Looking for the\nNext Great Idea.",
                    paragraphs: [
                        "Infinity began with a simple belief: advertising must understand people before it can influence them.",
                        "For nearly three decades, we have helped Indian and international brands communicate across audiences, categories, markets and mediums. Our experience spans creative campaigns, media, digital, films, events, rural marketing, production and national execution.",
                        "The media landscape has transformed. Our curiosity, accountability and commitment to the work have not.",
                    ],
                    highlights: [
                        { title: "25+ YEARS IN", subtitle: "ADVERTISING" },
                        { title: "INS-ACCREDITED", subtitle: "AGENCY" },
                        { title: "PAN-INDIA", subtitle: "CAPABILITIES" },
                        { title: "MULTI-DISCIPLINARY", subtitle: "TEAM" },
                    ],
                    ctaLabel: "DISCOVER INFINITY",
                    ctaLink: "/about",
                },
            },
            {
                sectionKey: "insights",
                label: "Insights",
                type: "reusable-cms-managed",
                order: 7,
                isVisible: true,
                content: {
                    heading: "INSIGHTS",
                    ctaLabel: "VIEW ALL INSIGHTS",
                    ctaLink: "/insights",
                },
                cmsConfig: {
                    module: "insights",
                    selectionMode: "latest",
                    limit: 3,
                    selectedIds: [],
                },
            },
        ],
    },
    {
        pageKey: "what-we-do",
        title: "What We Do",
        route: "/what-we-do",
        sections: [
            {
                sectionKey: "hero",
                label: "Hero Banner",
                type: "page-managed",
                order: 1,
                isVisible: true,
                content: {
                    backgroundImage: "/defaults/what-we-do/hero.webp",
                    backgroundAlt: "Abstract dark waves background",
                    heading: "EVERYTHING A BRAND NEEDS\nTO MOVE FORWARD",
                    subtitle:
                        "Strategy, creativity, media and execution connected through one accountable agency team.",
                },
            },
            {
                sectionKey: "capabilities",
                label: "Capabilities",
                type: "page-managed",
                order: 2,
                isVisible: true,
                content: {
                    leftIntro:
                        "When human imagination meets AI intelligence, possibilities expand. Together, they inspire bolder ideas, unlock smarter solutions, and create brand experiences that feel more meaningful, personal, and impactful.",
                    headline:
                        "HUMAN CREATIVITY AND AI\nINTELLIGENCE WORKING TOGETHER\nTO CREATE SMARTER, MORE\nMEANINGFUL BRAND EXPERIENCES.",
                    capabilities: [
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
                    ],
                },
            },
            {
                sectionKey: "key-projects",
                label: "Key Projects",
                type: "reusable-cms-managed",
                order: 3,
                isVisible: true,
                content: {
                    heading: "KEY\nPROJECTS",
                },
                cmsConfig: {
                    module: "works",
                    selectionMode: "key-projects",
                    limit: 6,
                    selectedIds: [],
                },
            },
        ],
    },
    {
        pageKey: "careers",
        title: "Career",
        route: "/careers",
        sections: [
            {
                sectionKey: "hero",
                label: "Hero Banner",
                type: "page-managed",
                order: 1,
                isVisible: true,
                content: {
                    backgroundImage: "/defaults/careers/hero.webp",
                    backgroundAlt: "Infinity Advertising Workspace",
                    heading: "SHAPE YOUR CAREER.\nSHAPE THE FUTURE.",
                },
            },
            {
                sectionKey: "join-team",
                label: "Join The Team",
                type: "page-managed",
                order: 2,
                isVisible: true,
                content: {
                    heading: "BUILD THE FUTURE OF\nMARKETING",
                    highlightedWord: "WITH US",
                    image: "/defaults/careers/joinTeam.webp",
                    imageAlt: "Team member at Infinity",
                    subheading: "JOIN THE TEAM",
                    description:
                        "At Infinity, you'll create with bold thinkers across the entire customer experience to solve meaningful challenges for the world's leading brands. Here, ambition is measured not only by the standard of our craft, but by the impact we make for our clients, our communities and each other.",
                },
            },
            {
                sectionKey: "why-work",
                label: "Why Work At Infinity",
                type: "page-managed",
                order: 3,
                isVisible: true,
                content: {
                    heading: "WHY WORK AT INFINITY",
                    reasons: [
                        {
                            icon: "Brain",
                            title: "Build Work People Remember",
                            description:
                                "At Infinity, you won't just execute briefs—you'll help shape brand stories across industries. Our teams work across categories such as education, automotive, FMCG, heavy machinery, healthcare, real estate, and consumer technology, solving complex growth challenges with bold, thoughtful work.",
                            bullets: [],
                        },
                        {
                            icon: "Handshake",
                            title: "Life at Infinity",
                            description:
                                "Our culture is built on trust, curiosity, and ownership. This is a place where ideas are challenged, voices are heard, and learning never stops. Whether you're a designer shaping brand systems, a strategist defining growth roadmaps, or a technologist building platforms, you'll find space to experiment, grow, and lead.",
                            bullets: [],
                        },
                        {
                            icon: "Sparkles",
                            title: "What We Believe In",
                            description: "",
                            bullets: [
                                "Partnership and creativity that drives measurable growth",
                                "Continuous learning and skill evolution",
                                "Ownership, accountability, and trust",
                                "Diversity of thought, background, and experience",
                                "Building careers, not just roles",
                            ],
                        },
                        {
                            icon: "Lightbulb",
                            title: "Learning",
                            description:
                                "We foster a culture where questions and curiosity are encouraged, with platforms that enhance skills and accelerate growth, including Infinity.",
                            bullets: [],
                        },
                        {
                            icon: "Sun",
                            title: "Impact",
                            description:
                                "We work together to drive meaningful results, taking pride in work with real value and purpose through programs like Impact+, our sustainable social impact initiative.",
                            bullets: [],
                        },
                    ],
                },
            },
            {
                sectionKey: "our-people",
                label: "Our People",
                type: "page-managed",
                order: 4,
                isVisible: true,
                content: {
                    heading: "OUR PEOPLE",
                    description:
                        "Collaboration is alive and well at Infinity. We champion ideas, challenge perspectives and build things people actually use. Across strategy, design, storytelling, data and content, together we can create impactful work that shapes the future of experience.",
                    galleryImages: [
                        {
                            image: "/defaults/careers/ourPeople1.webp",
                            alt: "Infinity office corridor",
                        },
                        {
                            image: "/defaults/careers/ourPeople2.webp",
                            alt: "Team collaboration",
                        },
                        {
                            image: "/defaults/careers/ourPeople3.webp",
                            alt: "Office studio space",
                        },
                    ],
                },
            },
            {
                sectionKey: "open-positions",
                label: "Open Positions",
                type: "reusable-cms-managed",
                order: 5,
                isVisible: true,
                content: {
                    heading: "YOUR NEXT JOB.",
                    emptyMessage: "No open roles right now. Check back soon!",
                },
                cmsConfig: {
                    module: "jobs",
                    selectionMode: "active",
                    limit: 50,
                    selectedIds: [],
                },
            },
        ],
    },
    {
        pageKey: "about",
        title: "About",
        route: "/about",
        sections: [
            {
                sectionKey: "story-values",
                label: "Our Story & Values",
                type: "page-managed",
                order: 1,
                isVisible: true,
                content: {
                    heading: "WE ARE\nINFINITY.",
                    introStatement:
                        "an independent advertising agency built in India and working across ideas, media, markets and execution.",
                    storyHeading: "OUR STORY",
                    storyParagraphs: [
                        "Infinity was founded in 1999 with the ambition to build an agency that combined creative thinking with the ability to deliver in the real world.",
                        "Since then, we have worked with Indian and international brands across automotive, construction equipment, consumer durables, healthcare, technology, FMCG, real estate, government and institutional categories.",
                        "From campaigns and media to digital, films, experiences and national execution, we have continued to evolve with the industry while remaining accountable for the quality of the final work.",
                    ],
                    values: [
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
                    ],
                },
            },
            {
                sectionKey: "leadership",
                label: "Leadership",
                type: "page-managed",
                order: 2,
                isVisible: true,
                content: {
                    heading: "LEADERSHIP",
                    leaders: [
                        {
                            name: "Harshita Adlakha",
                            role: "International Sales Director",
                            image: "/defaults/about/leadership1.webp",
                            featured: false,
                        },
                        {
                            name: "Ajay Adlakha",
                            role: "Founder and Managing Director",
                            image: "/defaults/about/leadership2.webp",
                            featured: true,
                        },
                        {
                            name: "Satyendra Malik",
                            role: "Chief Executive Officer",
                            image: "/defaults/about/leadership3.webp",
                            featured: false,
                        },
                    ],
                },
            },
            {
                sectionKey: "awards",
                label: "Awards & Recognition",
                type: "page-managed",
                order: 3,
                isVisible: true,
                content: {
                    heading: "AWARDS AND\nRECOGNITION",
                    subheading: "Work That Has\nEarned Recognition.",
                    bannerImage: "/defaults/about/awards.webp",
                    bannerAlt: "Infinity Advertising Awards and Recognition",
                },
            },
            {
                sectionKey: "book",
                label: "Our Book",
                type: "page-managed",
                order: 4,
                isVisible: true,
                content: {
                    eyebrow: "OUR BOOK",
                    title: "WHY NOBODY CARES FOR YOUR BRAND",
                    authorLine: "AJAY ADLAKHA | AVAILABLE NOW",
                    bookImage: "/defaults/about/book.webp",
                    audienceTitle: "Brand Conscious Entrepreneurs",
                    audienceSubtitle:
                        "A practical guide for founders and marketers building meaningful brands in competitive markets.",
                    leadText:
                        "We don't approach adaptation from a production-only mindset. We come from the world of brand.",
                    description:
                        "This book distills decades of real-world advertising experience into actionable principles—helping you cut through noise, earn attention, and build a brand people genuinely care about.",
                    highlights: [
                        "An insider look at how brands build lasting consumer trust across digital, print, retail and experiential touchpoints.",
                        "Proven frameworks from 25+ years of building Indian and global brands.",
                        "Real-world case studies from across India—from metros to emerging markets.",
                        "Bridging strategy and execution.",
                    ],
                    authorName: "AJAY ADLAKHA",
                    authorRole: "Managing Director, Infinity Advertising Network",
                    authorAvatar: "/defaults/about/leadership2.webp",
                    ctaLabel: "BUY NOW",
                    ctaLink: "#buy-now",
                },
            },
        ],
    },
    {
        pageKey: "contact",
        title: "Contact Us",
        route: "/contact",
        sections: [
            {
                sectionKey: "hero",
                label: "Hero Banner",
                type: "page-managed",
                order: 1,
                isVisible: true,
                content: {
                    backgroundImage: "/defaults/contact/contactHero.webp",
                    backgroundAlt: "Infinity Advertising Office",
                    heading: "LET'S DO SOMETHING\nIMPOSSIBLE",
                    italicWord: "TOGETHER",
                },
            },
            {
                sectionKey: "contact-form",
                label: "Contact Details & Inquiry Form",
                type: "page-managed",
                order: 2,
                isVisible: true,
                content: {
                    detailsHeading: "CONTACT US",
                    addressLines: [
                        "15D One Corporate Park, 10th Floor,",
                        "NH-44, Faridabad 121003, Haryana,",
                        "India.",
                    ],
                    phoneLabel: "Mob:",
                    phoneValue: "+91 84484 41277",
                    emailLabel: "Email:",
                    emailValue: "info@infinityadvt.com",
                    formHeading: "I'M INQUIRING",
                    formHeadingItalic: "ABOUT",
                    inquiryOptions: [
                        "Brand & Creative",
                        "Media Planning",
                        "Digital & Social",
                        "Films & Content",
                        "Experiences & Activations",
                        "Careers / General",
                    ],
                    submitLabel: "CONTACT US",
                },
            },
            {
                sectionKey: "map",
                label: "Location Map",
                type: "page-managed",
                order: 3,
                isVisible: true,
                content: {
                    iframeTitle: "Infinity Advertising Network Location",
                    embedUrl:
                        "https://www.google.com/maps?q=Infinity+Advertising+Network+Faridabad+Haryana&output=embed",
                },
            },
        ],
    },
];

async function seedPages() {
    const mongoUri = process.env.MONGO_URI?.trim();
    if (!mongoUri) {
        throw new Error("MONGO_URI is required in environment variables.");
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB.");

    for (const pageDef of INITIAL_PAGES) {
        const existing = await Page.findOne({ pageKey: pageDef.pageKey });

        if (!existing) {
            await Page.create(pageDef);
            console.log(`Created page "${pageDef.pageKey}" with ${pageDef.sections.length} sections.`);
            continue;
        }

        const existingKeys = new Set(existing.sections.map((s) => s.sectionKey));
        const missingSections = pageDef.sections.filter(
            (s) => !existingKeys.has(s.sectionKey)
        );

        if (missingSections.length > 0) {
            await Page.updateOne(
                { pageKey: pageDef.pageKey },
                { $push: { sections: { $each: missingSections } } }
            );
            console.log(
                `Added ${missingSections.length} missing section(s) to "${pageDef.pageKey}": ${missingSections
                    .map((s) => s.sectionKey)
                    .join(", ")}`
            );
        } else {
            console.log(`Skipped "${pageDef.pageKey}" (already exists, no overwrites).`);
        }
    }

    console.log("Page seeding completed safely.");
}

seedPages()
    .catch((error) => {
        console.error("Page seed failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
