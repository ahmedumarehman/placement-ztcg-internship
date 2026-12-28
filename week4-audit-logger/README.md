# Week 4 - Security Audit Logger

## Overview
A Node.js security audit logger using SHA-256 hash chaining to detect modifications, deletions, and reordered records.

## Features
- Append-only JSONL audit records.
- SHA-256 hash chaining.
- Canonical JSON serialization.
- Historical record integrity verification.
- Detection of modified, deleted, and reordered records.
- Redaction of passwords, cookies, tokens, secrets, and private keys.
- Separate checkpoint for the latest record hash.

## Project Structure
- auditLogger.js - Logging, hashing, redaction, and verification.
- verify.js - CLI integrity verifier.
- demo.js - Generates sample audit events.
- tests/auditLogger.test.js - Automated tests.
- logs/audit.jsonl - Sample audit records.
- logs/checkpoint.json - Latest chain checkpoint.

## Commands
Generate sample events: node demo.js
Verify integrity: npm run verify
Run automated tests: npm test

## Hash-Chaining Method
Each record contains a sequence number, previous hash, event payload, and SHA-256 hash.

Hash = SHA256(previous_hash + canonical_JSON(payload))

The first record uses a genesis hash of 64 zero characters.

## Test Results
Five automated tests passed:
1. Valid chain verification.
2. Modified row detection.
3. Deleted historical row detection.
4. Reordered record detection.
5. Sensitive-field redaction.

Manual tampering test detected a one-character modification in row 3 with HASH_MISMATCH.

## Security Consideration
Hash chaining detects tampering but does not prevent it. The checkpoint must be independently protected. If an attacker can modify both the log and checkpoint, they may reconstruct the chain.
