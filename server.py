#!/usr/bin/env python3
"""Local full-stack server for the Loneliness and Risk Decisions project."""

from __future__ import annotations

import json
import math
import mimetypes
import os
import shutil
import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from uuid import UUID
from urllib.parse import unquote, urlparse


ROOT = Path(__file__).resolve().parent
STATIC_DIR = ROOT / "static"
DATA_DIR = ROOT / "data"
ASSET_DIR = ROOT / "assets"
DB_PATH = ROOT / "private-test" / "review.sqlite3"
PUBLIC = ROOT / "dist" / "api"
PAGE_ROUTES = {"/", "/index.html", "/survey", "/dashboard", "/research", "/evidence", "/downloads", "/contact"}

def mean(values: list[float]) -> float:
    return sum(values) / len(values) if values else 0.0


def scale_0_100(value: float, min_value: float = 1.0, max_value: float = 5.0) -> float:
    return max(0.0, min(100.0, (value - min_value) / (max_value - min_value) * 100.0))


def number(payload: dict, key: str, default: float = 0.0) -> float:
    try:
        return float(payload.get(key, default))
    except (TypeError, ValueError):
        return default


def item_values(payload: dict, prefix: str, count: int, default: float = 3.0) -> list[float]:
    return [number(payload, f"{prefix}{i}", default) for i in range(1, count + 1)]


def binary_values(payload: dict, prefix: str, count: int) -> list[float]:
    values = []
    for i in range(1, count + 1):
        raw = payload.get(f"{prefix}{i}", 0)
        if isinstance(raw, bool):
            values.append(1.0 if raw else 0.0)
        else:
            try:
                values.append(1.0 if float(raw) >= 1 else 0.0)
            except (TypeError, ValueError):
                values.append(0.0)
    return values


def classify(scores: dict) -> str:
    if scores["risk_decision_index"] < 38 and scores["social_connection_score"] >= 55:
        return "Social-buffered deliberator"
    if scores["immediate_reward_bias"] >= 67 and scores["impulsive_spending_score"] >= 60:
        return "Reward-sensitive accelerator"
    if scores["high_risk_choice_score"] >= 70:
        return "Risk-seeking chooser"
    if scores["conflict_defense_score"] >= 65:
        return "Conflict-defensive responder"
    return "Balanced decision-maker"


def validate_submission(payload):
    if payload.get("consent") is not True or payload.get("consent_version") != "review-v1":
        raise ValueError("Explicit test consent required")
    if payload.get("language") not in ("en", "zh") or payload.get("population") not in (
        "High school student", "Undergraduate student", "Early career adult", "Other"
    ):
        raise ValueError("Invalid survey options")
    fields = [("age", 16, 24), ("platform_sessions_per_day", 0, 80),
              ("messages_sent_per_day", 0, 200), ("in_person_conversations_per_week", 0, 80),
              ("shared_meals_or_social_events_per_week", 0, 30), ("group_activities_per_month", 0, 30),
              ("trusted_contacts_count", 0, 20), ("self_reported_stress_0_100", 0, 100)]
    sleep = payload.get("sleep_hours")
    if type(sleep) not in (int, float) or not 0 <= sleep <= 14 or round(sleep, 1) != sleep:
        raise ValueError("Invalid sleep duration")
    for prefix, count, low, high in (
        ("lq", 7, 1, 5), ("sci", 6, 1, 5), ("spend", 5, 1, 5),
        ("conflict_defense_", 5, 1, 5), ("delay_immediate_choice_", 6, 0, 1),
        ("risk_choice_", 5, 0, 1),
    ):
        fields.extend((f"{prefix}{index}", low, high) for index in range(1, count + 1))
    allowed = {"language","population","submission_id","consent","consent_version","sleep_hours"}
    if set(payload) != allowed.union(key for key, _, _ in fields):
        raise ValueError("Missing or unknown field")
    for key, low, high in fields:
        if type(payload[key]) is not int:
            raise ValueError("Expected integer")
        try:
            value = float(payload[key])
        except (KeyError, TypeError, ValueError, OverflowError):
            value = math.nan
        if not value.is_integer() or not low <= value <= high:
            raise ValueError(f"Answer {key} must be an integer between {low} and {high}")


def score_payload(payload: dict) -> dict:
    loneliness_score = scale_0_100(mean(item_values(payload, "lq", 7)))
    social_connection_score = scale_0_100(mean(item_values(payload, "sci", 6)))
    immediate_reward_bias = mean(binary_values(payload, "delay_immediate_choice_", 6)) * 100
    impulsive_spending_score = scale_0_100(mean(item_values(payload, "spend", 5)))
    high_risk_choice_score = mean(binary_values(payload, "risk_choice_", 5)) * 100
    conflict_defense_score = scale_0_100(mean(item_values(payload, "conflict_defense_", 5)))
    risk_decision_index = (
        0.35 * immediate_reward_bias
        + 0.25 * impulsive_spending_score
        + 0.25 * high_risk_choice_score
        + 0.15 * conflict_defense_score
    )
    scores = {
        "loneliness_score": round(loneliness_score, 1),
        "social_connection_score": round(social_connection_score, 1),
        "immediate_reward_bias": round(immediate_reward_bias, 1),
        "impulsive_spending_score": round(impulsive_spending_score, 1),
        "high_risk_choice_score": round(high_risk_choice_score, 1),
        "conflict_defense_score": round(conflict_defense_score, 1),
        "risk_decision_index": round(risk_decision_index, 1),
    }
    scores["decision_type"] = classify(scores)
    scores["interpretation"] = interpret(scores)
    return scores


def interpret(scores: dict) -> str:
    risk = scores["risk_decision_index"]
    loneliness = scores["loneliness_score"]
    connection = scores["social_connection_score"]
    if risk >= 70:
        risk_text = "high"
    elif risk >= 50:
        risk_text = "moderate"
    else:
        risk_text = "lower"
    if loneliness >= 65 and connection < 45:
        mechanism = "The profile suggests a combination of perceived isolation and weaker social buffering."
    elif loneliness >= 65:
        mechanism = "Loneliness is elevated, but some connection resources remain visible."
    elif connection >= 60:
        mechanism = "Social connection appears to be a protective factor in this profile."
    else:
        mechanism = "The profile is mixed and should be interpreted as educational, not diagnostic."
    return f"Your composite risk-decision profile is {risk_text}. {mechanism}"


def load_json(path: Path) -> dict | list:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def ensure_runtime_db():
    if DB_PATH.parent.is_symlink() or DB_PATH.is_symlink():
        raise RuntimeError("Unexpected database link")
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(DB_PATH)) as con, con:
        con.execute("BEGIN IMMEDIATE")
        if con.execute("PRAGMA application_id").fetchone()[0] != 712604:
            if con.execute("SELECT 1 FROM sqlite_master").fetchone():
                raise RuntimeError("Not a review database")
            con.execute("PRAGMA application_id=712604")
        con.execute("""CREATE TABLE IF NOT EXISTS test_responses (
            submission_id TEXT PRIMARY KEY NOT NULL,
            created_at TEXT NOT NULL,
            source_type TEXT NOT NULL CHECK(source_type='fictional_test'),
            consent_version TEXT NOT NULL CHECK(consent_version='review-v1'),
            answers TEXT NOT NULL,
            scores TEXT NOT NULL)""")


class Handler(BaseHTTPRequestHandler):
    server_version = "LonelinessRiskLab/1.0"

    def log_message(self, fmt: str, *args) -> None:
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; connect-src 'self'")
        super().end_headers()

    def allowed(self, write=False):
        host = f"127.0.0.1:{self.server.server_port}"
        return self.headers.get("Host") == host and (not write or self.headers.get("Origin") == "http://" + host)

    def do_GET(self):
        if not self.allowed():
            return self.send_json({"error":"Forbidden"}, 403)
        path = unquote(urlparse(self.path).path)
        if path in PAGE_ROUTES:
            return self.send_index()
        if path == "/favicon.ico":
            return self.send_file(STATIC_DIR / "favicon.svg", "image/svg+xml")
        if path == "/api/submissions/capabilities":
            return self.send_json({"idempotent_submissions": 1})
        if path in ("/api/responses", "/api/export.csv", "/api/records"):
            return self.send_json({"error":"Private records unavailable"}, 403)
        if path in ("/api/summary", "/api/config", "/api/pilot"):
            name = {"/api/summary":"summary", "/api/config":"config", "/api/pilot":"responses"}[path]
            return self.send_json(load_json(PUBLIC / (name + ".json")))
        if path == "/api/pilot.csv":
            self.send_header_csv()
            return
        if path.startswith("/static/"):
            return self.send_file(STATIC_DIR / path.removeprefix("/static/"))
        if path.startswith("/assets/"):
            return self.send_file(ASSET_DIR / path.removeprefix("/assets/"))
        if path.startswith("/outputs/"):
            return self.send_file(ROOT / path.removeprefix("/"))
        return self.not_found()

    def do_HEAD(self) -> None:
        if not self.allowed():
            return self.send_json({"error":"Forbidden"}, 403)
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        if path in PAGE_ROUTES:
            return self.send_index(head_only=True)
        if path == "/favicon.ico":
            return self.send_file(STATIC_DIR / "favicon.svg", "image/svg+xml", head_only=True)
        if path.startswith("/static/"):
            return self.send_file(STATIC_DIR / path.removeprefix("/static/"), head_only=True)
        if path.startswith("/assets/"):
            return self.send_file(ASSET_DIR / path.removeprefix("/assets/"), head_only=True)
        if path.startswith("/outputs/"):
            return self.send_file(ROOT / path.removeprefix("/"), head_only=True)
        return self.not_found()

    def send_header_csv(self):
        data = (PUBLIC / "export.csv").read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/csv; charset=utf-8")
        self.send_header("Content-Disposition", "attachment; filename=synthetic-pilot.csv")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:
        if not self.allowed(True):
            return self.send_json({"error":"Forbidden"}, 403)
        if self.headers.get_content_type() != "application/json":
            return self.send_json({"error":"JSON required"}, 415)
        parsed = urlparse(self.path)
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 65536:
                return self.send_json({"error": "Expected 1 to 65536 bytes of JSON"}, status=HTTPStatus.BAD_REQUEST)
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("Expected a questionnaire object")
        except (ValueError, UnicodeError, RecursionError):
            return self.send_json({"error": "Expected a valid JSON object"}, status=HTTPStatus.BAD_REQUEST)

        if parsed.path != "/api/submit":
            return self.not_found()
        try:
            validate_submission(payload)
            request_id = str(UUID(payload.pop("submission_id")))
            canonical = json.dumps(payload, sort_keys=True, allow_nan=False)
        except (ValueError, TypeError, AttributeError):
            return self.send_json({"error":"Invalid review submission"}, 400)
        try:
            with closing(sqlite3.connect(DB_PATH.as_uri()+"?mode=rw", uri=True)) as con, con:
                con.execute("BEGIN IMMEDIATE")
                previous = con.execute("SELECT answers,scores FROM test_responses WHERE submission_id=?",
                                       (request_id,)).fetchone()
                if previous:
                    if previous[0] != canonical:
                        return self.send_json({"error":"Submission conflict"}, 409)
                    scores = json.loads(previous[1])
                else:
                    scores = score_payload(payload)
                    con.execute("""INSERT INTO test_responses
                        (submission_id,created_at,source_type,consent_version,answers,scores)
                        VALUES (?,?,'fictional_test',?,?,?)""",
                        (request_id, datetime.now(timezone.utc).isoformat(),
                         payload["consent_version"], canonical, json.dumps(scores)))
        except sqlite3.Error:
            return self.send_json({"error":"Storage unavailable"}, 503)
        return self.send_json({"saved":True, "submission_id":request_id,
                               "scores":scores, "already_saved":bool(previous)})

    def send_index(self, head_only: bool = False) -> None:
        # Only the Python application serves the database API. Static exports carry
        # their own deployment settings and continue to score locally in the browser.
        page = (STATIC_DIR / "index.html").read_bytes()
        config = b"<script>window.LRDL_CONFIG={apiBase:window.location.origin,review:true};</script>"
        page = page.replace(b"<head>", b"<head>" + config, 1)
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.end_headers()
        if not head_only:
            self.wfile.write(page)

    def send_file(self, path: Path, content_type: str | None = None, head_only: bool = False) -> None:
        public_root = next((directory for directory in (STATIC_DIR, ASSET_DIR, ROOT / "outputs")
                            if path.is_relative_to(directory)), None)
        try:
            resolved = path.resolve()
            if public_root is None or not resolved.is_relative_to(public_root.resolve()) or not resolved.is_file():
                return self.not_found()
            with resolved.open("rb") as stream:
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", content_type or mimetypes.guess_type(str(path))[0] or "application/octet-stream")
                self.send_header("Content-Length", str(os.fstat(stream.fileno()).st_size))
                self.end_headers()
                if not head_only:
                    shutil.copyfileobj(stream, self.wfile)
        except (FileNotFoundError, PermissionError, ValueError, RuntimeError):
            return self.not_found()

    def send_json(self, payload: dict | list, status: HTTPStatus = HTTPStatus.OK) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def not_found(self) -> None:
        self.send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)


def run():
    host, port = "127.0.0.1", 18765
    ensure_runtime_db()
    server = ThreadingHTTPServer((host, port), Handler)
    print(f"Loneliness Risk Lab running at http://{host}:{port}")
    print("Press Ctrl+C to stop.")
    server.serve_forever()


if __name__ == "__main__":
    run()
