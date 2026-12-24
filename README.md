# Cloud Security & DevSecOps Internship

## Week 1 – Security Repository & Secret Scanner

This project establishes a security-focused repository with automated
secret detection, security documentation, and synthetic authentication
and API telemetry generation.

## Project Objectives

- Prevent accidental exposure of secrets and credentials.
- Scan repository changes using Gitleaks.
- Automate secret scanning through GitHub Actions.
- Generate realistic synthetic authentication and API security events.
- Validate log generation using automated unit tests.

## Project Structure

```text
placement-ztcg-internship/
│
├── .github/
│   └── workflows/
│       └── secret-scan.yml
│
├── artifacts/
│   └── (generated logs - ignored by Git)
│
├── scripts/
│   └── generate_logs.py
│
├── tests/
│   └── test_generate_logs.py
│
├── .gitignore
├── .gitleaks.toml
├── README.md
└── SECURITY.md
