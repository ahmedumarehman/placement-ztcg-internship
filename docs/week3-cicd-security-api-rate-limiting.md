# Week 3 – CI/CD Security & API Rate Limiting

## 1. Overview

Week 3 focused on integrating security checks into the Continuous Integration and Continuous Deployment (CI/CD) pipeline.

The objective was to automate security testing and identify vulnerabilities before changes could progress through the development workflow.

## 2. Objectives

- Understand DevSecOps principles.
- Integrate security tools into GitHub Actions.
- Automate secret detection.
- Perform Static Application Security Testing (SAST).
- Scan dependencies for known vulnerabilities.
- Apply security checks during pull requests and pushes.
- Understand API rate limiting.

## 3. GitHub Actions Security Pipeline

A security workflow was configured:

`.github/workflows/devsecops.yml`

The workflow automated security checks whenever code changes were pushed or submitted through pull requests.

It also supported manual execution.

## 4. Security Tools Integrated

### 4.1 Gitleaks – Secret Detection

Gitleaks was integrated to detect accidentally exposed secrets in the repository.

It helped identify sensitive information such as:

- API keys.
- Passwords.
- Access tokens.
- Other credential-like values.

### 4.2 Semgrep – Static Application Security Testing

Semgrep was integrated to scan source code for potential security weaknesses.

The workflow used the `p/default` ruleset and reported findings at ERROR severity.

This helped identify insecure coding patterns without executing the application.

### 4.3 NPM Dependency Vulnerability Scan

An NPM security audit was included using:

`npm audit --audit-level=high`

This checked project dependencies against known vulnerability information.

The configured security threshold focused on high-severity vulnerabilities.

## 5. CI/CD Security Gates

The security workflow included separate automated jobs for:

1. Secret detection.
2. Static application security testing.
3. Dependency vulnerability scanning.

These checks provided automated security feedback during repository changes.

The workflow used:

- GitHub Actions.
- Minimal `contents: read` permissions.
- Actions pinned to specific commit SHAs.
- Automated execution on pull requests and pushes to the main branch.

## 6. API Rate Limiting

API rate limiting was also explored and tested as an application security control.

The Nginx configuration from Week 2 included:

- A limit of 5 requests per minute.
- A burst allowance of 5 requests.

The purpose was to reduce excessive requests and demonstrate how an application can restrict repeated traffic.

## 7. Testing and Verification

The security pipeline was executed through GitHub Actions.

The integrated checks were used to identify:

- Exposed secrets.
- Potential insecure code patterns.
- Vulnerable NPM dependencies.

The workflow provided automated results for each security job.

## 8. Key Concepts Learned

### DevSecOps

Integrating security throughout the software development lifecycle.

### CI/CD

Automating software integration, testing, and delivery workflows.

### SAST

Analyzing source code to identify potential security weaknesses.

### Software Composition Analysis

Checking third-party dependencies for known vulnerabilities.

### Security Gates

Using automated checks to prevent unacceptable security findings from progressing through a pipeline.

### API Rate Limiting

Restricting excessive requests to protect application resources.

## 9. Files and Tools

| File / Tool                       | Purpose                           |
| --------------------------------- | --------------------------------- |
| `.github/workflows/devsecops.yml` | Automated security pipeline       |
| Gitleaks                          | Secret detection                  |
| Semgrep                           | Static code analysis              |
| NPM Audit                         | Dependency vulnerability scanning |
| Nginx                             | API request rate limiting         |
| GitHub Actions                    | CI/CD automation                  |

## 10. Outcome

By the end of Week 3, automated security checks were integrated into the GitHub Actions workflow.

The project included secret scanning, static application security testing, and dependency vulnerability scanning.

This established a foundation for detecting security issues earlier in the development lifecycle.
