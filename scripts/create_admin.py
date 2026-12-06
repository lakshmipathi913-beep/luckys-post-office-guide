#!/usr/bin/env python3
"""
Create or promote an Admin user in server/auth.sqlite without storing any credentials in git.
Reads ADMIN_USERNAME / ADMIN_PASSWORD from environment or prompts interactively.
"""

from __future__ import annotations

import getpass
import os
import sys

SERVER_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "server")
if SERVER_DIR not in sys.path:
    sys.path.insert(0, SERVER_DIR)

import auth_server  # noqa: E402


def main() -> None:
    auth_server.init_auth_db()
    username = (os.environ.get("ADMIN_USERNAME") or "").strip() or input("Admin username: ").strip()
    full_name = (os.environ.get("ADMIN_FULL_NAME") or "").strip() or input("Full name [Post Office Admin]: ").strip() or "Post Office Admin"
    password = os.environ.get("ADMIN_PASSWORD") or getpass.getpass("Admin password (min 8 chars): ")

    if len(password) < 8:
        print("Error: Password must be at least 8 characters.", file=sys.stderr)
        sys.exit(1)

    res = auth_server.create_user_record(
        username=username,
        full_name=full_name,
        email="",
        circle="Directorate / Division",
        designation="Administrator",
        password=password,
        role="admin",
        status="approved",
        reviewed_by="cli-bootstrap",
    )
    print(f"Admin ready: username='{res['username']}', role='{res['role']}', status='{res['status']}'")


if __name__ == "__main__":
    main()
