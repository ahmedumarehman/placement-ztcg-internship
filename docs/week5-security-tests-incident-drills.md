# Week 5 – Security Tests & Incident Drills

## 1. Overview

Week 5 focused on automated security testing and incident response preparation.

Security controls were implemented and tested to identify common application vulnerabilities, including Broken Object Level Authorization (BOLA), Cross-Site Scripting (XSS), and unauthorized access to sensitive operations.

## 2. Objectives

- Implement automated security tests.
- Test API rate limiting.
- Identify and prevent BOLA/IDOR vulnerabilities.
- Test HTML input sanitization.
- Implement role-based authorization checks.
- Verify audit integrity.
- Understand incident response procedures.

## 3. Security Controls Implementation

The following file was created:

`week5-security-tests/securityControls.js`

It included several security-control functions.

### 3.1 Sliding Window Rate Limiter

A sliding-window rate limiter was implemented to restrict excessive requests within a defined time window.

It helped demonstrate how repeated requests can be controlled.

### 3.2 BOLA / IDOR Protection

The `evaluateResourceAccess` function checked:

- Request context.
- Token expiry.
- Required scope.
- Resource ownership.

The purpose was to prevent users from accessing resources belonging to other users.

### 3.3 XSS Protection

A `sanitizeHtml` function was implemented to escape special HTML characters.

This helped reduce the risk of malicious HTML or script content being interpreted by a browser.

### 3.4 Role-Based Access Control

The `authorizeSensitiveAction` function controlled access to sensitive operations.

The implemented authorization rules included:

- Mentor and admin access for mentor grading.
- Admin-only access for certificate issuance.

### 3.5 SHA-256 Helper

A SHA-256 helper was included to support hashing operations used in security testing.

## 4. Automated Security Testing

The following test file was created:

`week5-security-tests/tests/securityControls.test.js`

A total of 28 automated tests were implemented.

| Security Area                  | Number of Tests |
| ------------------------------ | --------------: |
| Rate limiting                  |               6 |
| BOLA/IDOR and token validation |               6 |
| XSS protection                 |               5 |
| Role-based access control      |               7 |
| Audit integrity                |               4 |
| **Total**                      |          **28** |

All 28 tests passed with zero failures.

## 5. Running the Tests

The tests can be executed using:

```bash
node --test week5-security-tests/tests/*.test.js
```
