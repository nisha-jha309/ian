import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import { validatePasswordStrength } from "../utils/passwordPolicy.js";

const BCRYPT_ROUNDS = 12;

async function seedSingleAdmin() {
    const mongoUri = process.env.MONGO_URI?.trim();
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!mongoUri) {
        throw new Error("MONGO_URI is required in environment variables.");
    }
    if (!name || name.length < 2) {
        throw new Error("ADMIN_NAME (min 2 chars) is required in environment variables.");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("A valid ADMIN_EMAIL is required in environment variables.");
    }
    if (!password) {
        throw new Error("ADMIN_PASSWORD is required in environment variables.");
    }

    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
        throw new Error(
            `ADMIN_PASSWORD does not meet security requirements:\n- ${strength.errors.join("\n- ")}`
        );
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB.");

    const existingCount = await Admin.countDocuments({});
    if (existingCount > 0) {
        console.log(
            "An administrator account already exists. Single-admin policy prevents creating another account."
        );
        return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const admin = await Admin.create({
        adminSlot: "PRIMARY_ADMIN",
        name,
        email,
        passwordHash,
        role: "admin",
        isActive: true,
        totpEnabled: false,
        passwordChangedAt: new Date(),
    });

    console.log("Single administrator account created successfully.");
    console.log(`Admin ID: ${admin._id}`);
    console.log(`Admin Email: ${admin.email}`);
    console.log("Reminder: Enable Two-Factor Authentication immediately after first login.");
}

seedSingleAdmin()
    .catch((error) => {
        console.error("Admin seed failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });
