import { Router } from "express";
import { listPublicClients } from "../controllers/clientController.js";
import {
    listPublicWorks,
    getPublicWorkBySlug,
} from "../controllers/workController.js";
import {
    listPublicInsights,
    getPublicInsightBySlug,
} from "../controllers/insightController.js";
import {
    listPublicJobs,
    getPublicJobBySlug,
} from "../controllers/jobController.js";
import {
    listPublicEvents,
    getPublicEventBySlug,
} from "../controllers/eventController.js";
import { getPublicPage } from "../controllers/pageController.js";

const router = Router();

// Strictly read-only public content routes (only active/published/open records, projected fields)
router.get("/clients", listPublicClients);

router.get("/works", listPublicWorks);
router.get("/works/:slug", getPublicWorkBySlug);

router.get("/insights", listPublicInsights);
router.get("/insights/:slug", getPublicInsightBySlug);

router.get("/jobs", listPublicJobs);
router.get("/jobs/:slug", getPublicJobBySlug);

router.get("/events", listPublicEvents);
router.get("/events/:slug", getPublicEventBySlug);

router.get("/pages/:pageKey", getPublicPage);

export default router;
