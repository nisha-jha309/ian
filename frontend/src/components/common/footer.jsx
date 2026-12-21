import { Link } from "react-router-dom";
import {
    FaFacebookF,
    FaInstagram,
    FaXTwitter,
    FaYoutube,
    FaWhatsapp,
    FaBehance,
} from "react-icons/fa6";

const leftLinks = [
    { name: "Privacy Policy", path: "/privacy-policy" },
    { name: "Cookies", path: "/cookies" },
];

const rightLinks = [
    { name: "Subscribe", path: "/subscribe" },
    { name: "Connect", path: "/contact" },
    { name: "Location", path: "/location" },
    { name: "Sitemap", path: "/sitemap" },
];

const socialLinks = [
    {
        name: "Facebook",
        href: "https://facebook.com",
        icon: FaFacebookF,
        color: "text-[#1877F2]",
    },
    {
        name: "Instagram",
        href: "https://instagram.com",
        icon: FaInstagram,
        color: "text-[#E4405F]",
    },
    {
        name: "X",
        href: "https://x.com",
        icon: FaXTwitter,
        color: "text-[#111111]",
    },
    {
        name: "YouTube",
        href: "https://youtube.com",
        icon: FaYoutube,
        color: "text-[#FF0000]",
    },
    {
        name: "WhatsApp",
        href: "https://wa.me/918448441277",
        icon: FaWhatsapp,
        color: "text-[#25D366]",
    },
    {
        name: "Behance",
        href: "https://behance.net",
        icon: FaBehance,
        color: "text-[#111111]",
    },
];

export default function Footer() {
    return (
        <footer className="w-full border-t border-black/10 bg-white font-['Inter',sans-serif] text-[#222222]">
            <div className="mx-auto flex w-full max-w-[1820px] flex-col items-center justify-between gap-5 px-4 py-6 sm:px-6 lg:h-[80px] lg:flex-row lg:gap-0 lg:px-8 lg:py-0">
                {/* Left Links */}
                <ul className="order-2 flex flex-wrap items-center justify-center gap-5 sm:gap-7 lg:order-1 lg:justify-start">
                    {leftLinks.map((link) => (
                        <li key={link.path}>
                            <Link
                                to={link.path}
                                className="text-xs font-normal text-[#333333] transition-colors duration-200 hover:text-[#111111] hover:underline sm:text-sm"
                            >
                                {link.name}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Center Social Icons */}
                <div className="order-1 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 lg:order-2">
                    {socialLinks.map((social) => {
                        const Icon = social.icon;
                        return (
                            <a
                                key={social.name}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={social.name}
                                className={`flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FECC00] hover:shadow-sm sm:h-10 sm:w-10 ${social.color}`}
                            >
                                <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                            </a>
                        );
                    })}
                </div>

                {/* Right Links */}
                <ul className="order-3 flex flex-wrap items-center justify-center gap-5 sm:gap-7 lg:justify-end">
                    {rightLinks.map((link) => (
                        <li key={link.path}>
                            <Link
                                to={link.path}
                                className="text-xs font-normal text-[#333333] transition-colors duration-200 hover:text-[#111111] hover:underline sm:text-sm"
                            >
                                {link.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </footer>
    );
}