import { Router } from "express";
import {
    login,
    verifyTwoFactor,
    getMe,
    logout,
    refresh,
    setupTwoFactor,
    verifyTwoFactorSetup,
    disableTwoFactorController,
} from "../controllers/adminAuthController.js";
import { adminAuthMiddleware } from "../middleware/adminAuthMiddleware.js";
import {
    loginRateLimiter,
    twoFactorRateLimiter,
    refreshRateLimiter,
    adminApiRateLimiter,
} from "../middleware/adminRateLimitMiddleware.js";
import { verifyOrigin, verifyCsrfToken } from "../middleware/csrfMiddleware.js";
import {
    validateBody,
    loginSchema,
    verifyTwoFactorSchema,
    verifySetupSchema,
    disableTwoFactorSchema,
} from "../validators/adminAuthValidator.js";

const router = Router();

// Strictly enforce allowed Origin on all state-changing admin auth requests.
router.use(verifyOrigin);

// Public authentication endpoints (strictly rate-limited, no registration endpoint!)
router.post("/login", loginRateLimiter, validateBody(loginSchema), login);
router.post(
    "/verify-2fa",
    twoFactorRateLimiter,
    validateBody(verifyTwoFactorSchema),
    verifyTwoFactor
);
router.post("/refresh", refreshRateLimiter, refresh);

// Protected administrator authentication & 2FA management endpoints
router.get("/me", adminApiRateLimiter, adminAuthMiddleware, getMe);
router.post(
    "/logout",
    adminApiRateLimiter,
    adminAuthMiddleware,
    verifyCsrfToken,
    logout
);

router.post(
    "/2fa/setup",
    twoFactorRateLimiter,
    adminAuthMiddleware,
    verifyCsrfToken,
    setupTwoFactor
);
router.post(
    "/2fa/verify-setup",
    twoFactorRateLimiter,
    adminAuthMiddleware,
    verifyCsrfToken,
    validateBody(verifySetupSchema),
    verifyTwoFactorSetup
);
router.post(
    "/2fa/disable",
    twoFactorRateLimiter,
    adminAuthMiddleware,
    verifyCsrfToken,
    validateBody(disableTwoFactorSchema),
    disableTwoFactorController
);

export default router;
