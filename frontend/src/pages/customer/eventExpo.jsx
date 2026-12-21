import { useEffect } from "react";
import { eventsExpoData } from "../../data/eventExpoData";
import EventCaseStudyBlock from "../../components/eventExpo/eventCaseStudy";

export default function EventsExpo() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <main className="w-full overflow-x-hidden bg-[#F5F5F5]">
            {eventsExpoData.map((event) => (
                <EventCaseStudyBlock key={event.id} event={event} />
            ))}
        </main>
    );
}