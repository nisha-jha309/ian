import careerHero from "../../assets/images/career/careerHero.webp"
export default function CareerHero() {
    return (
        <section className="relative flex h-[calc(100svh-64px)] w-full items-end overflow-hidden bg-[#111111] font-['Outfit',sans-serif] sm:h-[calc(100svh-72px)] lg:h-[calc(100svh-80px)]">
            {/* Background Office Image */}
            <img
                src={careerHero}
                alt="Infinity Advertising Workspace"
                className="absolute inset-0 h-full w-full object-cover object-center grayscale"
            />

            {/* Dark Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" />

            {/* Bottom-Left Headline */}
            <div className="relative z-10 mx-auto w-full max-w-[1820px] px-4 pb-10 sm:px-6 sm:pb-14 md:px-10 lg:px-16 lg:pb-16 xl:px-[80px] xl:pb-20">
                <h1 className="text-[30px] leading-[1.12] font-light tracking-tight text-white uppercase sm:text-[46px] md:text-[58px] lg:text-[70px] xl:text-[84px] 2xl:text-[96px]">
                    SHAPE YOUR CAREER.
                    <br />
                    SHAPE THE FUTURE.
                </h1>
            </div>
        </section>
    );
}