# Week 4 – Access Policies, Audit Logs & Backups

## 1. Overview

Week 4 focused on access-control concepts, audit logging, and data integrity.

The main implementation was a tamper-evident audit logger using SHA-256 hashing to detect unauthorized modifications to recorded events.

## 2. Objectives

- Understand access-control policies.
- Understand the importance of audit logging.
- Implement tamper-evident audit records.
- Detect modified, deleted, and reordered log entries.
- Protect sensitive information in logs.
- Understand backup and recovery requirements.

## 3. Access-Control Concepts

Access control determines which users can access specific resources and perform particular actions.

The project explored the importance of:

- Authentication.
- Authorization.
- Role-Based Access Control (RBAC).
- Least-privilege access.
- Resource ownership verification.

These concepts help prevent unauthorized access to application resources.

## 4. Tamper-Evident Audit Logger

A JavaScript audit logger was developed:

`week4-audit-logger/auditLogger.js`

The logger used SHA-256 hashing to create a chain of audit records.

Each record included:

- Sequence number.
- Event information.
- Previous record hash.
- Current record hash.

The hash of each record was linked to the previous record, allowing changes in the audit history to be detected.

## 5. Audit Integrity Verification

The implementation included integrity verification to identify:

- Modified audit records.
- Deleted records.
- Reordered records.
- Missing checkpoints.
- Checkpoint mismatches.

A checkpoint file was also used to support integrity verification.

## 6. Sensitive Data Redaction

The logger included redaction of sensitive information.

Examples included:

- Passwords.
- Cookies.
- Sessions.
- Tokens.
- Secrets.
- Private keys.
- Authorization information.

This reduced the risk of exposing sensitive information through audit logs.

## 7. Testing

The implementation was documented in:

`week4-audit-logger/README.md`

Five audit integrity tests were documented:

1. Valid audit chain verification.
2. Modified record detection.
3. Deleted record detection.
4. Reordered record detection.
5. Sensitive information redaction.

All five documented tests passed.

## 8. Backup and Recovery Concepts

The week also covered the importance of protecting audit records and maintaining recoverable data.

Important considerations include:

- Regular backups.
- Restricted backup access.
- Secure backup storage.
- Recovery verification.
- Protection against unauthorized modification.

A hash chain can detect tampering, but it does not prevent someone from changing the underlying files. Checkpoints should therefore be protected independently.

## 9. Files Created

| File                                | Purpose                               |
| ----------------------------------- | ------------------------------------- |
| `week4-audit-logger/auditLogger.js` | Tamper-evident audit logger           |
| `week4-audit-logger/README.md`      | Implementation and test documentation |

## 10. Outcome

By the end of Week 4, a tamper-evident audit logging mechanism was implemented using SHA-256 hashing.

The logger supported integrity verification and sensitive-data redaction.

The work demonstrated how audit records can support security monitoring, accountability, and investigation.
