import { z } from "zod";
import AppError from "../utils/AppError.js";

const totpCodeSchema = z
    .string({ required_error: "Verification code is required." })
    .trim()
    .regex(/^\d{6}$/, "Verification code must be a 6-digit number.");

const recoveryCodeSchema = z
    .string()
    .trim()
    .min(8, "Recovery code is too short.")
    .max(32, "Recovery code is too long.");

export const loginSchema = z
    .object({
        email: z
            .string({ required_error: "Email is required." })
            .trim()
            .toLowerCase()
            .email("Please provide a valid email address.")
            .max(254),
        password: z
            .string({ required_error: "Password is required." })
            .min(1, "Password is required.")
            .max(128),
    })
    .strict();

export const verifyTwoFactorSchema = z
    .object({
        code: totpCodeSchema.optional(),
        recoveryCode: recoveryCodeSchema.optional(),
    })
    .strict()
    .refine(
        (data) => Boolean(data.code) !== Boolean(data.recoveryCode),
        {
            message: "Provide either a 6-digit verification code or a recovery code.",
        }
    );

export const verifySetupSchema = z
    .object({
        code: totpCodeSchema,
    })
    .strict();

export const disableTwoFactorSchema = z
    .object({
        password: z
            .string({ required_error: "Current password is required." })
            .min(1, "Current password is required.")
            .max(128),
        code: totpCodeSchema.optional(),
        recoveryCode: recoveryCodeSchema.optional(),
    })
    .strict()
    .refine(
        (data) => Boolean(data.code) !== Boolean(data.recoveryCode),
        {
            message: "Provide either a 6-digit verification code or a recovery code.",
        }
    );

export function validateBody(schema) {
    return (req, _res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const issues = result.error.issues || [];
            const details = issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            }));
            const err = new AppError(
                details[0]?.message || "Invalid request payload.",
                400,
                "VALIDATION_ERROR"
            );
            err.details = details;
            return next(err);
        }
        req.validatedBody = result.data;
        return next();
    };
}
