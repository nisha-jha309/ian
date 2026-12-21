import EventGallery from "./eventGallery";
import EventImpactSection from "./eventImpact";

export default function EventCaseStudyBlock({ event }) {
    return (
        <article className="w-full bg-[#F5F5F5] pt-10 sm:pt-14 lg:pt-16">
            {/* Centered Event Header */}
            <header className="mx-auto max-w-[1100px] px-4 pb-6 text-center sm:px-6 sm:pb-8 lg:pb-10">
                {event.subtitle && (
                    <p className="font-['Inter',sans-serif] text-[10px] font-medium tracking-[0.2em] text-[#666666] uppercase sm:text-xs">
                        {event.subtitle}
                    </p>
                )}
                <h2 className="mt-1.5 font-['Outfit',sans-serif] text-xl font-medium tracking-wide text-[#111111] uppercase sm:text-2xl md:text-3xl lg:text-[34px]">
                    {event.title}
                </h2>
            </header>

            {/* Event Media Gallery */}
            <EventGallery rows={event.galleryRows} />

            {/* Event Impact / Results Block */}
            <EventImpactSection
                heading={event.impactHeading}
                rows={event.impactRows}
            />
        </article>
    );
}