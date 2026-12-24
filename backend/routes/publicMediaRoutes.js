import { Router } from "express";
import { servePublicMedia } from "../controllers/mediaController.js";

const router = Router();

// Controlled public read-only delivery by Media ObjectId (no directory listing, no filesystem path exposure).
router.get("/:id", servePublicMedia);

export default router;
