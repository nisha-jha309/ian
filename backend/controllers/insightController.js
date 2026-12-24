import * as insightService from "../services/insightService.js";

export async function createInsight(req, res) {
    const insight = await insightService.createInsight(req.validatedBody);
    return res.status(201).json({ success: true, data: insight });
}

export async function listAdminInsights(req, res) {
    const result = await insightService.listInsights(req.query, { publicOnly: false });
    return res.status(200).json({ success: true, ...result });
}

export async function listPublicInsights(req, res) {
    const result = await insightService.listInsights(req.query, { publicOnly: true });
    return res.status(200).json({ success: true, ...result });
}

export async function getInsight(req, res) {
    const insight = await insightService.getInsightById(req.params.id);
    return res.status(200).json({ success: true, data: insight });
}

export async function getPublicInsightBySlug(req, res) {
    const insight = await insightService.getPublishedInsightBySlug(req.params.slug);
    return res.status(200).json({ success: true, data: insight });
}

export async function updateInsight(req, res) {
    const insight = await insightService.updateInsight(req.params.id, req.validatedBody);
    return res.status(200).json({ success: true, data: insight });
}

export async function deleteInsight(req, res) {
    await insightService.deleteInsight(req.params.id);
    return res.status(200).json({ success: true, message: "Insight deleted successfully." });
}
