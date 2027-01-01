# Week 1 – Threat Modeling & Secret Hygiene

## 1. Overview

Week 1 focused on establishing a security-focused project repository, understanding basic security risks, and implementing automated secret detection.

The objective was to improve repository security and create synthetic security logs for future monitoring and investigation activities.

## 2. Objectives

- Establish a structured security project repository.
- Understand common security threats.
- Identify and prevent accidental exposure of secrets.
- Configure automated secret scanning.
- Generate synthetic authentication and API security logs.
- Create basic automated tests for log generation.

## 3. Repository Setup

A GitHub repository was created to organize the internship tasks and maintain version control.

The repository included dedicated directories for scripts, tests, security configurations, and weekly project activities.

## 4. Secret Detection with Gitleaks

Gitleaks was configured to detect accidentally committed sensitive information.

The configuration was maintained in:

`/.gitleaks.toml`

A GitHub Actions workflow was created:

`.github/workflows/secret-scan.yml`

The workflow automated secret scanning when repository changes were pushed.

This helped identify potential exposed credentials, API keys, passwords, and other sensitive information.

## 5. Security Documentation

A `SECURITY.md` file was created to document security-related information.

It provided a central location for reporting vulnerabilities and communicating security practices.

## 6. Synthetic Security Log Generator

A Python-based security log generator was developed:

`scripts/generate_logs.py`

The script generated synthetic JSONL security events, including:

- `login_success`
- `login_failure`
- `idor_attempt`
- `api_request`
- `api_rate_limit`

The generator supported configurable event counts and deterministic output using a random seed.

This made it useful for repeatable security testing and log analysis.

## 7. Automated Testing

Unit tests were developed:

`tests/test_generate_logs.py`

The tests covered:

- Correct number of generated events.
- Reproducibility using the same random seed.
- Different output using different seeds.
- Expected event types.
- Valid HTTP status codes.
- IDOR event requester and resource owner mismatch.
- JSONL file generation.
- Invalid and negative event counts.

## 8. Key Security Concepts Learned

### Secret Hygiene

Avoiding the exposure of credentials and sensitive information in source code and repositories.

### Threat Modeling

Identifying possible threats, weaknesses, and attack scenarios before deployment.

### Security Logging

Recording security-related events to support monitoring and investigation.

### Automated Security Scanning

Using tools such as Gitleaks to detect exposed secrets automatically.

### Synthetic Security Data

Creating controlled test data without using real user information.

## 9. Files Created

| File                                | Purpose                          |
| ----------------------------------- | -------------------------------- |
| `.gitleaks.toml`                    | Gitleaks configuration           |
| `.github/workflows/secret-scan.yml` | Automated secret scanning        |
| `SECURITY.md`                       | Security documentation           |
| `scripts/generate_logs.py`          | Synthetic security log generator |
| `tests/test_generate_logs.py`       | Unit tests for log generation    |

## 10. Outcome

By the end of Week 1, a security-focused repository structure was established.

Automated secret detection was configured, security documentation was added, and a Python-based synthetic security log generator was developed and tested.

These activities established the foundation for the remaining Cloud Security and DevSecOps internship tasks.
