#!/usr/bin/env python3
"""Woodhouse sidecar node for macOS — chronos-lite, rituals, git sentinel, network audit."""
from __future__ import annotations

import json
import os
import platform
import socket
import ssl
import subprocess
import time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

NODE_ID = os.environ.get("WOODHOUSE_NODE_ID", "ecs-mac-mini")
DISPLAY = os.environ.get("WOODHOUSE_DISPLAY_NAME", "Mac mini sidecar")
REPO = Path(os.environ.get("TORTUCA_REPO", Path.home() / "tortuca"))
AUDIT_HOSTS = [h.strip() for h in os.environ.get("WOODHOUSE_AUDIT_HOSTS", "alfred2.netlify.app,esaddler1212-jpg.github.io").split(",") if h.strip()]
_LISTEN = int(os.environ.get("WOODHOUSE_PORT", "8787"))
_FOCUS_START = time.time()
_LAST_APP = ""


def _front_app() -> str:
    if platform.system() != "Darwin":
        return platform.node()
    try:
        out = subprocess.run(
            ["osascript", "-e", 'tell application "System Events" to get name of first application process whose frontmost is true'],
            capture_output=True,
            text=True,
            timeout=2,
        )
        return out.stdout.strip() or "unknown"
    except Exception:
        return "unknown"


def chronos_summary() -> tuple[str, list[dict[str, Any]]]:
    global _LAST_APP, _FOCUS_START
    app = _front_app()
    if app != _LAST_APP:
        _LAST_APP = app
        _FOCUS_START = time.time()
    mins = int((time.time() - _FOCUS_START) / 60)
    fatigue = mins >= 90
    summary = f"{app} · {mins} min" + (" · stretch break?" if fatigue else "")
    metrics = [
        {"key": "focus_mins", "label": "Focus block (min)", "value": mins, "alert": fatigue},
        {"key": "front_app", "label": "Front app", "value": app},
    ]
    return summary, metrics


def snapshot() -> dict[str, Any]:
    summary, metrics = chronos_summary()
    status = "degraded" if metrics[0].get("alert") else "ok"
    return {
        "protocol": "woodhouse/node/v1",
        "nodeId": NODE_ID,
        "nodeType": "sidecar",
        "displayName": DISPLAY,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "status": status,
        "summary": summary,
        "metrics": metrics,
        "priorityActions": ["Stretch break"] if status == "degraded" else [],
    }


def run_ritual(scene: str) -> dict[str, Any]:
    if platform.system() == "Darwin":
        vol = {"focus": 35, "gaming": 70, "study": 25, "cyber": 40, "daylight": 55}.get(scene, 45)
        subprocess.run(["osascript", "-e", f"set volume output volume {vol}"], check=False)
    return {"ok": True, "scene": scene}


def git_sentinel() -> dict[str, Any]:
    if not REPO.is_dir():
        return {"ok": False, "error": "repo missing"}
    try:
        status = subprocess.run(["git", "-C", str(REPO), "status", "-sb"], capture_output=True, text=True, timeout=8)
        diff = subprocess.run(["git", "-C", str(REPO), "diff", "--stat"], capture_output=True, text=True, timeout=8)
        return {"ok": True, "status": status.stdout.strip(), "diffStat": diff.stdout.strip()[:2000]}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def network_audit() -> dict[str, Any]:
    rows = []
    for host in AUDIT_HOSTS[:6]:
        try:
            ctx = ssl.create_default_context()
            with socket.create_connection((host, 443), timeout=5) as sock:
                with ctx.wrap_socket(sock, server_hostname=host) as ssock:
                    cert = ssock.getpeercert()
                    exp = cert.get("notAfter", "?")
                    rows.append({"host": host, "tls": "ok", "expires": exp})
        except Exception as e:
            rows.append({"host": host, "tls": "fail", "error": str(e)[:120]})
    return {"ok": True, "hosts": rows}


class Handler(BaseHTTPRequestHandler):
    def _send(self, code: int, body: dict[str, Any]) -> None:
        raw = json.dumps(body).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, fmt: str, *args: Any) -> None:
        return

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path in ("/api/woodhouse/snapshot", "/snapshot"):
            self._send(200, snapshot())
        elif path in ("/api/woodhouse/git", "/git"):
            self._send(200, git_sentinel())
        elif path in ("/api/woodhouse/network-audit", "/network-audit"):
            self._send(200, network_audit())
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            body = json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError:
            body = {}
        if path in ("/api/woodhouse/ritual", "/ritual"):
            scene = str(body.get("scene", "focus"))
            self._send(200, run_ritual(scene))
        else:
            self._send(404, {"error": "not found"})


def main() -> None:
    httpd = HTTPServer(("0.0.0.0", _LISTEN), Handler)
    print(f"Woodhouse sidecar on :{_LISTEN} ({NODE_ID})")
    httpd.serve_forever()


if __name__ == "__main__":
    main()