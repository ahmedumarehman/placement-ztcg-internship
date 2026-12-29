\# Week 5 – Automated Security Regression Testing



\## Overview



This project implements an automated security regression test suite for the Cloud Security \& DevSecOps Internship.



The objective is to verify important security controls against common attack scenarios and automatically run the tests through GitHub Actions.



\## Security Controls Implemented



\### 1. Sliding-Window API Rate Limiter

\- Allows requests within a configured limit.

\- Blocks excessive requests.

\- Tracks requests separately for each IP address.

\- Allows requests when the time window expires.



\### 2. IDOR / BOLA and Token Authorization

\- Verifies resource ownership.

\- Blocks unauthorized access to another user's resources.

\- Rejects expired tokens.

\- Checks required token scopes.

\- Denies invalid authorization contexts.



\### 3. XSS Input Sanitization

\- Escapes HTML script tags.

\- Escapes HTML event-handler payloads.

\- Handles image-based XSS payloads.

\- Escapes special characters and quotation marks.

\- Handles invalid input safely.



\### 4. Role-Based Authorization

\- Restricts mentor grading to mentors and administrators.

\- Restricts certificate issuance to administrators.

\- Blocks unauthorized users.

\- Rejects unknown actions and invalid authorization contexts.



\### 5. Audit Log Integrity

Reuses the Week 4 SHA-256 hash-chained audit logger.



Tests verify:

\- Valid audit chain integrity.

\- Modified record detection.

\- Deleted historical record detection.

\- Reordered record detection.



\## Automated Test Results



| Security Area | Tests |

|---|---:|

| Rate Limiting | 6 |

| IDOR / BOLA / Tokens | 6 |

| XSS Sanitization | 5 |

| Role Authorization | 7 |

| Audit Integrity | 4 |

| \*\*Total\*\* | \*\*28\*\* |



Local execution result:

\- 28 tests passed.

\- 0 failed.

\- No artificial sleeps.

\- No external services required.



\## GitHub Actions Integration



Updated `.github/workflows/devsecops.yml` with an additional security regression testing job.



The pipeline includes:



1\. Gitleaks secret scanning.

2\. Semgrep static application security testing.

3\. NPM dependency vulnerability scanning.

4\. Automated security regression tests.



Regression test command:



```bash

node --test week5-security-tests/tests/\*.test.js

```



\## Project Structure



```text

week5-security-tests/

├── README.md

├── securityControls.js

└── tests/

&#x20;   └── securityControls.test.js

```



\## Technologies Used



\- JavaScript

\- Node.js built-in test runner

\- Node.js Assert module

\- SHA-256 hashing

\- Git and GitHub

\- GitHub Actions

\- Gitleaks

\- Semgrep



\## Security Considerations



These tests validate standalone security-control functions. They do not establish that real production API endpoints enforce the same controls.



The XSS sanitizer is an HTML escaping example, not a complete context-aware XSS defense.



Production deployment requires integration with actual API middleware, authentication, authorization, and endpoint-level security tests.



\## Conclusion



Built a deterministic security regression suite covering rate limiting, resource authorization, token validation, XSS sanitization, role-based access, and audit-log integrity.



The suite passed all 28 local tests and was integrated into the existing GitHub Actions security pipeline.

