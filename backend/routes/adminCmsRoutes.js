import { Router } from "express";
import { adminAuthMiddleware } from "../middleware/adminAuthMiddleware.js";
import { adminApiRateLimiter } from "../middleware/adminRateLimitMiddleware.js";
import { verifyOrigin, verifyCsrfToken } from "../middleware/csrfMiddleware.js";
import { validateBody } from "../validators/adminAuthValidator.js";

import * as clientCtrl from "../controllers/clientController.js";
import { createClientSchema, updateClientSchema } from "../validators/clientValidator.js";

import * as workCtrl from "../controllers/workController.js";
import { createWorkSchema, updateWorkSchema } from "../validators/workValidator.js";

import * as insightCtrl from "../controllers/insightController.js";
import { createInsightSchema, updateInsightSchema } from "../validators/insightValidator.js";

import * as jobCtrl from "../controllers/jobController.js";
import { createJobSchema, updateJobSchema } from "../validators/jobValidator.js";

import * as eventCtrl from "../controllers/eventController.js";
import { createEventSchema, updateEventSchema } from "../validators/eventValidator.js";

import * as pageCtrl from "../controllers/pageController.js";
import { updateVisibilitySchema } from "../validators/pageValidator.js";

const router = Router();

// Strictly enforce existing auth, rate limit, Origin, and CSRF protection on all admin CMS APIs.
router.use(adminApiRateLimiter);
router.use(verifyOrigin);
router.use(adminAuthMiddleware);
router.use(verifyCsrfToken);

// Clients
router.get("/clients", clientCtrl.listAdminClients);
router.post("/clients", validateBody(createClientSchema), clientCtrl.createClient);
router.get("/clients/:id", clientCtrl.getClient);
router.patch("/clients/:id", validateBody(updateClientSchema), clientCtrl.updateClient);
router.delete("/clients/:id", clientCtrl.deleteClient);

// Works
router.get("/works", workCtrl.listAdminWorks);
router.post("/works", validateBody(createWorkSchema), workCtrl.createWork);
router.get("/works/:id", workCtrl.getWork);
router.patch("/works/:id", validateBody(updateWorkSchema), workCtrl.updateWork);
router.delete("/works/:id", workCtrl.deleteWork);

// Insights
router.get("/insights", insightCtrl.listAdminInsights);
router.post("/insights", validateBody(createInsightSchema), insightCtrl.createInsight);
router.get("/insights/:id", insightCtrl.getInsight);
router.patch("/insights/:id", validateBody(updateInsightSchema), insightCtrl.updateInsight);
router.delete("/insights/:id", insightCtrl.deleteInsight);

// Jobs
router.get("/jobs", jobCtrl.listAdminJobs);
router.post("/jobs", validateBody(createJobSchema), jobCtrl.createJob);
router.get("/jobs/:id", jobCtrl.getJob);
router.patch("/jobs/:id", validateBody(updateJobSchema), jobCtrl.updateJob);
router.delete("/jobs/:id", jobCtrl.deleteJob);

// Events
router.get("/events", eventCtrl.listAdminEvents);
router.post("/events", validateBody(createEventSchema), eventCtrl.createEvent);
router.get("/events/:id", eventCtrl.getEvent);
router.patch("/events/:id", validateBody(updateEventSchema), eventCtrl.updateEvent);
router.delete("/events/:id", eventCtrl.deleteEvent);

// Page Management (Direct Live CMS)
router.get("/pages", pageCtrl.listAdminPages);
router.get("/pages/:pageKey", pageCtrl.getAdminPage);
router.patch("/pages/:pageKey/sections/:sectionKey", pageCtrl.updatePageSection);
router.patch(
    "/pages/:pageKey/sections/:sectionKey/visibility",
    validateBody(updateVisibilitySchema),
    pageCtrl.updatePageSectionVisibility
);

export default router;
