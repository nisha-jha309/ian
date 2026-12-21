import ipl1 from "../assets/images/events/ipl1.webp"
import ipl2 from "../assets/images/events/ipl2.webp"
import ipl3 from "../assets/images/events/ipl3.webp"
import bmx1 from "../assets/images/events/bmx1.webp"
import bmx2 from "../assets/images/events/bmx2.webp"
import bmx3 from "../assets/images/events/bmx3.webp"
import bmx4 from "../assets/images/events/bmx4.webp"
import juice1 from "../assets/images/events/juice1.webp"
import juice2 from "../assets/images/events/juice2.webp"
import juice3 from "../assets/images/events/juice3.webp"
import thumsup1 from "../assets/images/events/thumsup1.webp"
import thumsup2 from "../assets/images/events/thumsup2.webp"
import thumsup3 from "../assets/images/events/thumsup3.webp"
import kumbh1 from "../assets/images/events/kumbh1.webp"
import kumbh2 from "../assets/images/events/kumbh2.webp"
import kumbh3 from "../assets/images/events/kumbh3.webp"
import kumbh4 from "../assets/images/events/kumbh4.webp"
import trucky1 from "../assets/images/events/trucky1.webp"
import trucky2 from "../assets/images/events/trucky2.webp"
import trucky3 from "../assets/images/events/trucky3.webp"
import trucky4 from "../assets/images/events/trucky4.webp"
import trucky5 from "../assets/images/events/trucky5.webp"
export const eventsData = [
    {
        id: "delhi-daredevil-ipl-road-show",
        title: "DELHI DAREDEVIL\nIPL ROAD SHOW",
        images: [
            {
                src: ipl1,
                alt: "Coca-Cola Delhi Daredevils IPL Road Show Bus Exterior",
            },
            {
                // Note: Ye ek hi combined image hai (Interior + Front Exterior collage)
                src: ipl2,
                alt: "Road Show Bus Interior and Front View",
            },
            {
                // Note: Ye ek hi combined image hai with black background
                src: ipl3,
                alt: "Players and Fans at the Coca-Cola Activation",
                wrapperClass: "bg-black p-4 md:p-8", // Dark frame jaisa aapke design mein hai
            },
        ],
        summary: {
            details: [
                {
                    label: "Brief",
                    text: "Replace this with your actual brief text for Delhi Daredevil IPL Road Show.",
                },
                {
                    label: "Solution",
                    text: "Replace this with your actual solution text describing the bus activation and fan engagement.",
                },
            ],
            results: [
                { value: "14", label: "Cities" },
                { value: "5", label: "Weeks" },
                { value: "30", label: "Days" },
            ],
        },
    },
    {
        id: "bmx-carnival",
        title: "FIRST TIME IN INDIA\nBMX CARNIVAL",
        images: [
            {
                src: bmx1,
                alt: "BMX Carnival Outdoor Ramp and Stage Setup",
            },
            {
                src: bmx2,
                alt: "BMX Rider Performing Stunt with Fireworks",
            },
            {
                // Single combined image of night stunts
                src: bmx3,
                alt: "BMX Night Stunts Collage",
                wrapperClass: "bg-white p-3 md:p-6",
            },
            {
                // Single combined image of Thums Up Thunder Wheels
                src: bmx4,
                alt: "Thums Up Thunder Wheels Carnival",
                wrapperClass: "bg-white px-3 pb-3 md:px-6 md:pb-6",
            },
        ],
        summary: {
            details: [
                {
                    label: "Brief",
                    text: "Replace this with your actual brief text for the BMX Carnival.",
                },
                {
                    label: "Solution",
                    text: "Replace this with your actual solution text covering the stunt arena and crowd experience.",
                },
            ],
            results: [
                { value: "7", label: "Cities Covered" },
                { value: "5", label: "Shows Performed" },
            ],
        },
    },
    {
        id: "coke-juicy-fanta-launch",
        title: "COKE JUICY+, FANTA+,\nAPPLE SPARKLE LAUNCH",
        images: [
            {
                src: juice1,
                alt: "Team on Stage for Sprite Launch",
            },
            {
                src: juice2,
                alt: "Fanta Juicy and Apple Sparkle Main Stage",
            },
            {
                src: juice3,
                alt: "Team Holding New Product Launch Props",
            },
        ],
        summary: {
            details: [
                {
                    label: "Brief",
                    text: "Replace this with your actual brief text for the multi-product beverage launch.",
                },
                {
                    label: "Solution",
                    text: "Replace this with your actual solution text for the launch event and retail showcase.",
                },
            ],
            results: [
                { value: "6", label: "Cities Launch" },
                { value: "3", label: "Brands Launched" },
                { value: "3", label: "Months Campaign" },
            ],
        },
    },
    {
        id: "thums-up-charged-launch",
        title: "THUMS UP\nCHARGED LAUNCH",
        images: [
            {
                src: thumsup1,
                alt: "Thums Up Charged Lightning Entry Tunnel",
            },
            {
                src: thumsup2,
                alt: "Thums Up Charged Main Stage",
            },
            {
                // Single combined image (3-part horizontal collage)
                src: thumsup3,
                alt: "Thums Up Charged Photo Booth and Experience Zone",
                wrapperClass: "bg-white p-3 md:p-5",
            },
        ],
        summary: {
            details: [
                {
                    label: "Brief",
                    text: "Replace this with your actual brief text for Thums Up Charged Launch.",
                },
                {
                    label: "Solution",
                    text: "Replace this with your actual solution text for the thunder-themed stage and entry tunnel.",
                },
            ],
            results: [], // Empty array kyunki is section mein results nahi dikh rahe
        },
    },
    {
        id: "kumbh-mela-2019",
        title: "KUMBH MELA\n2019",
        images: [
            {
                src: kumbh1,
                alt: "Coca-Cola Branding on Poles at Kumbh Mela",
            },
            {
                src: kumbh2,
                alt: "Illuminated Watchtower Branding at Night",
            },
            {
                src: kumbh3,
                alt: "Branded Boats at Kumbh Mela Ghat",
            },
            {
                // Single combined image of night pyramid branding
                src: kumbh4,
                alt: "Kumbh Mela Branding Pillars at Night",
                wrapperClass: "bg-white p-3 md:p-5",
            },
        ],
        summary: {
            details: [
                {
                    label: "Branding\nRights",
                    text: "Replace this with your actual branding rights and execution details for Kumbh Mela 2019.",
                },
            ],
            results: [],
        },
    },
    {
        id: "launch-of-truck-tyres",
        title: "LAUNCH OF\nTRUCK TYRES",
        images: [
            {
                src: trucky1,
                alt: "Continental Truck Tyres Main Stage",
            },
            {
                src: trucky2,
                alt: "Bhangra and Cultural Performance on Ramp",
            },
            {
                src: trucky3,
                alt: "Truck-Themed Photo Booth Setup",
            },
            {
                src: trucky4,
                alt: "Keynote Speaker at the Launch Event",
            },
            {
                src: trucky5,
                alt: "Full Ballroom Audience View",
            },
        ],
        summary: {
            details: [
                {
                    label: "Brief",
                    text: "Replace this with your actual brief text for the Continental Truck Tyres launch.",
                },
                {
                    label: "Solution",
                    text: "Replace this with your actual solution text describing the stage, performances, and photo zone.",
                },
            ],
            results: [],
        },
    },
];