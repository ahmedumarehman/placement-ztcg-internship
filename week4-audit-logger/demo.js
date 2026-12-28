const path = require("path");
const { AuditLogger } = require("./auditLogger");

const logger = new AuditLogger(
    path.join(__dirname, "logs", "audit.jsonl"),
    path.join(__dirname, "logs", "checkpoint.json")
);

logger.appendEvent({
    action: "USER_LOGIN",
    actor: "user_001",
    status: "SUCCESS"
});

logger.appendEvent({
    action: "ROLE_UPDATED",
    actor: "admin_001",
    status: "SUCCESS"
});

logger.appendEvent({
    action: "ACCESS_DENIED",
    actor: "user_002",
    reason: "INSUFFICIENT_SCOPE"
});

console.log("Three sample audit events created.");
