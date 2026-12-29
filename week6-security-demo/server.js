
const http = require("http");
const fs = require("fs");
const path = require("path");

const {
    SlidingWindowRateLimiter,
    evaluateResourceAccess,
    authorizeSensitiveAction
} = require("../week5-security-tests/securityControls");

const {
    AuditLogger
} = require("../week4-audit-logger/auditLogger");

const PORT = process.env.PORT || 3100;

const logDir = path.join(__dirname, "logs");

fs.mkdirSync(logDir, { recursive: true });

const auditLogger = new AuditLogger(
    path.join(logDir, "audit.jsonl"),
    path.join(logDir, "checkpoint.json")
);

const rateLimiter = new SlidingWindowRateLimiter(5, 60000);

const users = {
    alice: {
        id: "user-101",
        role: "user"
    },
    mentor: {
        id: "mentor-101",
        role: "mentor"
    },
    admin: {
        id: "admin-101",
        role: "admin"
    }
};

const resources = {
    "101": {
        ownerId: "user-101",
        data: "Alice's private resource"
    },
    "102": {
        ownerId: "user-202",
        data: "Another user's private resource"
    }
};

function send(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store"
    });

    res.end(JSON.stringify(data));
}

function getUser(req) {
    const username = req.headers["x-demo-user"];

    return users[username] || null;
}

function getClientIp(req) {
    return req.socket.remoteAddress || "unknown";
}

function record(action, details = {}) {
    return auditLogger.appendEvent({
        timestamp: new Date().toISOString(),
        action,
        ...details
    });
}

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const user = getUser(req);
    const ip = getClientIp(req);

    // Health check
    if (req.method === "GET" && url.pathname === "/health") {
        return send(res, 200, {
            status: "healthy"
        });
    }

    // Demonstrate rate limiting
    if (req.method === "POST" && url.pathname === "/api/auth/login") {
        if (!rateLimiter.allow(ip)) {
            record("RATE_LIMIT_BLOCKED", { ip });

            return send(res, 429, {
                error: "Too many requests"
            });
        }

        record("LOGIN_ATTEMPT", { ip });

        return send(res, 200, {
            message: "Demo login request accepted"
        });
    }

    // Demonstrate BOLA/IDOR protection
    const resourceMatch = url.pathname.match(/^\/api\/resource\/(\d+)$/);

    if (req.method === "GET" && resourceMatch) {
        if (!user) {
            return send(res, 401, {
                error: "Authentication required"
            });
        }

        const resource = resources[resourceMatch[1]];

        if (!resource) {
            return send(res, 404, {
                error: "Resource not found"
            });
        }

        const result = evaluateResourceAccess({
            token: {
                expiresAt: Date.now() + 60000,
                scopes: ["resource:read"]
            },
            userId: user.id,
            resourceOwnerId: resource.ownerId,
            now: Date.now()
        });

        if (!result.allowed) {
            record("BOLA_ACCESS_BLOCKED", {
                userId: user.id,
                resourceId: resourceMatch[1],
                reason: result.reason
            });

            return send(res, 403, {
                error: "Access denied",
                reason: result.reason
            });
        }

        record("RESOURCE_ACCESS_ALLOWED", {
            userId: user.id,
            resourceId: resourceMatch[1]
        });

        return send(res, 200, resource);
    }

    // Demonstrate role-based access control
    if (req.method === "POST" &&
        url.pathname === "/api/admin/certificate") {

        if (!user) {
            return send(res, 401, {
                error: "Authentication required"
            });
        }

        const result = authorizeSensitiveAction({
            user,
            action: "certificate_issuance"
        });

        if (!result.allowed) {
            record("CERTIFICATE_ISSUANCE_BLOCKED", {
                userId: user.id,
                reason: result.reason
            });

            return send(res, 403, {
                error: "Forbidden",
                reason: result.reason
            });
        }

        record("CERTIFICATE_ISSUANCE_AUTHORIZED", {
            userId: user.id
        });

        return send(res, 200, {
            message: "Demo certificate issuance authorized"
        });
    }

    // Verify audit-chain integrity
    if (req.method === "GET" &&
        url.pathname === "/api/audit/verify") {

        const result = auditLogger.verifyChain();

        return send(res, result.valid ? 200 : 409, result);
    }

    // Intentionally modify a disposable audit record for testing.
    if (req.method === "POST" &&
        url.pathname === "/api/demo/tamper") {

        if (process.env.ENABLE_TAMPER_DEMO !== "true") {
            return send(res, 403, {
                error: "Tamper demonstration is disabled"
            });
        }

        const auditPath = path.join(logDir, "audit.jsonl");
        const entries = auditLogger.readEntries();

        if (entries.length === 0) {
            return send(res, 400, {
                error: "No audit records available"
            });
        }

        entries[0].payload.action = "TAMPERED_EVENT";

        fs.writeFileSync(
            auditPath,
            entries.map(entry => JSON.stringify(entry)).join("\n") + "\n"
        );

        return send(res, 200, {
            message: "Demo audit record modified"
        });
    }

    return send(res, 404, {
        error: "Not found"
    });
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Week 6 security demo listening on port ${PORT}`);
});
