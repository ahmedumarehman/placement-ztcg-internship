
const crypto = require("crypto");

// 1. Sliding-window API rate limiter
class SlidingWindowRateLimiter {
    constructor(limit, windowMs) {
        this.limit = limit;
        this.windowMs = windowMs;
        this.requests = new Map();
    }

    allow(ip, now = Date.now()) {
        if (!ip) return false;

        const timestamps = this.requests.get(ip) || [];

        const active = timestamps.filter(
            timestamp => now - timestamp < this.windowMs
        );

        if (active.length >= this.limit) {
            this.requests.set(ip, active);
            return false;
        }

        active.push(now);
        this.requests.set(ip, active);

        return true;
    }
}

// 2. Scoped token and resource authorization
function evaluateResourceAccess(ctx) {
    if (!ctx || typeof ctx !== "object") {
        return { allowed: false, reason: "INVALID_CONTEXT" };
    }

    if (!ctx.token || !ctx.userId || !ctx.resourceOwnerId) {
        return { allowed: false, reason: "INVALID_CONTEXT" };
    }

    if (ctx.token.expiresAt <= ctx.now) {
        return { allowed: false, reason: "TOKEN_EXPIRED" };
    }

    if (!ctx.token.scopes?.includes("resource:read")) {
        return { allowed: false, reason: "MISSING_SCOPE" };
    }

    if (ctx.userId !== ctx.resourceOwnerId) {
        return { allowed: false, reason: "RESOURCE_ACCESS_DENIED" };
    }

    return { allowed: true, reason: "AUTHORIZED" };
}

// 3. XSS input sanitization
function sanitizeHtml(input) {
    if (typeof input !== "string") {
        return "";
    }

    return input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;");
}

// 4. Role-based protection for sensitive operations
function authorizeSensitiveAction(ctx) {
    const allowedRoles = {
        mentor_grading: ["mentor", "admin"],
        certificate_issuance: ["admin"]
    };

    if (!ctx || !ctx.user || !ctx.action) {
        return { allowed: false, reason: "INVALID_CONTEXT" };
    }

    const permittedRoles = allowedRoles[ctx.action];

    if (!permittedRoles) {
        return { allowed: false, reason: "UNKNOWN_ACTION" };
    }

    if (!permittedRoles.includes(ctx.user.role)) {
        return { allowed: false, reason: "FORBIDDEN" };
    }

    return { allowed: true, reason: "AUTHORIZED" };
}

// Helper for generating SHA-256 fingerprints in tests
function sha256(value) {
    return crypto.createHash("sha256")
        .update(value)
        .digest("hex");
}

module.exports = {
    SlidingWindowRateLimiter,
    evaluateResourceAccess,
    sanitizeHtml,
    authorizeSensitiveAction,
    sha256
};
