import { getSecurityConfig } from "../config/security.js";

const errorMiddleware = (err, req, res, _next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let code = err.code || "INTERNAL_ERROR";

    // Mongoose validation / cast / duplicate errors
    if (err.name === "ValidationError") {
        statusCode = 400;
        code = "VALIDATION_ERROR";
        message = "Invalid input data.";
    } else if (err.name === "CastError") {
        statusCode = 400;
        code = "INVALID_ID";
        message = "Invalid resource identifier.";
    } else if (err.code === 11000) {
        statusCode = 409;
        code = "DUPLICATE_RESOURCE";
        message = "Resource already exists.";
    } else if (err.type === "entity.parse.failed") {
        statusCode = 400;
        code = "INVALID_JSON";
        message = "Malformed JSON request body.";
    }

    const isProd = (() => {
        try {
            return getSecurityConfig().isProduction;
        } catch {
            return process.env.NODE_ENV === "production";
        }
    })();

    // Never log request bodies, cookies, authorization headers, or secrets.
    if (statusCode >= 500) {
        console.error(`[ERROR] ${req.method} ${req.path} -> ${statusCode} (${err.name})`);
        if (!isProd && err.message) {
            console.error(err.message);
        }
    }

    const response = {
        success: false,
        code,
        message: statusCode >= 500 && isProd ? "Internal Server Error" : message,
    };

    if (Array.isArray(err.details) && err.details.length > 0) {
        response.details = err.details;
    }

    res.status(statusCode).json(response);
};

export default errorMiddleware;
