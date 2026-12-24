import React, { useEffect, useState } from "react";
import axios from "axios";
import EventExpoSection from "../../components/eventExpo/eventExpoSection";
import { resolveMediaUrl } from "../../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function mapCmsEventToSection(event) {
    const points = Array.isArray(event?.summaryPoints) ? event.summaryPoints : [];

    const details = points
        .filter((pt) => pt.contentType === "description")
        .map((pt) => ({
            label: pt.title,
            text: pt.description,
        }));

    const results = points
        .filter((pt) => pt.contentType === "resultStats" && Array.isArray(pt.resultStats))
        .flatMap((pt) =>
            pt.resultStats.map((stat) => ({
                value: stat.number,
                label: stat.title,
            }))
        );

    const images = (Array.isArray(event?.banners) ? event.banners : [])
        .filter(Boolean)
        .map((url, idx) => ({
            src: resolveMediaUrl(url),
            alt: `${event.name} Banner ${idx + 1}`,
        }));

    return {
        id: event._id || event.name,
        title: event.name,
        images,
        summary: {
            details,
            results,
        },
    };
}

const EventExpo = () => {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        let cancelled = false;

        axios
            .get(`${API_BASE_URL}/public/events`, {
                params: { page: 1, limit: 50, sortBy: "displayOrder", sortOrder: "asc" },
            })
            .then(({ data }) => {
                if (cancelled) return;
                const items = Array.isArray(data?.items) ? data.items : [];
                setEvents(items.map(mapCmsEventToSection));
            })
            .catch(() => {
                if (!cancelled) setEvents([]);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <main className="w-full min-h-screen bg-[#f4f4f4]">
            {events.map((event) => (
                <EventExpoSection key={event.id} event={event} />
            ))}
        </main>
    );
};

export default EventExpo;