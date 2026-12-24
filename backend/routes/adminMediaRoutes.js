import { Router } from "express";
import { adminAuthMiddleware } from "../middleware/adminAuthMiddleware.js";
import { adminApiRateLimiter } from "../middleware/adminRateLimitMiddleware.js";
import { verifyOrigin, verifyCsrfToken } from "../middleware/csrfMiddleware.js";
import { validateBody } from "../validators/adminAuthValidator.js";
import {
    mediaUploadRateLimiter,
    uploadSingleMedia,
    uploadMultipleMedia,
} from "../middleware/mediaUploadMiddleware.js";
import { updateMediaSchema } from "../validators/mediaValidator.js";
import * as mediaCtrl from "../controllers/mediaController.js";

const router = Router();

// Reuse existing admin auth, Origin, CSRF, and rate-limit protections.
router.use(adminApiRateLimiter);
router.use(verifyOrigin);
router.use(adminAuthMiddleware);
router.use(verifyCsrfToken);

router.post(
    "/upload",
    mediaUploadRateLimiter,
    uploadSingleMedia,
    mediaCtrl.uploadSingle
);
router.post(
    "/upload-multiple",
    mediaUploadRateLimiter,
    uploadMultipleMedia,
    mediaCtrl.uploadMultiple
);

router.get("/", mediaCtrl.listMedia);
router.get("/:id", mediaCtrl.getMedia);
router.patch("/:id", validateBody(updateMediaSchema), mediaCtrl.updateMedia);
router.delete("/:id", mediaCtrl.deleteMedia);

export default router;
