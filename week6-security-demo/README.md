\# Week 6 – Hardened Security Setup \& Demo



\## 1. Project Overview



This project demonstrates an integrated security setup using Node.js and security controls developed during the previous internship weeks.



It combines access control, BOLA/IDOR protection, API rate limiting, role-based authorization, and tamper-evident audit logging.



The demo runs locally on port `3100`.



\## 2. Security Controls Demonstrated



| Security Control | Implementation |

|---|---|

| API Rate Limiting | Sliding-window rate limiter |

| BOLA/IDOR Protection | Resource ownership validation |

| Token Checks | Expiry and scope validation in the security module |

| RBAC | Role-based certificate issuance authorization |

| Audit Logging | SHA-256 hash-chain audit logger |

| Audit Integrity | Detection of modified audit records |

| Security Headers | `X-Content-Type-Options` and `Cache-Control` |

| Health Monitoring | Health-check endpoint |



The reusable security module also includes HTML input sanitization.



\## 3. Project Structure



```text

week6-security-demo/

├── server.js

├── README.md

└── logs/

&#x20;   ├── audit.jsonl

&#x20;   └── checkpoint.json

```



Audit files are generated automatically when the server runs.



\## 4. API Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| GET | `/health` | Health check |

| POST | `/api/auth/login` | Rate-limit demonstration |

| GET | `/api/resource/101` | Authorized resource access |

| GET | `/api/resource/102` | BOLA/IDOR protection demonstration |

| POST | `/api/admin/certificate` | RBAC demonstration |

| GET | `/api/audit/verify` | Verify audit-chain integrity |

| POST | `/api/demo/tamper` | Simulate audit-log modification |



\## 5. Running the Demo



Start the server from the repository root:



```powershell

node week6-security-demo\\server.js

```



The server listens on:



```text

http://localhost:3100

```



\### Enable the Tampering Demonstration



Stop the server and restart it with:



```powershell

$env:ENABLE\_TAMPER\_DEMO="true"

node week6-security-demo\\server.js

```



This enables a destructive demonstration endpoint. Use only disposable demo logs.



\## 6. Testing Security Controls



\### Health Check



```powershell

Invoke-RestMethod http://localhost:3100/health

```



Expected: `healthy`



\### Normal Resource Access



```powershell

Invoke-RestMethod -Uri http://localhost:3100/api/resource/101 -Method GET -Headers @{"x-demo-user"="alice"}

```



Expected: HTTP 200.



\### BOLA/IDOR Protection



```powershell

Invoke-RestMethod -Uri http://localhost:3100/api/resource/102 -Method GET -Headers @{"x-demo-user"="alice"}

```



Expected: HTTP 403 – `RESOURCE\_ACCESS\_DENIED`.



\### Rate Limiting



```powershell

1..7 | ForEach-Object {

&#x20;   try {

&#x20;       Invoke-RestMethod -Uri http://localhost:3100/api/auth/login -Method POST

&#x20;   }

&#x20;   catch {

&#x20;       Write-Host "Request blocked: $($\_.Exception.Response.StatusCode.value\_\_)"

&#x20;   }

}

```



Expected: First five requests accepted; subsequent requests blocked with HTTP 429.



\### RBAC Protection



Normal user:



```powershell

Invoke-RestMethod -Uri http://localhost:3100/api/admin/certificate -Method POST -Headers @{"x-demo-user"="alice"}

```



Expected: HTTP 403.



Admin:



```powershell

Invoke-RestMethod -Uri http://localhost:3100/api/admin/certificate -Method POST -Headers @{"x-demo-user"="admin"}

```



Expected: HTTP 200.



\### Audit Integrity Verification



```powershell

Invoke-RestMethod http://localhost:3100/api/audit/verify

```



Expected before tampering: `valid = True`.



\### Audit Tampering Simulation



```powershell

Invoke-RestMethod -Uri http://localhost:3100/api/demo/tamper -Method POST

```



Verify again:



```powershell

Invoke-RestMethod http://localhost:3100/api/audit/verify

```



Expected: `valid = False`, with reason `HASH\_MISMATCH`.



\## 7. Test Results



The following demonstrations were successfully tested:



\- Health check returned a healthy status.

\- Authorized users accessed their own resources.

\- Unauthorized resource access was blocked.

\- Rate limiting blocked requests after the configured limit.

\- Normal users were denied certificate issuance.

\- Admin users were authorized.

\- Audit-chain verification detected deliberate record modification.



\## 8. Security Limitations



This is an educational local demonstration, not a production authentication system.



\- The `x-demo-user` header is a simulated identity mechanism and can be spoofed.

\- Token expiry and scope checks are demonstrated using simulated token data.

\- The rate limiter uses in-memory storage and is not distributed.

\- The tampering endpoint is intentionally destructive and must remain disabled outside the isolated demo.

\- The local TLS certificate used in the earlier Week 2 setup is self-signed.



Production deployment would require real authentication, secure token validation, persistent rate limiting, protected audit storage, and trusted TLS certificates.



\## 9. Conclusion



Week 6 integrates security controls developed during the internship into one working demonstration.



The project demonstrates access control, API protection, role authorization, and audit integrity verification through practical API tests.

