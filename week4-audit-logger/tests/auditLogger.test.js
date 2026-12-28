const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { AuditLogger } = require("../auditLogger");

function setup() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "audit-test-"));
    const log = path.join(dir, "audit.jsonl");
    const checkpoint = path.join(dir, "checkpoint.json");

    const logger = new AuditLogger(log, checkpoint);

    return { logger, log, dir };
}

function addEvents(logger) {
    logger.appendEvent({ action: "LOGIN", actor: "user1" });
    logger.appendEvent({ action: "JOB_UPDATED", actor: "admin1" });
    logger.appendEvent({ action: "CERTIFICATE_REVOKED", actor: "admin1" });
}

test("valid chain passes verification", () => {
    const { logger } = setup();
    addEvents(logger);

    const result = logger.verifyChain();

    assert.equal(result.valid, true);
    assert.equal(result.rows, 3);
});

test("modifying row 3 is detected", () => {
    const { logger, log } = setup();
    addEvents(logger);

    const rows = fs.readFileSync(log, "utf8").trim().split(/\r?\n/);
    const record = JSON.parse(rows[2]);

    record.payload.action = "CERTIFICATE_MODIFIE";
    rows[2] = JSON.stringify(record);

    fs.writeFileSync(log, rows.join("\n") + "\n");

    const result = logger.verifyChain();

    assert.equal(result.valid, false);
    assert.equal(result.row, 3);
    assert.equal(result.reason, "HASH_MISMATCH");
});

test("deleting a historical row is detected", () => {
    const { logger, log } = setup();
    addEvents(logger);

    const rows = fs.readFileSync(log, "utf8").trim().split(/\r?\n/);
    rows.splice(1, 1);
    fs.writeFileSync(log, rows.join("\n") + "\n");

    assert.equal(logger.verifyChain().valid, false);
});

test("reordering records is detected", () => {
    const { logger, log } = setup();
    addEvents(logger);

    const rows = fs.readFileSync(log, "utf8").trim().split(/\r?\n/);
    [rows[0], rows[1]] = [rows[1], rows[0]];
    fs.writeFileSync(log, rows.join("\n") + "\n");

    assert.equal(logger.verifyChain().valid, false);
});

test("sensitive fields are redacted", () => {
    const { logger } = setup();

    logger.appendEvent({
        action: "LOGIN",
        password: "Secret123",
        session_cookie: "private-cookie",
        private_key: "private-key-value"
    });

    const record = logger.readEntries()[0];

    assert.equal(record.payload.password, "[REDACTED]");
    assert.equal(record.payload.session_cookie, "[REDACTED]");
    assert.equal(record.payload.private_key, "[REDACTED]");
    assert.equal(logger.verifyChain().valid, true);
});
