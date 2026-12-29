"""Regression coverage for survey retries, using only a new temporary test database."""
import json
import sqlite3
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from uuid import uuid4

import server


class QuietHandler(server.Handler):
    def log_message(self, *args):
        pass


class SubmissionReceipts(unittest.TestCase):
    def setUp(self):
        self.temp = self.enterContext(tempfile.TemporaryDirectory())
        directory = Path(self.temp)
        self.database = directory / "review.sqlite3"
        self.enterContext(patch.object(server, "DB_PATH", self.database))
        server.ensure_runtime_db()
        self.assertEqual(self.count(), 0)
        httpd = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(httpd.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(httpd.shutdown)
        self.url = f"http://127.0.0.1:{httpd.server_port}/api/submit"
        self.answers = {"age": 21, "language": "en", "population": "Other"}
        self.answers.update(consent=True, consent_version="review-v1", submission_id=str(uuid4()),
                            sleep_hours=7, self_reported_stress_0_100=55, trusted_contacts_count=2,
                            group_activities_per_month=2, shared_meals_or_social_events_per_week=3,
                            in_person_conversations_per_week=8, messages_sent_per_day=18,
                            platform_sessions_per_day=10)
        for prefix, count, value in (("lq", 7, 3), ("sci", 6, 3), ("spend", 5, 3),
                                     ("conflict_defense_", 5, 3), ("risk_choice_", 5, 0),
                                     ("delay_immediate_choice_", 6, 1)):
            self.answers.update({f"{prefix}{i}": value for i in range(1, count + 1)})

    def count(self):
        with closing(sqlite3.connect(self.database)) as con:
            return con.execute("SELECT count(*) FROM test_responses").fetchone()[0]

    def post(self, payload, origin=None):
        req = Request(self.url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "Origin": origin or self.url.split("/api")[0]})
        try:
            with urlopen(req, timeout=8) as reply:
                return reply.status, json.load(reply)
        except HTTPError as error:
            with error:
                return error.code, json.load(error)

    def test_replays_and_conflicts_leave_one_new_row(self):
        answers = {**self.answers, "submission_id": str(uuid4())}
        with ThreadPoolExecutor(max_workers=6) as pool:
            replies = list(pool.map(self.post, [answers] * 6))
        self.assertEqual([status for status, _ in replies], [200] * 6)
        self.assertEqual(len({body["submission_id"] for _, body in replies}), 1)
        self.assertEqual(sum(not body["already_saved"] for _, body in replies), 1)
        self.assertEqual(self.post({**answers, "age": 22})[0], 409)
        self.assertEqual(self.post({**answers, "submission_id": "bad-id"})[0], 400)
        self.assertEqual(self.count(), 1)

    def test_failure_retry_and_reopen(self):
        with closing(sqlite3.connect(self.database)) as con, con:
            con.execute("""CREATE TRIGGER fail_write BEFORE INSERT ON test_responses
                BEGIN SELECT RAISE(ABORT,'fixture'); END""")
        self.assertEqual(self.post(self.answers)[0], 503)
        self.assertEqual(self.count(), 0)
        with closing(sqlite3.connect(self.database)) as con, con:
            con.execute("DROP TRIGGER fail_write")
        self.assertEqual(self.post(self.answers)[0], 200)
        server.ensure_runtime_db()
        self.assertTrue(self.post(self.answers)[1]["already_saved"])
        self.assertEqual(self.count(), 1)

    def test_reject_invalid(self):
        for delta in ({"age":15},{"age":25},{"lq1":6},{"risk_choice_2":True},{"consent":False},
                      {"consent":"true"},{"consent_version":"old"},{"name":"fixture"},
                      {"sleep_hours":15},{"population":"invalid"},{"language":"unknown"}):
            self.assertEqual(self.post({**self.answers, **delta})[0],400)
        for key in ("submission_id","consent","age","spend1"):
            self.assertEqual(self.post({k:v for k,v in self.answers.items() if k!=key})[0],400)
        self.assertEqual(self.post(self.answers, "null")[0],403)
        self.assertEqual(self.count(),0)

    def test_no_private_read_or_export(self):
        self.assertEqual(self.post(self.answers)[0],200)
        base=self.url.split("/api")[0]
        for path in ("/api/responses","/api/export.csv","/api/records","/private-test/review.sqlite3"):
            with self.assertRaises(HTTPError) as error:
                urlopen(base+path)
            self.assertIn(error.exception.code,(403,404))
            error.exception.close()
        for path in ("/api/summary","/api/pilot","/api/pilot.csv"):
            with urlopen(base+path) as reply:
                body=reply.read()
                self.assertNotIn(self.answers["submission_id"].encode(),body)
                self.assertNotIn(b"fictional_test",body)
                if path.endswith(".csv"):
                    self.assertEqual(body.count(b"synthetic_pilot"),420)
                elif path.endswith("pilot"):
                    self.assertEqual(json.loads(body)["live"],[])
                else:
                    self.assertEqual(json.loads(body)["source_counts"]["live_submission"],0)

    def test_reject_unrelated_schema(self):
        other=self.database.with_name("unrelated.sqlite3")
        with closing(sqlite3.connect(other)) as con:
            con.execute("CREATE TABLE other(x)")
        with patch.object(server,"DB_PATH",other), self.assertRaises(RuntimeError):
            server.ensure_runtime_db()

