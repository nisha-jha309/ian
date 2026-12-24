import * as jobService from "../services/jobService.js";

export async function createJob(req, res) {
    const job = await jobService.createJob(req.validatedBody);
    return res.status(201).json({ success: true, data: job });
}

export async function listAdminJobs(req, res) {
    const result = await jobService.listJobs(req.query, { publicOnly: false });
    return res.status(200).json({ success: true, ...result });
}

export async function listPublicJobs(req, res) {
    const result = await jobService.listJobs(req.query, { publicOnly: true });
    return res.status(200).json({ success: true, ...result });
}

export async function getJob(req, res) {
    const job = await jobService.getJobById(req.params.id);
    return res.status(200).json({ success: true, data: job });
}

export async function getPublicJobBySlug(req, res) {
    const job = await jobService.getOpenJobBySlug(req.params.slug);
    return res.status(200).json({ success: true, data: job });
}

export async function updateJob(req, res) {
    const job = await jobService.updateJob(req.params.id, req.validatedBody);
    return res.status(200).json({ success: true, data: job });
}

export async function deleteJob(req, res) {
    await jobService.deleteJob(req.params.id);
    return res.status(200).json({ success: true, message: "Job deleted successfully." });
}
