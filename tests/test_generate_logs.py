
import json
import tempfile
import unittest
from pathlib import Path

from scripts.generate_logs import generate_logs, write_logs


class TestSecurityLogGenerator(unittest.TestCase):

    def test_correct_event_count(self):
        events = generate_logs(100, 2026)
        self.assertEqual(len(events), 100)

    def test_reproducible_output(self):
        first = generate_logs(100, 2026)
        second = generate_logs(100, 2026)

        self.assertEqual(first, second)

    def test_different_seeds(self):
        first = generate_logs(100, 2026)
        second = generate_logs(100, 2027)

        self.assertNotEqual(first, second)

    def test_supported_event_types(self):
        events = generate_logs(500, 2026)

        supported_types = {
            "login_success",
            "login_failure",
            "idor_attempt",
            "api_request",
            "api_rate_limit"
        }

        for event in events:
            self.assertIn(
                event["event_type"],
                supported_types
            )

    def test_security_event_status_codes(self):
        events = generate_logs(500, 2026)

        expected_status_codes = {
            "login_success": 200,
            "login_failure": 401,
            "idor_attempt": 403,
            "api_request": 200,
            "api_rate_limit": 429
        }

        for event in events:
            expected = expected_status_codes[
                event["event_type"]
            ]

            self.assertEqual(
                event["status_code"],
                expected
            )

    def test_idor_has_different_resource_owner(self):
        events = generate_logs(500, 2026)

        idor_events = [
            event for event in events
            if event["event_type"] == "idor_attempt"
        ]

        self.assertGreater(len(idor_events), 0)

        for event in idor_events:
            self.assertNotEqual(
                event["requesting_user"],
                event["resource_owner"]
            )

            self.assertEqual(event["status_code"], 403)
            self.assertEqual(event["outcome"], "denied")

    def test_jsonl_file_creation(self):
        events = generate_logs(10, 2026)

        with tempfile.TemporaryDirectory() as temp_dir:
            output = Path(temp_dir) / "security.jsonl"

            write_logs(events, output)

            self.assertTrue(output.exists())

            lines = output.read_text(
                encoding="utf-8"
            ).splitlines()

            self.assertEqual(len(lines), 10)

            for line in lines:
                parsed_event = json.loads(line)
                self.assertIsInstance(parsed_event, dict)

    def test_invalid_count(self):
        with self.assertRaises(ValueError):
            generate_logs(0, 2026)

    def test_negative_count(self):
        with self.assertRaises(ValueError):
            generate_logs(-10, 2026)


if __name__ == "__main__":
    unittest.main()
