export function validatePasswordStrength(password) {
    const errors = [];

    if (typeof password !== "string") {
        return { valid: false, errors: ["Password must be a string."] };
    }

    if (password.length < 12) {
        errors.push("Password must be at least 12 characters long.");
    }
    if (password.length > 128) {
        errors.push("Password must be at most 128 characters long.");
    }
    if (!/[a-z]/.test(password)) {
        errors.push("Password must include at least one lowercase letter.");
    }
    if (!/[A-Z]/.test(password)) {
        errors.push("Password must include at least one uppercase letter.");
    }
    if (!/[0-9]/.test(password)) {
        errors.push("Password must include at least one number.");
    }
    if (!/[^A-Za-z0-9\s]/.test(password)) {
        errors.push("Password must include at least one special character.");
    }
    if (/\s/.test(password)) {
        errors.push("Password must not contain whitespace.");
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
