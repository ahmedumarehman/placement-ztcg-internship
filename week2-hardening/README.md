# Week 2 - Nginx, HTTPS Headers & Docker Hardening

## 1. Project Overview

This project demonstrates basic container and reverse-proxy security hardening using Docker, Node.js and Nginx.

The application runs inside a Docker container, while Nginx handles HTTPS, HTTP redirection, security headers, dotfile protection and authentication endpoint rate limiting.

## 2. Architecture

- Node.js application: Internal port 3000
- Nginx HTTP: Host port 8085
- Nginx HTTPS: Host port 8445
- Docker network: `app-network`

Nginx acts as a reverse proxy and forwards requests to the Node.js application.

## 3. Docker Security Controls

- Multi-stage Docker build using builder and runtime stages.
- Pinned Node.js base image version: `22.16.0-bookworm-slim`.
- Dedicated non-root user: `appuser`.
- Production runtime contains only application files.
- Health check configured for `/health`.
- No application secrets baked into the image.
- Local TLS certificates excluded from Git using `.gitignore`.

## 4. Nginx Security Controls

### HTTPS
- TLS 1.2 and TLS 1.3 enabled.
- HTTP automatically redirects to HTTPS.
- Self-signed certificate used for local testing.

### Security Headers
- Strict-Transport-Security (HSTS)
- Content-Security-Policy (CSP)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin

### Information Disclosure
- `server_tokens off` hides the Nginx version from response headers.

### Dotfile Protection
- Requests for hidden files such as `.env` are denied.

### Rate Limiting
- Authentication endpoint: `/api/auth/`
- Configured rate: 5 requests per minute per IP.
- Burst allowance: 5 requests.
- Excess requests return HTTP 429.

## 5. Verification Results

| Security Test | Observed Result | Status |
|---|---|---|
| Nginx configuration | Syntax test successful | PASS |
| HTTP to HTTPS redirect | HTTP 301 | PASS |
| HTTPS application access | HTTP 200 | PASS |
| HSTS header | Present | PASS |
| CSP header | Present | PASS |
| X-Frame-Options | DENY | PASS |
| X-Content-Type-Options | nosniff | PASS |
| Referrer-Policy | Present | PASS |
| `.env` access | HTTP 403 | PASS |
| Authentication rate limit | HTTP 429 after burst | PASS |
| Runtime user | appuser | PASS |
| Container health check | healthy | PASS |
| GCC | Not installed | PASS |
| Make | Not installed | PASS |

Note: The sample application does not implement an authentication endpoint. Requests to `/api/auth/login` therefore return HTTP 404 when under the rate limit. Excess requests return HTTP 429, confirming that Nginx rate limiting works.

## 6. Vulnerability Mitigation Summary

| Potential Vulnerability | Mitigation |
|---|---|
| Running containers as root | Dedicated non-root user |
| Unnecessary build tools in production | Multi-stage Docker build |
| Unencrypted HTTP communication | HTTPS with TLS |
| Clickjacking | X-Frame-Options and CSP frame-ancestors |
| MIME-type sniffing | X-Content-Type-Options |
| Information disclosure | server_tokens off |
| Exposure of hidden configuration files | Dotfile access denied |
| Brute-force authentication attempts | Nginx rate limiting |
| Accidental exposure of private keys | Git ignore rules |

## 7. Files

- `Dockerfile` - Multi-stage container build.
- `docker-compose.yml` - Application and Nginx services.
- `nginx.conf` - Reverse proxy and security configuration.
- `package.json` - Application metadata and start command.
- `server.js` - Sample Node.js application.
- `certs/` - Local TLS certificates; excluded from Git.

## 8. Useful Commands

Build images:

    docker compose build

Start containers:

    docker compose up -d

Check containers:

    docker compose ps

View logs:

    docker compose logs

Validate Nginx:

    docker compose exec nginx nginx -t

Reload Nginx:

    docker compose exec nginx nginx -s reload

Stop containers:

    docker compose down

## 9. Conclusion

The application was containerized and deployed behind a hardened Nginx reverse proxy. The verification tests confirmed HTTPS redirection, security headers, dotfile protection, authentication rate limiting, non-root execution and container health monitoring.
