import * as workService from "../services/workService.js";

export async function createWork(req, res) {
    const work = await workService.createWork(req.validatedBody);
    return res.status(201).json({ success: true, data: work });
}

export async function listAdminWorks(req, res) {
    const result = await workService.listWorks(req.query, { publicOnly: false });
    return res.status(200).json({ success: true, ...result });
}

export async function listPublicWorks(req, res) {
    const result = await workService.listWorks(req.query, { publicOnly: true });
    return res.status(200).json({ success: true, ...result });
}

export async function getWork(req, res) {
    const work = await workService.getWorkById(req.params.id);
    return res.status(200).json({ success: true, data: work });
}

export async function getPublicWorkBySlug(req, res) {
    const work = await workService.getPublishedWorkBySlug(req.params.slug);
    return res.status(200).json({ success: true, data: work });
}

export async function updateWork(req, res) {
    const work = await workService.updateWork(req.params.id, req.validatedBody);
    return res.status(200).json({ success: true, data: work });
}

export async function deleteWork(req, res) {
    await workService.deleteWork(req.params.id);
    return res.status(200).json({ success: true, message: "Work deleted successfully." });
}
