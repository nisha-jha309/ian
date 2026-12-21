import jcb from "../../assets/images/clients/jcb.webp"
import surya from "../../assets/images/clients/surya.webp"
import lg from "../../assets/images/clients/lg.webp"
import cocacola from "../../assets/images/clients/Coca-Cola.webp"
import tecno from "../../assets/images/clients/techno.webp"
import hmd from "../../assets/images/clients/HMD.webp"
import euro from "../../assets/images/clients/eurogriptyres.webp"
const clients = [
    { name: "JCB", logo: jcb },
    { name: "Surya", logo: surya },
    { name: "LG", logo: lg },
    { name: "Coca-Cola", logo: cocacola },
    { name: "Tecno", logo: tecno },
    { name: "HMD", logo: hmd },
    { name: "Eurogrip", logo: euro },
];

export default function ClientsSection() {
    return (
        <section className="w-full bg-[#EEEEEE] font-['Outfit',sans-serif] text-[#111111]">
            <div className="mx-auto w-full max-w-[1820px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[80px]">
                {/* Heading & Subheading */}
                <div className="mb-10 text-center sm:mb-12 lg:mb-16">
                    <h2 className="text-[32px] leading-tight font-normal tracking-wide uppercase sm:text-[44px] lg:text-[56px]">
                        OUR CLIENTS
                    </h2>
                    <p className="mt-2 text-xs font-light text-[#444444] sm:text-sm lg:text-base">
                        Trusted by Leading Brands Across Industries
                    </p>
                </div>

                {/* Marquee Container with Left & Right Fade Edges */}
                <div className="relative w-full overflow-hidden">
                    {/* Left Fade */}
                    <div className="pointer-events-none absolute top-0 left-0 z-10 h-full w-12 bg-gradient-to-r from-[#EEEEEE] to-transparent sm:w-24 lg:w-36" />

                    {/* Right Fade */}
                    <div className="pointer-events-none absolute top-0 right-0 z-10 h-full w-12 bg-gradient-to-l from-[#EEEEEE] to-transparent sm:w-24 lg:w-36" />

                    {/* Marquee Track (Duplicated list for seamless infinite loop) */}
                    <div className="animate-marquee items-center">
                        {[...clients, ...clients].map((client, index) => (
                            <div
                                key={`${client.name}-${index}`}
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
            </div>
        </section>
    );
}