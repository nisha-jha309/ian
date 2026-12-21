import React from "react";
import { eventsData } from "../../data/eventExpoData"
import EventExpoSection from "../../components/eventExpo/eventExpoSection";

const EventExpo = () => {
    return (
        <main className="w-full min-h-screen bg-[#f4f4f4]">
            {eventsData.map((event) => (
                <EventExpoSection key={event.id} event={event} />
            ))}
        </main>
    );
};

export default EventExpo;