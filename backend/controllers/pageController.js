import * as pageService from "../services/pageService.js";

export async function listAdminPages(_req, res) {
    const pages = await pageService.listAdminPages();
    return res.status(200).json({ success: true, items: pages });
}

export async function getAdminPage(req, res) {
    const page = await pageService.getAdminPageByKey(req.params.pageKey);
    return res.status(200).json({ success: true, data: page });
}

export async function updatePageSection(req, res) {
    const section = await pageService.updatePageSection(
        req.params.pageKey,
        req.params.sectionKey,
        req.body
    );
    return res.status(200).json({ success: true, data: section });
}

export async function updatePageSectionVisibility(req, res) {
    const section = await pageService.updatePageSectionVisibility(
        req.params.pageKey,
        req.params.sectionKey,
        req.validatedBody.isVisible
    );
    return res.status(200).json({ success: true, data: section });
}

export async function getPublicPage(req, res) {
    res.setHeader(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    const page = await pageService.getPublicPageByKey(req.params.pageKey);
    return res.status(200).json({ success: true, data: page });
}
