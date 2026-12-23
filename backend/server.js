import "dotenv/config";

import { validateAndLoadSecurityConfig } from "./config/security.js";
import connectDB from "./config/db.js";

const startServer = async () => {
    try {
        // Fail fast if any required security environment variable is missing or weak.
        const config = validateAndLoadSecurityConfig();

        // Import app only after environment validation succeeds.
        const { default: app } = await import("./app.js");

        await connectDB();

        app.listen(config.port, () => {
            console.log(
                `Server running on http://localhost:${config.port} (${config.nodeEnv})`
            );
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
