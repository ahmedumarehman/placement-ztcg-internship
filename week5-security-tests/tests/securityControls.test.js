
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
    SlidingWindowRateLimiter,
    evaluateResourceAccess,
    sanitizeHtml,
    authorizeSensitiveAction
} = require("../securityControls");

const { AuditLogger } = require("../../week4-audit-logger/auditLogger");

// ==========================================
// 1. RATE LIMITING TESTS (6)
// ==========================================

test("allows requests below rate limit", () => {
    const limiter = new SlidingWindowRateLimiter(3, 1000);

    assert.equal(limiter.allow("10.0.0.1", 100), true);
    assert.equal(limiter.allow("10.0.0.1", 200), true);
});

test("blocks requests exceeding rate limit", () => {
    const limiter = new SlidingWindowRateLimiter(2, 1000);

    limiter.allow("10.0.0.1", 100);
    limiter.allow("10.0.0.1", 200);

    assert.equal(limiter.allow("10.0.0.1", 300), false);
});

test("allows requests after the window expires", () => {
    const limiter = new SlidingWindowRateLimiter(1, 1000);

    limiter.allow("10.0.0.1", 100);

    assert.equal(limiter.allow("10.0.0.1", 1100), true);
});

test("isolates rate limits between IP addresses", () => {
    const limiter = new SlidingWindowRateLimiter(1, 1000);

    limiter.allow("10.0.0.1", 100);

    assert.equal(limiter.allow("10.0.0.1", 200), false);
    assert.equal(limiter.allow("10.0.0.2", 200), true);
});

test("rejects requests without an IP address", () => {
    const limiter = new SlidingWindowRateLimiter(2, 1000);

    assert.equal(limiter.allow("", 100), false);
    assert.equal(limiter.allow(null, 100), false);
});

test("blocks a burst after the configured request limit", () => {
    const limiter = new SlidingWindowRateLimiter(5, 1000);

    for (let i = 0; i < 5; i++) {
        assert.equal(limiter.allow("10.0.0.1", 100 + i), true);
    }

    assert.equal(limiter.allow("10.0.0.1", 200), false);
});

// ==========================================
// 2. IDOR / BOLA / TOKEN TESTS (6)
// ==========================================

function accessContext(overrides = {}) {
    return {
        userId: "user-1",
        resourceOwnerId: "user-1",
        token: {
            expiresAt: 5000,
            scopes: ["resource:read"]
        },
        now: 1000,
        ...overrides
    };
}

test("allows resource owner with valid token", () => {
    assert.equal(
        evaluateResourceAccess(accessContext()).allowed,
        true
    );
});

test("blocks IDOR access to another user's resource", () => {
    const result = evaluateResourceAccess(
        accessContext({ resourceOwnerId: "user-2" })
    );

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "RESOURCE_ACCESS_DENIED");
});

test("blocks expired tokens", () => {
    const result = evaluateResourceAccess(
        accessContext({
            token: {
                expiresAt: 500,
                scopes: ["resource:read"]
            }
        })
    );

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "TOKEN_EXPIRED");
});

test("blocks tokens without required scope", () => {
    const result = evaluateResourceAccess(
        accessContext({
            token: {
                expiresAt: 5000,
                scopes: ["profile:read"]
            }
        })
    );

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "MISSING_SCOPE");
});

test("blocks missing authorization context", () => {
    const result = evaluateResourceAccess(null);

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "INVALID_CONTEXT");
});

test("blocks requests with missing token", () => {
    const result = evaluateResourceAccess(
        accessContext({ token: null })
    );

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "INVALID_CONTEXT");
});

// ==========================================
// 3. XSS SANITIZATION TESTS (5)
// ==========================================

test("escapes script tags", () => {
    const result = sanitizeHtml("<script>alert(1)</script>");

    assert.equal(
        result,
        "&lt;script&gt;alert(1)&lt;/script&gt;"
    );
});

test("escapes image-based XSS payloads", () => {
    const result = sanitizeHtml('<img src=x onerror="alert(1)">');

    assert.equal(
        result,
        "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"
    );
});

test("escapes HTML event-handler injection", () => {
    const result = sanitizeHtml('<div onclick="run()">test</div>');

    assert.equal(
        result,
        "&lt;div onclick=&quot;run()&quot;&gt;test&lt;/div&gt;"
    );
});

test("escapes single and double quotes", () => {
    const result = sanitizeHtml("'quoted' \"text\"");

    assert.equal(
        result,
        "&#x27;quoted&#x27; &quot;text&quot;"
    );
});

test("handles non-string input safely", () => {
    assert.equal(sanitizeHtml(null), "");
    assert.equal(sanitizeHtml(123), "");
});

// ==========================================
// 4. ROLE-BASED AUTHORIZATION TESTS (7)
// ==========================================

test("allows mentors to perform mentor grading", () => {
    const result = authorizeSensitiveAction({
        user: { role: "mentor" },
        action: "mentor_grading"
    });

    assert.equal(result.allowed, true);
});

test("allows administrators to perform mentor grading", () => {
    const result = authorizeSensitiveAction({
        user: { role: "admin" },
        action: "mentor_grading"
    });

    assert.equal(result.allowed, true);
});

test("blocks ordinary users from mentor grading", () => {
    const result = authorizeSensitiveAction({
        user: { role: "user" },
        action: "mentor_grading"
    });

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "FORBIDDEN");
});

test("blocks unauthorized certificate issuance", () => {
    const result = authorizeSensitiveAction({
        user: { role: "mentor" },
        action: "certificate_issuance"
    });

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "FORBIDDEN");
});

test("allows administrators to issue certificates", () => {
    const result = authorizeSensitiveAction({
        user: { role: "admin" },
        action: "certificate_issuance"
    });

    assert.equal(result.allowed, true);
});

test("blocks missing user context", () => {
    const result = authorizeSensitiveAction({
        user: null,
        action: "mentor_grading"
    });

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "INVALID_CONTEXT");
});

test("blocks unknown sensitive actions", () => {
    const result = authorizeSensitiveAction({
        user: { role: "admin" },
        action: "delete_all_data"
    });

    assert.equal(result.allowed, false);
    assert.equal(result.reason, "UNKNOWN_ACTION");
});

// ==========================================
// 5. AUDIT LOG TAMPERING TESTS (4)
// ==========================================

function createAuditTestEnvironment() {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "week5-audit-")
    );

    const logPath = path.join(directory, "audit.jsonl");
    const checkpointPath = path.join(directory, "checkpoint.json");

    const logger = new AuditLogger(logPath, checkpointPath);

    logger.appendEvent({ action: "LOGIN", actor: "user-1" });
    logger.appendEvent({ action: "UPDATE", actor: "admin-1" });
    logger.appendEvent({ action: "LOGOUT", actor: "user-1" });

    return { logger, logPath, directory };
}

test("accepts an intact audit hash chain", () => {
    const { logger } = createAuditTestEnvironment();

    assert.equal(logger.verifyChain().valid, true);
});

test("detects modified audit record", () => {
    const { logger, logPath } = createAuditTestEnvironment();

    const rows = fs.readFileSync(logPath, "utf8")
        .trim()
        .split(/\r?\n/);

    const record = JSON.parse(rows[2]);
    record.payload.action = "TAMPERED";

    rows[2] = JSON.stringify(record);
    fs.writeFileSync(logPath, rows.join("\n") + "\n");

    const result = logger.verifyChain();

    assert.equal(result.valid, false);
    assert.equal(result.row, 3);
});

test("detects deleted historical audit record", () => {
    const { logger, logPath } = createAuditTestEnvironment();

    const rows = fs.readFileSync(logPath, "utf8")
        .trim()
        .split(/\r?\n/);

    rows.splice(1, 1);
    fs.writeFileSync(logPath, rows.join("\n") + "\n");

    assert.equal(logger.verifyChain().valid, false);
});

test("detects reordered audit records", () => {
    const { logger, logPath } = createAuditTestEnvironment();

    const rows = fs.readFileSync(logPath, "utf8")
        .trim()
        .split(/\r?\n/);

    [rows[0], rows[1]] = [rows[1], rows[0]];

    fs.writeFileSync(logPath, rows.join("\n") + "\n");

    assert.equal(logger.verifyChain().valid, false);
});
