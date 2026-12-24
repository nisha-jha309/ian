import * as eventService from "../services/eventService.js";

export async function createEvent(req, res) {
    const event = await eventService.createEvent(req.validatedBody);
    return res.status(201).json({ success: true, data: event });
}

export async function listAdminEvents(req, res) {
    const result = await eventService.listEvents(req.query, { publicOnly: false });
    return res.status(200).json({ success: true, ...result });
}

export async function listPublicEvents(req, res) {
    const result = await eventService.listEvents(req.query, { publicOnly: true });
    return res.status(200).json({ success: true, ...result });
}

export async function getEvent(req, res) {
    const event = await eventService.getEventById(req.params.id);
    return res.status(200).json({ success: true, data: event });
}

export async function getPublicEventBySlug(req, res) {
    const event = await eventService.getPublishedEventBySlug(req.params.slug);
    return res.status(200).json({ success: true, data: event });
}

export async function updateEvent(req, res) {
    const event = await eventService.updateEvent(req.params.id, req.validatedBody);
    return res.status(200).json({ success: true, data: event });
}

export async function deleteEvent(req, res) {
    await eventService.deleteEvent(req.params.id);
    return res.status(200).json({ success: true, message: "Event deleted successfully." });
}
