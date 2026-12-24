
import argparse
import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path


EVENT_TYPES = [
    "login_success",
    "login_failure",
    "idor_attempt",
    "api_request",
    "api_rate_limit"
]

SOURCE_IPS = [
    "192.0.2.10",
    "192.0.2.20",
    "198.51.100.15",
    "203.0.113.25"
]

USERS = [
    "user_101",
    "user_102",
    "user_103",
    "admin_101"
]

EVENT_WEIGHTS = [40, 20, 10, 25, 5]


def generate_event(rng, index, timestamp):
    event_type = rng.choices(
        EVENT_TYPES,
        weights=EVENT_WEIGHTS,
        k=1
    )[0]

    username = rng.choice(USERS)
    source_ip = rng.choice(SOURCE_IPS)

    event = {
        "event_id": f"EVT-{index:05d}",
        "timestamp": timestamp.isoformat(),
        "source_ip": source_ip,
        "username": username,
        "event_type": event_type
    }

    if event_type == "login_success":
        event.update({
            "action": "authentication",
            "outcome": "success",
            "status_code": 200,
            "severity": "INFO"
        })

    elif event_type == "login_failure":
        event.update({
            "action": "authentication",
            "outcome": "failure",
            "status_code": 401,
            "severity": "WARNING",
            "reason": "invalid_credentials"
        })

    elif event_type == "idor_attempt":
        # Ensure requester and resource owner are different.
        other_users = [
            user for user in USERS
            if user != username
        ]

        owner_id = rng.choice(other_users)

        event.update({
            "action": "resource_access",
            "outcome": "denied",
            "status_code": 403,
            "severity": "HIGH",
            "resource_id": f"RES-{rng.randint(1000, 9999)}",
            "requesting_user": username,
            "resource_owner": owner_id,
            "reason": "unauthorized_resource_access"
        })

    elif event_type == "api_request":
        event.update({
            "action": "api_access",
            "method": rng.choice(["GET", "POST", "PUT"]),
            "path": rng.choice([
                "/api/profile",
                "/api/products",
                "/api/orders"
            ]),
            "outcome": "success",
            "status_code": 200,
            "severity": "INFO"
        })

    elif event_type == "api_rate_limit":
        event.update({
            "action": "api_access",
            "method": "GET",
            "path": "/api/login",
            "outcome": "blocked",
            "status_code": 429,
            "severity": "WARNING",
            "reason": "rate_limit_exceeded"
        })

    return event


def generate_logs(count, seed):
    if count < 1:
        raise ValueError("Count must be greater than zero.")

    rng = random.Random(seed)

    start_time = datetime(
        2026, 12, 25, 0, 0, 0,
        tzinfo=timezone.utc
    )

    events = []

    for index in range(1, count + 1):
        timestamp = start_time + timedelta(
            seconds=index * 5
        )

        event = generate_event(
            rng,
            index,
            timestamp
        )

        events.append(event)

    return events


def write_logs(events, output):
    output = Path(output)

    output.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with output.open("w", encoding="utf-8") as file:
        for event in events:
            file.write(
                json.dumps(event, sort_keys=True) + "\n"
            )

    return output


def main():
    parser = argparse.ArgumentParser(
        description=(
            "Generate synthetic authentication "
            "and API security logs."
        )
    )

    parser.add_argument(
        "--output",
        default="artifacts/auth_api_security.jsonl",
        help="Output JSONL file path."
    )

    parser.add_argument(
        "--seed",
        type=int,
        default=2026,
        help="Random seed for reproducible output."
    )

    parser.add_argument(
        "--count",
        type=int,
        default=100,
        help="Number of events to generate."
    )

    args = parser.parse_args()

    try:
        events = generate_logs(
            args.count,
            args.seed
        )

        output = write_logs(
            events,
            args.output
        )

        print("\nSynthetic log generation successful!")
        print(f"Events generated: {len(events)}")
        print(f"Random seed: {args.seed}")
        print(f"Output file: {output.resolve()}")

        summary = {}

        for event in events:
            name = event["event_type"]

            summary[name] = (
                summary.get(name, 0) + 1
            )

        print("\nEvent Summary:")

        for name, total in sorted(summary.items()):
            print(f"{name}: {total}")

        print("\nIDOR Validation:")

        idor_events = [
            event for event in events
            if event["event_type"] == "idor_attempt"
        ]

        valid_idor = all(
            event["requesting_user"] != event["resource_owner"]
            for event in idor_events
        )

        print(f"IDOR events: {len(idor_events)}")
        print(f"Different requester and owner: {valid_idor}")

    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
