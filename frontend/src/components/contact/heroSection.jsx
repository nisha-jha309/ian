import contactHero from "../../assets/images/contact/contactHero.webp"
export default function ContactHero() {
    return (
        <section className="relative flex h-[calc(100svh-64px)] w-full items-end overflow-hidden bg-[#111111] font-['Outfit',sans-serif] sm:h-[calc(100svh-72px)] lg:h-[calc(100svh-80px)]">
            {/* Background Office Image */}
            <img
                src={contactHero}
                alt="Infinity Advertising Office"
                className="absolute inset-0 h-full w-full object-cover object-center grayscale"
            />

            {/* Dark Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

            {/* Bottom-Left Headline */}
            <div className="relative z-10 mx-auto w-full max-w-[1820px] px-4 pb-10 sm:px-6 sm:pb-14 md:px-10 lg:px-16 lg:pb-16 xl:px-[80px] xl:pb-20">
                <h1 className="text-[28px] leading-[1.12] font-light tracking-tight text-white uppercase sm:text-[42px] md:text-[54px] lg:text-[66px] xl:text-[80px] 2xl:text-[92px]">
                    LET'S DO SOMETHING
                    <br />
                    IMPOSSIBLE <span className="italic">TOGETHER</span>
                </h1>
            </div>
        </section>
    );
}