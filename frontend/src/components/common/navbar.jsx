import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Phone, Menu, X } from "lucide-react";

const mainLinks = [
    { name: "Work", path: "/work" },
    { name: "What We Do", path: "/what-we-do" },
    { name: "Products", path: "/products" },
    { name: "Insights", path: "/insights" },
    { name: "Careers", path: "/careers" },
];

// Secondary pages shown inside the hamburger menu on BOTH desktop & mobile
const extraLinks = [
    { name: "About Us", path: "/about" },
    { name: "Clients", path: "/clients" },
    { name: "Awards", path: "/awards" },
    { name: "Contact Us", path: "/contact" },
];

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    // Close drawer on Escape key & lock background scroll when open
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setIsOpen(false);
        };

        if (isOpen) {
            document.body.style.overflow = "hidden";
            window.addEventListener("keydown", handleKeyDown);
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const navLinkClass = ({ isActive }) =>
        `text-sm xl:text-[15px] font-normal transition-colors duration-200 hover:text-[#FECC00] ${isActive ? "text-[#FECC00]" : "text-white"
        }`;

    const drawerLinkClass = ({ isActive }) =>
        `text-base sm:text-lg font-medium transition-colors duration-200 hover:text-[#FECC00] ${isActive ? "text-[#FECC00]" : "text-white"
        }`;

    return (
        <>
            <header className="sticky top-0 z-40 h-[64px] w-full bg-[#111111] font-['Inter',sans-serif] sm:h-[72px] lg:h-[80px]">
                <div className="mx-auto flex h-full w-full max-w-[1820px] items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Left: Logo + Desktop Links */}
                    <div className="flex items-center gap-10 xl:gap-16">
                        <Link
                            to="/"
                            onClick={() => setIsOpen(false)}
                            className="flex shrink-0 items-center"
                            aria-label="Home"
                        >
                            {/* Replace with your actual logo path */}
                            <img
                                src="/logo.png"
                                alt="IAN - Infinity Advertising Network"
                                className="h-[42px] w-auto object-contain sm:h-[50px] lg:h-[58px]"
                            />
                        </Link>

                        <nav aria-label="Primary Navigation" className="hidden lg:block">
                            <ul className="flex items-center gap-7 xl:gap-9">
                                {mainLinks.map((link) => (
                                    <li key={link.path}>
                                        <NavLink to={link.path} className={navLinkClass}>
                                            {link.name}
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>

                    {/* Right: Phone (Desktop) + Hamburger (Always visible) */}
                    <div className="flex items-center gap-5 xl:gap-7">
                        <a
                            href="tel:+918448441277"
                            className="hidden items-center gap-2 text-xs text-white transition-colors duration-200 hover:text-[#FECC00] lg:flex xl:text-sm"
                        >
                            <Phone className="h-3.5 w-3.5 shrink-0 xl:h-4 xl:w-4" strokeWidth={1.8} />
                            <span>+91 84484 41277</span>
                        </a>

                        <button
                            type="button"
                            onClick={() => setIsOpen(true)}
                            aria-label="Open menu"
                            aria-expanded={isOpen}
                            className="cursor-pointer p-1 text-white transition-colors duration-200 hover:text-[#FECC00]"
                        >
                            <Menu className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Backdrop Overlay */}
            <div
                onClick={() => setIsOpen(false)}
                className={`fixed inset-0 z-50 bg-black/65 transition-opacity duration-300 ${isOpen
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
            />

            {/* Slide-in Hamburger Drawer */}
            <aside
                aria-hidden={!isOpen}
                className={`fixed top-0 right-0 z-50 flex h-screen w-[290px] max-w-[85vw] flex-col overflow-y-auto bg-[#161616] px-6 py-6 font-['Inter',sans-serif] transition-transform duration-300 sm:w-[340px] sm:px-8 sm:py-7 ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                <div className="mb-6 flex justify-end sm:mb-8">
                    <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        aria-label="Close menu"
                        className="cursor-pointer p-1 text-white transition-colors duration-200 hover:text-[#FECC00]"
                    >
                        <X className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} />
                    </button>
                </div>

                {/* Main links: ONLY visible inside drawer on mobile/tablet */}
                <ul className="mb-5 flex flex-col gap-4 border-b border-white/15 pb-5 sm:gap-5 lg:hidden">
                    {mainLinks.map((link) => (
                        <li key={link.path}>
                            <NavLink
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={drawerLinkClass}
                            >
                                {link.name}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                {/* Extra links: Visible inside drawer on both desktop & mobile */}
                <ul className="flex flex-col gap-4 sm:gap-5">
                    {extraLinks.map((link) => (
                        <li key={link.path}>
                            <NavLink
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={drawerLinkClass}
                            >
                                {link.name}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                {/* Phone number inside drawer on mobile/tablet */}
                <div className="mt-auto border-t border-white/15 pt-6 sm:pt-7 lg:hidden">
                    <a
                        href="tel:+918448441277"
                        className="flex items-center gap-2 text-sm text-white transition-colors duration-200 hover:text-[#FECC00] sm:text-base"
                    >
                        <Phone className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                        <span>+91 84484 41277</span>
                    </a>
                </div>
            </aside>
        </>
    );
}