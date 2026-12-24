import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { getSecurityConfig } from "./config/security.js";
import connectDB from "./config/db.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import adminMediaRoutes from "./routes/adminMediaRoutes.js";
import adminCmsRoutes from "./routes/adminCmsRoutes.js";
import publicCmsRoutes from "./routes/publicCmsRoutes.js";
import publicMediaRoutes from "./routes/publicMediaRoutes.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import AppError from "./utils/AppError.js";

const app = express();

app.disable("x-powered-by");

// Trust first reverse proxy in production for accurate rate limiting & secure cookies
const securityConfig = getSecurityConfig();
if (securityConfig.isProduction) {
    app.set("trust proxy", 1);
}

// Security headers
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "same-site" },
    })
);

// Strict CORS configuration (no wildcard with credentials)
app.use(
    cors({
        origin(origin, callback) {
            // Allow non-browser / server-to-server requests with no Origin header
            if (!origin) {
                return callback(null, true);
            }

            const normalizedOrigin = origin.replace(/\/+$/, "");
            if (securityConfig.allowedOrigins.includes(normalizedOrigin)) {
                return callback(null, true);
            }

            return callback(
                new AppError("Origin not allowed by CORS policy.", 403, "CORS_DENIED")
            );
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "X-CSRF-Token"],
        exposedHeaders: ["X-CSRF-Token"],
    })
);

// Parse incoming JSON
app.use(express.json({ limit: "1mb" }));

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Parse cookies
app.use(cookieParser());

// Prevent caching of sensitive admin API responses
app.use("/api/admin", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
});

// Health check API
app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "CMS API is running successfully",
    });
});

// Ensure MongoDB is connected on serverless cold starts (no-op when already connected on a normal server)
app.use("/api", async (_req, _res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

// Single-admin authentication routes
app.use("/api/admin/auth", adminAuthRoutes);

// Protected self-hosted Media Management routes
app.use("/api/admin/media", adminMediaRoutes);

// Protected single-admin CMS content management routes
app.use("/api/admin", adminCmsRoutes);

// Controlled public media delivery (read-only by Media ObjectId)
app.use("/api/media", publicMediaRoutes);

// Read-only public content APIs (published/active/open records only)
app.use("/api/public", publicCmsRoutes);

// 404 middleware
app.use(notFoundMiddleware);

// Global error handler
app.use(errorMiddleware);

export default app;
