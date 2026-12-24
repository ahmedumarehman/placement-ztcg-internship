## Synthetic Security Telemetry

The Python generator creates five types of events:

| Event          | Description                            |
| -------------- | -------------------------------------- |
| login_success  | Successful authentication              |
| login_failure  | Failed authentication                  |
| idor_attempt   | Simulated unauthorized resource access |
| api_request    | Normal API activity                    |
| api_rate_limit | Blocked API request                    |

### Generate Logs

```powershell
python -m scripts.generate_logs --output artifacts/auth_api_security.jsonl --seed 2026 --count 100
```
