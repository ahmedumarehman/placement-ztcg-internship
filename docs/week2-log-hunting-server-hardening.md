# Week 2 – Log Hunting & Server Hardening

## 1. Overview

Week 2 focused on securing the application environment through Docker container hardening, Nginx reverse proxy configuration, HTTPS enforcement, and security headers.

The objective was to reduce the application's attack surface and improve its security during deployment.

## 2. Objectives

- Build a secure Docker container.
- Run the application using a non-root user.
- Configure Nginx as a reverse proxy.
- Enforce HTTPS connections.
- Configure security headers.
- Implement request rate limiting.
- Understand secure signing-key management and rotation.

## 3. Docker Container Hardening

A multi-stage Dockerfile was created:

`week2-hardening/Dockerfile`

The configuration used:

- Node.js 22.16.0 Bookworm Slim as the base image.
- Multi-stage build to separate build and runtime environments.
- A dedicated non-root user named `appuser`.
- Docker health checks.
- A reduced runtime environment.

Running the application as a non-root user helps limit the impact of a potential application compromise.

## 4. Nginx Reverse Proxy Configuration

Nginx was configured as a reverse proxy:

`week2-hardening/nginx.conf`

The configuration included:

- Forwarding requests to the application.
- HTTP-to-HTTPS redirection.
- TLS 1.2 and TLS 1.3 support.
- Disabled Nginx version disclosure using `server_tokens off`.
- Blocking access to hidden files.
- Request rate limiting.

## 5. HTTPS and Security Headers

HTTPS was configured to encrypt communication between clients and the server.

The following security headers were configured:

| Header                    | Purpose                             |
| ------------------------- | ----------------------------------- |
| Strict-Transport-Security | Encourages HTTPS connections        |
| Content-Security-Policy   | Restricts permitted content sources |
| X-Frame-Options           | Helps prevent clickjacking          |
| X-Content-Type-Options    | Prevents MIME-type sniffing         |
| Referrer-Policy           | Controls referrer information       |

A self-signed TLS certificate was used for local testing.

It was not intended to represent a publicly trusted production certificate.

## 6. Rate Limiting

Nginx request rate limiting was configured to reduce excessive requests.

The configuration used:

- A rate of 5 requests per minute.
- A burst allowance of 5 requests.

This helped demonstrate how repeated requests could be restricted.

## 7. Docker Compose

The following file was created:

`week2-hardening/docker-compose.yml`

Docker Compose was used to manage the application and Nginx services together.

This simplified the local deployment and testing process.

## 8. Testing and Verification

The following checks were performed:

- Nginx configuration syntax validation.
- HTTP-to-HTTPS redirection.
- HTTPS response verification.
- Security header verification.
- Hidden-file access restriction.
- Rate limiting verification.
- Confirmation that the application ran as a non-root user.
- Docker container health check verification.

## 9. Signing-Key Management

A separate design document was prepared:

`week2-key-management/README.md`

It covered secure Ed25519/EdDSA signing-key lifecycle management.

The design included:

- Unique Key IDs (`kid`).
- Multiple public keys through JWKS.
- Scheduled key rotation.
- Historical credential verification.
- Emergency response to compromised keys.
- KMS/HSM-based key protection.
- Least-privilege access.
- Key revocation.

These were documented key-management design practices, not a live KMS/HSM integration.

## 10. Files Created

| File                                 | Purpose                                  |
| ------------------------------------ | ---------------------------------------- |
| `week2-hardening/Dockerfile`         | Hardened Docker image                    |
| `week2-hardening/docker-compose.yml` | Container orchestration                  |
| `week2-hardening/nginx.conf`         | Reverse proxy and security configuration |
| `week2-hardening/README.md`          | Hardening documentation                  |
| `week2-key-management/README.md`     | Signing-key lifecycle design             |

## 11. Outcome

By the end of Week 2, the application environment had been configured with Docker and Nginx security controls.

HTTPS, security headers, request rate limiting, and non-root container execution were tested.

The week also introduced secure signing-key lifecycle management and rotation concepts.
