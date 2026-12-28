const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const GENESIS_HASH = "0".repeat(64);

const SENSITIVE_KEYS = [
    "password",
    "passwd",
    "cookie",
    "session",
    "token",
    "secret",
    "private_key",
    "privatekey",
    "authorization"
];

function redactSensitiveData(value) {
    if (Array.isArray(value)) {
        return value.map(redactSensitiveData);
    }

    if (value && typeof value === "object") {
        const clean = {};

        for (const [key, item] of Object.entries(value)) {
            const normalized = key.toLowerCase().replace(/[-\s]/g, "_");

            if (SENSITIVE_KEYS.some(secret => normalized.includes(secret))) {
                clean[key] = "[REDACTED]";
            } else {
                clean[key] = redactSensitiveData(item);
            }
        }

        return clean;
    }

    return value;
}

function canonicalize(value) {
    if (Array.isArray(value)) {
        return value.map(canonicalize);
    }

    if (value && typeof value === "object") {
        return Object.keys(value)
            .sort()
            .reduce((result, key) => {
                result[key] = canonicalize(value[key]);
                return result;
            }, {});
    }

    return value;
}

function sha256(value) {
    return crypto.createHash("sha256").update(value).digest("hex");
}

function calculateHash(prevHash, payload) {
    return sha256(prevHash + canonicalize(payload).toString());
}

function canonicalJSON(value) {
    return JSON.stringify(canonicalize(value));
}

class AuditLogger {
    constructor(logPath, checkpointPath) {
        this.logPath = path.resolve(logPath);
        this.checkpointPath = path.resolve(checkpointPath);

        fs.mkdirSync(path.dirname(this.logPath), { recursive: true });
        fs.mkdirSync(path.dirname(this.checkpointPath), { recursive: true });

        if (!fs.existsSync(this.logPath)) {
            fs.writeFileSync(this.logPath, "", { flag: "wx" });
        }
    }

    readEntries() {
        const content = fs.readFileSync(this.logPath, "utf8").trim();

        if (!content) return [];

        return content.split(/\r?\n/).map(line => JSON.parse(line));
    }

    appendEvent(event) {
        const entries = this.readEntries();
        const previous = entries.length
            ? entries[entries.length - 1].hash
            : GENESIS_HASH;

        const payload = redactSensitiveData(event);

        const record = {
            sequence: entries.length + 1,
            prev_hash: previous,
            payload,
            hash: sha256(previous + canonicalJSON(payload))
        };

        fs.appendFileSync(this.logPath, JSON.stringify(record) + "\n", {
            flag: "a"
        });

        const checkpoint = {
            sequence: record.sequence,
            hash: record.hash
        };

        const temporaryPath = this.checkpointPath + ".tmp";

        fs.writeFileSync(temporaryPath, JSON.stringify(checkpoint));
        fs.renameSync(temporaryPath, this.checkpointPath);

        return record;
    }

    verifyChain() {
        let entries;

        try {
            entries = this.readEntries();
        } catch {
            return { valid: false, row: 1, reason: "INVALID_LOG_FORMAT" };
        }

        let previousHash = GENESIS_HASH;

        for (let i = 0; i < entries.length; i++) {
            const record = entries[i];
            const expectedSequence = i + 1;

            if (
                !record ||
                record.sequence !== expectedSequence ||
                record.prev_hash !== previousHash ||
                !record.payload ||
                typeof record.payload !== "object"
            ) {
                return {
                    valid: false,
                    row: expectedSequence,
                    reason: "CHAIN_STRUCTURE_MISMATCH"
                };
            }

            const expectedHash = sha256(
                previousHash + canonicalJSON(record.payload)
            );

            if (record.hash !== expectedHash) {
                return {
                    valid: false,
                    row: expectedSequence,
                    reason: "HASH_MISMATCH"
                };
            }

            previousHash = record.hash;
        }

        if (!fs.existsSync(this.checkpointPath)) {
            return {
                valid: false,
                row: entries.length || 1,
                reason: "CHECKPOINT_MISSING"
            };
        }

        let checkpoint;

        try {
            checkpoint = JSON.parse(
                fs.readFileSync(this.checkpointPath, "utf8")
            );
        } catch {
            return {
                valid: false,
                row: entries.length || 1,
                reason: "INVALID_CHECKPOINT"
            };
        }

        const actualSequence = entries.length;
        const actualHash = actualSequence
            ? entries[actualSequence - 1].hash
            : GENESIS_HASH;

        if (
            checkpoint.sequence !== actualSequence ||
            checkpoint.hash !== actualHash
        ) {
            return {
                valid: false,
                row: Math.min(actualSequence, checkpoint.sequence) + 1,
                reason: "CHECKPOINT_MISMATCH"
            };
        }

        return {
            valid: true,
            rows: entries.length,
            reason: "CHAIN_INTACT"
        };
    }
}

module.exports = {
    AuditLogger,
    redactSensitiveData,
    canonicalJSON,
    sha256,
    GENESIS_HASH
};
