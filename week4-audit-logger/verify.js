const path = require("path");
const { AuditLogger } = require("./auditLogger");

const logPath = process.argv[2] ||
    path.join(__dirname, "logs", "audit.jsonl");

const checkpointPath = process.argv[3] ||
    path.join(__dirname, "logs", "checkpoint.json");

const logger = new AuditLogger(logPath, checkpointPath);
const result = logger.verifyChain();

if (result.valid) {
    console.log("[PASS] Audit chain integrity verified.");
    console.log("Records:", result.rows);
    console.log("Status:", result.reason);
    process.exitCode = 0;
} else {
    console.error("[FAIL] Audit chain integrity compromised.");
    console.error("Affected row:", result.row);
    console.error("Reason:", result.reason);
    process.exitCode = 1;
}
