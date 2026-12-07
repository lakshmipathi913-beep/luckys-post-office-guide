#!/usr/bin/env python3
"""
Auth & Admin Approval Server for Lucky's Post Office Guide.

Provides PBKDF2-HMAC-SHA256 authentication, Bearer token sessions,
self-registration (pending Admin approval), and Admin user approval APIs
backed by SQLite (server/auth.sqlite).
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import platform
import secrets
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUTH_DB_PATH = os.environ.get("AUTH_DB_PATH") or os.path.join(ROOT, "server", "auth.sqlite")
SESSION_TTL_SECONDS = 7 * 24 * 3600
FRONTEND_URL = "https://lakshmipathi913-beep.github.io/luckys-post-office-guide/"


def _hash_password(password: str, salt_hex: str) -> str:
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_hex.encode("utf-8"), 200_000)
    return dk.hex()


def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _public_user(row) -> dict:
    return {
        "id": row[0],
        "username": row[1],
        "fullName": row[2],
        "email": row[3] or "",
        "circle": row[4] or "",
        "designation": row[5] or "",
        "role": row[6],
        "status": row[7],
        "createdAt": row[10],
        "reviewedAt": row[11],
        "reviewedBy": row[12],
    }


def init_auth_db() -> None:
    db_dir = os.path.dirname(os.path.abspath(AUTH_DB_PATH))
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
    conn = sqlite3.connect(AUTH_DB_PATH, timeout=15.0)
    try:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT,
                circle TEXT,
                designation TEXT,
                role TEXT NOT NULL,
                status TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL,
                reviewed_at TEXT,
                reviewed_by TEXT
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                expires_at INTEGER NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        conn.commit()
        env_u = (os.environ.get("ADMIN_USERNAME") or "").strip().lower()
        env_p = os.environ.get("ADMIN_PASSWORD") or ""
        if env_u and len(env_p) >= 8:
            cnt = conn.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'").fetchone()[0]
            if cnt == 0:
                conn.close()
                create_user_record(
                    username=env_u,
                    full_name=os.environ.get("ADMIN_FULL_NAME", "Division Administrator"),
                    email="",
                    circle="Directorate / Division",
                    designation="Administrator",
                    password=env_p,
                    role="admin",
                    status="approved",
                    reviewed_by="env-bootstrap",
                )
                return
    finally:
        try:
            conn.close()
        except Exception:
            pass


def create_user_record(
    *,
    username: str,
    full_name: str,
    email: str,
    circle: str,
    designation: str,
    password: str,
    role: str = "user",
    status: str = "pending",
    reviewed_by: str | None = None,
) -> dict:
    init_auth_db()
    clean_u = (username or "").strip().lower()
    if len(clean_u) < 3:
        raise ValueError("Username must be at least 3 characters.")
    if len(password or "") < 8:
        raise ValueError("Password must be at least 8 characters.")
    salt = secrets.token_hex(16)
    pw_hash = _hash_password(password, salt)
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    uid = f"usr-{secrets.token_hex(8)}"
    conn = sqlite3.connect(AUTH_DB_PATH)
    try:
        existing = conn.execute("SELECT id FROM users WHERE username = ?", (clean_u,)).fetchone()
        if existing:
            raise ValueError("Username already exists.")
        conn.execute(
            """INSERT INTO users
               (id, username, full_name, email, circle, designation, role, status,
                password_salt, password_hash, created_at, reviewed_at, reviewed_by)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                uid,
                clean_u,
                full_name.strip(),
                email.strip(),
                circle.strip(),
                designation.strip(),
                role,
                status,
                salt,
                pw_hash,
                now,
                now if status == "approved" else None,
                reviewed_by,
            ),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        return _public_user(row)
    finally:
        conn.close()


def issue_session(user_id: str) -> str:
    raw_token = secrets.token_urlsafe(32)
    t_hash = _hash_token(raw_token)
    now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    exp = int(time.time()) + SESSION_TTL_SECONDS
    conn = sqlite3.connect(AUTH_DB_PATH)
    try:
        conn.execute(
            "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
            (t_hash, user_id, exp, now_iso),
        )
        conn.commit()
    finally:
        conn.close()
    return raw_token


def authenticate_bearer(auth_header: str | None) -> dict | None:
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    raw_tok = auth_header[7:].strip()
    if not raw_tok:
        return None
    init_auth_db()
    t_hash = _hash_token(raw_tok)
    now_ts = int(time.time())
    conn = sqlite3.connect(AUTH_DB_PATH)
    try:
        srow = conn.execute(
            "SELECT user_id, expires_at FROM sessions WHERE token_hash = ?", (t_hash,)
        ).fetchone()
        if not srow or int(srow[1]) < now_ts:
            if srow:
                conn.execute("DELETE FROM sessions WHERE token_hash = ?", (t_hash,))
                conn.commit()
            return None
        urow = conn.execute("SELECT * FROM users WHERE id = ?", (srow[0],)).fetchone()
        if not urow or urow[7] != "approved":
            return None
        return _public_user(urow)
    finally:
        conn.close()


class AuthHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _send_cors_headers(self) -> None:
        origin = self.headers.get("Origin") or ""
        allowed_cfg = (os.environ.get("AUTH_CORS_ORIGINS") or "*").strip()
        allow_origin = "*"
        if allowed_cfg != "*":
            allowed_list = [o.strip() for o in allowed_cfg.split(",") if o.strip()]
            allow_origin = origin if origin in allowed_list else (allowed_list[0] if allowed_list else "*")
        self.send_header("Access-Control-Allow-Origin", allow_origin)
        if allow_origin != "*":
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def _send_json(self, code: int, data: dict) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def _read_json_body(self) -> dict | None:
        length = int(self.headers.get("Content-Length") or "0")
        raw = self.rfile.read(min(length, 65536)).decode("utf-8", errors="replace")
        try:
            return json.loads(raw or "{}")
        except json.JSONDecodeError:
            return None

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/" or path == "/index.json":
            self._send_json(
                200,
                {
                    "ok": True,
                    "service": "Lucky's Post Office Guide — Live Python Auth Server",
                    "healthEndpoint": "/api/auth/health",
                    "bootstrapEndpoint": "/api/auth/bootstrap-status",
                    "frontendUrl": FRONTEND_URL,
                },
            )
            return
        if path == "/api/auth/health":
            init_auth_db()
            conn = sqlite3.connect(AUTH_DB_PATH, timeout=15.0)
            try:
                adm_cnt = conn.execute(
                    "SELECT COUNT(*) FROM users WHERE role = 'admin' AND status = 'approved'"
                ).fetchone()[0]
                pend_cnt = conn.execute("SELECT COUNT(*) FROM users WHERE status = 'pending'").fetchone()[0]
                appr_cnt = conn.execute("SELECT COUNT(*) FROM users WHERE status = 'approved'").fetchone()[0]
                total_cnt = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
            finally:
                conn.close()
            self._send_json(
                200,
                {
                    "ok": True,
                    "service": "auth-approvals",
                    "runtime": "python",
                    "pythonVersion": platform.python_version(),
                    "adminExists": adm_cnt > 0,
                    "pendingCount": pend_cnt,
                    "approvedCount": appr_cnt,
                    "totalUsers": total_cnt,
                    "serverTime": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                },
            )
            return
        if path == "/api/auth/bootstrap-status":
            init_auth_db()
            conn = sqlite3.connect(AUTH_DB_PATH)
            try:
                adm_cnt = conn.execute(
                    "SELECT COUNT(*) FROM users WHERE role = 'admin' AND status = 'approved'"
                ).fetchone()[0]
                pend_cnt = conn.execute("SELECT COUNT(*) FROM users WHERE status = 'pending'").fetchone()[0]
            finally:
                conn.close()
            allow = (os.environ.get("ALLOW_FIRST_ADMIN_BOOTSTRAP", "1") == "1") and adm_cnt == 0
            self_signup = os.environ.get("REQUIRE_ADMIN_APPROVAL", "0") != "1"
            self._send_json(200, {"adminExists": adm_cnt > 0, "pendingCount": pend_cnt, "allowBootstrap": allow, "selfSignupEnabled": self_signup})
            return
        if path == "/api/auth/me":
            user = authenticate_bearer(self.headers.get("Authorization"))
            if not user:
                self._send_json(401, {"error": "Unauthorized or session expired."})
                return
            self._send_json(200, {"user": user})
            return
        if path == "/api/admin/users":
            admin = authenticate_bearer(self.headers.get("Authorization"))
            if not admin or admin["role"] != "admin":
                self._send_json(403, {"error": "Admin privileges required."})
                return
            init_auth_db()
            conn = sqlite3.connect(AUTH_DB_PATH)
            try:
                rows = conn.execute(
                    "SELECT * FROM users ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC"
                ).fetchall()
            finally:
                conn.close()
            users = [_public_user(r) for r in rows]
            self._send_json(
                200,
                {
                    "users": users,
                    "counts": {
                        "pending": sum(1 for u in users if u["status"] == "pending"),
                        "approved": sum(1 for u in users if u["status"] == "approved"),
                        "rejected": sum(1 for u in users if u["status"] in ("rejected", "revoked")),
                    },
                },
            )
            return
        self._send_json(404, {"error": "Not found"})

    def do_POST(self):
        path = self.path.split("?")[0]
        body = self._read_json_body()
        if body is None:
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        if path == "/api/auth/bootstrap-admin":
            init_auth_db()
            if os.environ.get("ALLOW_FIRST_ADMIN_BOOTSTRAP", "1") != "1":
                self._send_json(403, {"error": "Initial Admin UI bootstrap is disabled on this server."})
                return
            conn = sqlite3.connect(AUTH_DB_PATH)
            adm_cnt = conn.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'").fetchone()[0]
            conn.close()
            if adm_cnt > 0:
                self._send_json(403, {"error": "An Admin account already exists."})
                return
            try:
                user = create_user_record(
                    username=body.get("username", ""),
                    full_name=body.get("fullName", "Division Administrator"),
                    email="",
                    circle="Directorate / Division",
                    designation="Administrator",
                    password=body.get("password", ""),
                    role="admin",
                    status="approved",
                    reviewed_by="initial-bootstrap",
                )
                tok = issue_session(user["id"])
                self._send_json(201, {"token": tok, "user": user})
            except ValueError as e:
                self._send_json(400, {"error": str(e)})
            return

        if path == "/api/auth/register":
            try:
                req_approval = os.environ.get("REQUIRE_ADMIN_APPROVAL", "0") == "1"
                init_status = "pending" if req_approval else "approved"
                user = create_user_record(
                    username=body.get("username", ""),
                    full_name=body.get("fullName", ""),
                    email=body.get("email", ""),
                    circle=body.get("circle", "All India"),
                    designation=body.get("designation", "Postal Assistant (PA/SA)"),
                    password=body.get("password", ""),
                    role="user",
                    status=init_status,
                    reviewed_by=None if req_approval else "self-signup",
                )
                if init_status == "approved":
                    tok = issue_session(user["id"])
                    self._send_json(
                        201,
                        {
                            "ok": True,
                            "status": "approved",
                            "token": tok,
                            "user": user,
                            "message": f"Welcome, {user['fullName']}! Your learner account is active.",
                        },
                    )
                    return
                self._send_json(
                    201,
                    {
                        "ok": True,
                        "status": "pending",
                        "message": f"Registration submitted for '{user['username']}'. Admin approval is required before signing in.",
                    },
                )
            except ValueError as e:
                self._send_json(400, {"error": str(e)})
            return

        if path == "/api/auth/login":
            init_auth_db()
            uname = (body.get("username") or "").strip().lower()
            pw = body.get("password") or ""
            expected_role = body.get("expectedRole")
            conn = sqlite3.connect(AUTH_DB_PATH)
            try:
                row = conn.execute(
                    "SELECT * FROM users WHERE username = ? OR (email != '' AND LOWER(email) = ?) LIMIT 1",
                    (uname, uname),
                ).fetchone()
            finally:
                conn.close()
            if not row or not hmac.compare_digest(_hash_password(pw, row[8]), row[9]):
                self._send_json(401, {"error": "Invalid username or password."})
                return
            if expected_role == "admin" and row[6] != "admin":
                self._send_json(403, {"error": "This account does not have Admin privileges."})
                return
            if row[7] == "pending":
                self._send_json(
                    403,
                    {"error": "Sign-in blocked: Your account is pending Admin approval.", "accountStatus": "pending"},
                )
                return
            if row[7] != "approved":
                self._send_json(
                    403,
                    {"error": f"Access {row[7]}: Contact the Admin to restore approval.", "accountStatus": row[7]},
                )
                return
            tok = issue_session(row[0])
            self._send_json(200, {"token": tok, "user": _public_user(row)})
            return

        if path == "/api/auth/logout":
            auth_h = self.headers.get("Authorization") or ""
            if auth_h.startswith("Bearer "):
                t_hash = _hash_token(auth_h[7:].strip())
                conn = sqlite3.connect(AUTH_DB_PATH)
                try:
                    conn.execute("DELETE FROM sessions WHERE token_hash = ?", (t_hash,))
                    conn.commit()
                finally:
                    conn.close()
            self._send_json(200, {"ok": True})
            return

        if path == "/api/admin/decision":
            admin = authenticate_bearer(self.headers.get("Authorization"))
            if not admin or admin["role"] != "admin":
                self._send_json(403, {"error": "Admin privileges required."})
                return
            uid = body.get("userId")
            decision = body.get("decision")
            if decision not in ("approved", "rejected", "revoked"):
                self._send_json(400, {"error": "Decision must be approved, rejected, or revoked."})
                return
            if uid == admin["id"] and decision != "approved":
                self._send_json(400, {"error": "Active Admin cannot revoke their own account."})
                return
            now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            conn = sqlite3.connect(AUTH_DB_PATH)
            try:
                cur = conn.execute(
                    "UPDATE users SET status = ?, reviewed_at = ?, reviewed_by = ? WHERE id = ?",
                    (decision, now, admin["username"], uid),
                )
                if cur.rowcount == 0:
                    self._send_json(404, {"error": "User not found."})
                    return
                if decision != "approved":
                    conn.execute("DELETE FROM sessions WHERE user_id = ?", (uid,))
                conn.commit()
                row = conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
            finally:
                conn.close()
            self._send_json(200, {"ok": True, "user": _public_user(row)})
            return

        self._send_json(404, {"error": "Not found"})


def main() -> None:
    init_auth_db()
    cloud_port = os.environ.get("PORT")
    host = os.environ.get("AUTH_HOST") or ("0.0.0.0" if cloud_port else "127.0.0.1")
    port = int(cloud_port or os.environ.get("AUTH_PORT", "8787"))
    httpd = ThreadingHTTPServer((host, port), AuthHandler)
    print(f"Lucky's Auth & Admin Approval Server running at http://{host}:{port}", flush=True)
    httpd.serve_forever()


if __name__ == "__main__":
    main()
