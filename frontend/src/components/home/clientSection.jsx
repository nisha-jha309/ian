import { useEffect, useState } from "react";
import axios from "axios";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export default function ClientsSection({ section }) {
    const [clients, setClients] = useState([]);

    const heading = section?.content?.heading || "OUR CLIENTS";
    const subheading =
        section?.content?.subheading ?? "Trusted by Leading Brands Across Industries";
    const sectionItems = Array.isArray(section?.items) ? section.items : null;

    useEffect(() => {
        if (section?.isVisible === false) return;

        if (sectionItems) {
            setClients(
                sectionItems
                    .filter((client) => client?.name && client?.logo)
                    .map((client) => ({
                        id: client._id || client.name,
                        name: client.name,
                        logo: resolveMediaUrl(client.logo),
                    }))
            );
            return;
        }

        let cancelled = false;

        axios
            .get(`${API_BASE_URL}/public/clients`, {
                params: { page: 1, limit: 50, sortBy: "displayOrder", sortOrder: "asc" },
            })
            .then(({ data }) => {
                if (cancelled) return;
                const items = Array.isArray(data?.items) ? data.items : [];
                setClients(
                    items
                        .filter((client) => client?.name && client?.logo)
                        .map((client) => ({
                            id: client._id || client.name,
                            name: client.name,
                            logo: resolveMediaUrl(client.logo),
                        }))
                );
            })
            .catch(() => {
                if (!cancelled) setClients([]);
            });

        return () => {
            cancelled = true;
        };
    }, [section?.isVisible, sectionItems]);

    if (section?.isVisible === false) return null;

    return (
        <section className="w-full bg-[#EEEEEE] font-['Outfit',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[80px]">
                {/* Heading & Subheading */}
                <div className="mb-10 text-center sm:mb-12 lg:mb-16">
                    <h2 className="text-[32px] leading-tight font-normal tracking-wide uppercase sm:text-[44px] lg:text-[56px]">
                        {heading}
                    </h2>
                    {subheading && (
                        <p className="mt-2 text-xs font-light text-[#444444] sm:text-sm lg:text-base">
                            {subheading}
                        </p>
                    )}
                </div>

                {/* Marquee Container with Left & Right Fade Edges */}
                {clients.length > 0 && (
                    <div className="relative w-full overflow-hidden">
                        {/* Left Fade */}
                        <div className="pointer-events-none absolute top-0 left-0 z-10 h-full w-12 bg-gradient-to-r from-[#EEEEEE] to-transparent sm:w-24 lg:w-36" />

                        {/* Right Fade */}
                        <div className="pointer-events-none absolute top-0 right-0 z-10 h-full w-12 bg-gradient-to-l from-[#EEEEEE] to-transparent sm:w-24 lg:w-36" />

                        {/* Marquee Track (Duplicated list for seamless infinite loop) */}
                        <div className="animate-marquee items-center">
                            {[...clients, ...clients].map((client, index) => (
                                <div
                                    key={`${client.id}-${index}`}
                                    className="mx-6 flex shrink-0 items-center justify-center sm:mx-10 lg:mx-14"
                                >
                                    <img
                                        src={client.logo}
                                        alt={client.name}
                                        className="h-8 w-auto max-w-[130px] object-contain sm:h-10 sm:max-w-[160px] lg:h-12 lg:max-w-[190px]"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
