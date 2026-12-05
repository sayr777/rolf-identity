import json
import base64
import hashlib
import os
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from itsdangerous import BadSignature, URLSafeTimedSerializer


DB_PATH = os.getenv("ACCESS_APPROVAL_DB", "/data/access-approval.db")
KEYCLOAK_URL = os.getenv("KEYCLOAK_URL", "http://localhost:8080/auth").rstrip("/")
REALM = os.getenv("KEYCLOAK_REALM", "rolf-local")
CLIENT_ID = os.getenv("OIDC_CLIENT_ID", "access-approval")
CLIENT_SECRET = os.getenv("OIDC_CLIENT_SECRET", "")
PUBLIC_URL = os.getenv("PUBLIC_URL", "http://localhost:3001").rstrip("/")
SESSION_SECRET = os.getenv("SESSION_SECRET", "")
SESSION = URLSafeTimedSerializer(SESSION_SECRET, salt="access-approval-session")
LOGIN_STATE = URLSafeTimedSerializer(SESSION_SECRET, salt="access-approval-login")
COOKIE_SECURE = PUBLIC_URL.startswith("https://")

app = FastAPI(title="ROLF — Портал управления доступами")
app.mount("/static", StaticFiles(directory=Path(__file__).parent / "static"), name="static")


def now():
    return datetime.now(timezone.utc).isoformat()


def db():
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with db() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
              login TEXT PRIMARY KEY, personnel_number TEXT UNIQUE NOT NULL,
              full_name TEXT NOT NULL, phone TEXT, email TEXT,
              organization TEXT, dealer_center TEXT, brands TEXT, roles TEXT,
              group_code TEXT, approver_login TEXT, enabled INTEGER DEFAULT 1
            );
            CREATE TABLE IF NOT EXISTS groups (
              code TEXT PRIMARY KEY, name TEXT NOT NULL, dealer_center TEXT NOT NULL,
              brands TEXT NOT NULL, roles TEXT NOT NULL, approver_login TEXT NOT NULL,
              enabled INTEGER DEFAULT 1, updated_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS access_requests (
              id INTEGER PRIMARY KEY AUTOINCREMENT, applicant_login TEXT NOT NULL,
              current_group TEXT, requested_group TEXT NOT NULL, request_type TEXT NOT NULL,
              reason TEXT NOT NULL, valid_from TEXT, valid_to TEXT, status TEXT NOT NULL,
              approver_login TEXT, decision_comment TEXT, created_at TEXT NOT NULL,
              decided_at TEXT
            );
            CREATE TABLE IF NOT EXISTS audit (
              id INTEGER PRIMARY KEY AUTOINCREMENT, actor_login TEXT NOT NULL,
              action TEXT NOT NULL, object_type TEXT NOT NULL, object_id TEXT NOT NULL,
              details TEXT NOT NULL, created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS notifications (
              id INTEGER PRIMARY KEY, recipient TEXT NOT NULL, event_key TEXT NOT NULL,
              message TEXT NOT NULL, created_at TEXT NOT NULL, is_read INTEGER NOT NULL DEFAULT 0,
              delivered INTEGER NOT NULL DEFAULT 0, UNIQUE(recipient,event_key)
            );
            CREATE INDEX IF NOT EXISTS notifications_recipient ON notifications(recipient,id);
            """
        )
        if c.execute("SELECT COUNT(*) FROM groups").fetchone()[0] == 0:
            c.execute(
                "INSERT INTO groups VALUES (?,?,?,?,?,?,?,?)",
                ("og-dc-001-01-01", "Продажи новых автомобилей", "DC-001",
                 json.dumps(["BMW", "TOYOTA"]), json.dumps(["crm.car.read", "crm.car.new.sell"]),
                 "demo-manager", 1, now()),
            )
            c.execute(
                "INSERT INTO groups VALUES (?,?,?,?,?,?,?,?)",
                ("og-dc-002-04-01", "Сервис", "DC-002",
                 json.dumps(["BMW", "KIA"]), json.dumps(["crm.service.read", "crm.service.order.update"]),
                 "demo-manager", 1, now()),
            )
        if c.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
            c.execute(
                "INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
                ("demo-user", "SYN-1001", "Демо пользователь", "+7 900 000-00-01",
                 "demo-user@example.local", "ORG-ROLF", "DC-001",
                 json.dumps(["BMW"]), json.dumps(["crm.car.read"]),
                 "og-dc-001-01-01", "demo-manager", 1),
            )
            c.execute(
                "INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
                ("demo-manager", "SYN-1002", "Мастер согласований", "+7 900 000-00-02",
                 "demo-manager@example.local", "ORG-ROLF", "DC-001",
                 json.dumps(["BMW", "TOYOTA"]), json.dumps(["access.approve"]),
                 "og-dc-001-01-01", "demo-manager", 1),
            )


def current_user(request: Request):
    # Only the internal API gateway may forward a previously verified identity.
    gateway = os.getenv("IDENTITY_GATEWAY_SECRET", "")
    if len(gateway) >= 32 and secrets.compare_digest(
        request.headers.get("authorization", ""), f"Bearer {gateway}"
    ):
        return json.loads(base64.b64decode(request.headers["x-identity"]))
    raw = request.cookies.get("access_approval_session")
    if raw:
        try:
            return SESSION.loads(raw, max_age=3600)
        except BadSignature:
            pass
    raise HTTPException(401, "Authentication required")


def user_row(login):
    with db() as c:
        row = c.execute("SELECT * FROM users WHERE login=? AND enabled=1", (login,)).fetchone()
    if not row:
        raise HTTPException(403, "User is not provisioned")
    return dict(row)


def audit(actor, action, object_type, object_id, details):
    with db() as c:
        c.execute("INSERT INTO audit(actor_login,action,object_type,object_id,details,created_at) VALUES (?,?,?,?,?,?)",
                  (actor, action, object_type, str(object_id), json.dumps(details, ensure_ascii=False), now()))


@app.on_event("startup")
def startup():
    if len(SESSION_SECRET) < 32 or SESSION_SECRET == "local-access-approval-secret":
        raise RuntimeError("SESSION_SECRET must be a random secret of at least 32 characters")
    init_db()


@app.get("/", response_class=HTMLResponse)
def home():
    return (Path(__file__).parent / "static" / "index.html").read_text(encoding="utf-8")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/auth/login")
def login():
    redirect_uri = f"{PUBLIC_URL}/auth/callback"
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    params = {"client_id": CLIENT_ID, "response_type": "code", "scope": "openid profile",
              "redirect_uri": redirect_uri, "state": state,
              "code_challenge": challenge, "code_challenge_method": "S256"}
    response = RedirectResponse(f"{KEYCLOAK_URL}/realms/{REALM}/protocol/openid-connect/auth?{urlencode(params)}")
    response.set_cookie("access_approval_login", LOGIN_STATE.dumps({"state": state, "verifier": verifier}),
                        httponly=True, secure=COOKIE_SECURE, samesite="lax", max_age=300)
    return response


@app.get("/auth/callback")
async def callback(request: Request, code: str, state: str):
    try:
        login_state = LOGIN_STATE.loads(request.cookies.get("access_approval_login", ""), max_age=300)
        if not secrets.compare_digest(login_state["state"], state):
            raise ValueError("Invalid state")
    except (BadSignature, KeyError, TypeError, ValueError):
        raise HTTPException(400, "Invalid or expired login state")
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{KEYCLOAK_URL}/realms/{REALM}/protocol/openid-connect/token",
            data={"grant_type": "authorization_code", "code": code, "client_id": CLIENT_ID,
                  "client_secret": CLIENT_SECRET, "redirect_uri": f"{PUBLIC_URL}/auth/callback",
                  "code_verifier": login_state["verifier"]},
        )
        response.raise_for_status()
        token = response.json()
        info = await client.get(
            f"{KEYCLOAK_URL}/realms/{REALM}/protocol/openid-connect/userinfo",
            headers={"Authorization": f"Bearer {token['access_token']}"},
        )
    info.raise_for_status()
    value = {"login": info.json().get("preferred_username") or info.json().get("sub"),
             "roles": info.json().get("realm_access", {}).get("roles", [])}
    out = RedirectResponse("/")
    out.delete_cookie("access_approval_login")
    out.set_cookie("access_approval_session", SESSION.dumps(value), httponly=True,
                   secure=COOKIE_SECURE, samesite="lax", max_age=3600)
    return out


@app.get("/auth/logout")
def logout():
    response = RedirectResponse("/")
    response.delete_cookie("access_approval_session")
    return response


@app.get("/api/me")
def me(request: Request):
    principal = current_user(request)
    person = user_row(principal["login"])
    person["brands"] = json.loads(person["brands"])
    person["roles"] = json.loads(person["roles"])
    return {"user": person, "roles": principal.get("roles", [])}


@app.get("/api/groups")
def groups(request: Request):
    current_user(request)
    with db() as c:
        rows = [dict(x) for x in c.execute("SELECT * FROM groups WHERE enabled=1 ORDER BY code")]
    for row in rows:
        row["brands"], row["roles"] = json.loads(row["brands"]), json.loads(row["roles"])
    return rows


@app.get("/api/requests")
def requests_list(request: Request):
    principal = current_user(request)
    person = user_row(principal["login"])
    with db() as c:
        if "access.approver" in principal.get("roles", []):
            rows = c.execute("SELECT * FROM access_requests WHERE approver_login=? OR applicant_login=? ORDER BY created_at DESC",
                             (principal["login"], principal["login"])).fetchall()
        else:
            rows = c.execute("SELECT * FROM access_requests WHERE applicant_login=? ORDER BY created_at DESC",
                             (person["login"],)).fetchall()
    return [dict(x) for x in rows]


@app.post("/api/requests")
async def create_request(request: Request):
    principal = current_user(request)
    body = await request.json()
    person = user_row(principal["login"])
    required = ["requested_group", "request_type", "reason"]
    if any(not body.get(x) for x in required):
        raise HTTPException(400, "requested_group, request_type and reason are required")
    with db() as c:
        group = c.execute("SELECT * FROM groups WHERE code=? AND enabled=1", (body["requested_group"],)).fetchone()
        if not group:
            raise HTTPException(404, "Operational group not found")
        cursor = c.execute(
            """INSERT INTO access_requests
            (applicant_login,current_group,requested_group,request_type,reason,valid_from,valid_to,status,approver_login,created_at)
            VALUES (?,?,?,?,?,?,?,?,?,?)""",
            (person["login"], person["group_code"], body["requested_group"], body["request_type"],
             body["reason"], body.get("valid_from"), body.get("valid_to"), "PENDING",
             group["approver_login"], now()),
        )
        request_id = cursor.lastrowid
        c.execute("INSERT INTO audit(actor_login,action,object_type,object_id,details,created_at) VALUES (?,?,?,?,?,?)",
                  (person["login"], "request.created", "access_request", str(request_id), json.dumps(body), now()))
        c.execute("INSERT INTO notifications(recipient,event_key,message,created_at) VALUES (?,?,?,?)",
                  (f"approver/{group['approver_login']}", f"request/{request_id}",
                   f"{person['login']} запросил доступ: заявка №{request_id}", now()))
    return {"id": request_id, "status": "PENDING", "notification": "queued"}


def inbox_recipients(principal):
    if not principal.get("sub"):
        raise HTTPException(403, "Portal session required")
    recipients = [f"user/{principal['sub']}"]
    if "access.approver" in principal.get("roles", []):
        recipients.append(f"approver/{principal['login']}")
    return recipients


@app.get("/api/notifications")
def inbox(request: Request):
    recipients = inbox_recipients(current_user(request))
    placeholders = ",".join("?" for _ in recipients)
    with db() as c:
        c.execute("BEGIN")
        rows = c.execute(f"SELECT id,message,created_at,is_read FROM notifications WHERE recipient IN ({placeholders}) ORDER BY id DESC LIMIT 50", recipients)
        items = [dict(row) for row in rows]
        count = c.execute(f"SELECT count(*) FROM notifications WHERE recipient IN ({placeholders}) AND is_read=0", recipients).fetchone()[0]
    return {"items": items, "unread": count}


@app.post("/api/notifications/read/{through}")
def mark_read(through: int, request: Request):
    recipients = inbox_recipients(current_user(request))
    with db() as c:
        c.executemany("UPDATE notifications SET is_read=1,delivered=0 WHERE recipient=? AND id<=? AND is_read=0",
                      [(recipient, through) for recipient in recipients])
    return {"ok": True}


@app.post("/api/notifications/portal")
def portal_entry(request: Request):
    principal = current_user(request)
    recipient = inbox_recipients(principal)[0]
    if not principal.get("sid"):
        raise HTTPException(403, "Session ID required")
    with db() as c:
        c.execute("INSERT OR IGNORE INTO notifications(recipient,event_key,message,created_at) VALUES (?,?,?,?)",
                  (recipient, f"portal/{principal['sid']}", "Вы вошли в портал управления доступами", now()))
    return {"ok": True}


def decide(request: Request, request_id: int, decision: str, comment: str = ""):
    principal = current_user(request)
    if "access.approver" not in principal.get("roles", []):
        raise HTTPException(403, "Approver role required")
    user_row(principal["login"])
    with db() as c:
        item = c.execute("SELECT * FROM access_requests WHERE id=?", (request_id,)).fetchone()
        if not item or item["approver_login"] != principal["login"]:
            raise HTTPException(404, "Request not found")
        if item["status"] != "PENDING":
            raise HTTPException(409, "Request already decided")
        c.execute("UPDATE access_requests SET status=?, decision_comment=?, decided_at=? WHERE id=?",
                  (decision, comment, now(), request_id))
        if decision == "APPROVED":
            c.execute("UPDATE users SET group_code=? WHERE login=?", (item["requested_group"], item["applicant_login"]))
    audit(principal["login"], f"request.{decision.lower()}", "access_request", request_id, {"comment": comment})
    return {"id": request_id, "status": decision}


@app.post("/api/requests/{request_id}/approve")
async def approve(request: Request, request_id: int):
    body = await request.json()
    return decide(request, request_id, "APPROVED", body.get("comment", ""))


@app.post("/api/requests/{request_id}/revoke")
async def revoke(request: Request, request_id: int):
    body = await request.json()
    return decide(request, request_id, "REVOKED", body.get("comment", ""))


@app.get("/api/approver/tree")
def approver_tree(request: Request):
    principal = current_user(request)
    if "access.approver" not in principal.get("roles", []):
        raise HTTPException(403, "Approver role required")
    with db() as c:
        users = [dict(x) for x in c.execute(
            "SELECT login,personnel_number,full_name,dealer_center,group_code,brands,roles FROM users WHERE approver_login=?",
            (principal["login"],))]
    for item in users:
        item["brands"], item["roles"] = json.loads(item["brands"]), json.loads(item["roles"])
    return {"approver": principal["login"], "objects": users}


@app.post("/api/admin/groups")
async def admin_group(request: Request):
    principal = current_user(request)
    if "access.admin" not in principal.get("roles", []):
        raise HTTPException(403, "Access administrator role required")
    body = await request.json()
    for key in ("code", "name", "dealer_center", "brands", "roles", "approver_login"):
        if not body.get(key):
            raise HTTPException(400, f"{key} is required")
    with db() as c:
        c.execute(
            """INSERT INTO groups(code,name,dealer_center,brands,roles,approver_login,updated_at)
            VALUES(?,?,?,?,?,?,?)
            ON CONFLICT(code) DO UPDATE SET name=excluded.name,dealer_center=excluded.dealer_center,
            brands=excluded.brands,roles=excluded.roles,approver_login=excluded.approver_login,updated_at=excluded.updated_at""",
            (body["code"], body["name"], body["dealer_center"], json.dumps(body["brands"]),
             json.dumps(body["roles"]), body["approver_login"], now()),
        )
    audit(principal["login"], "group.upserted", "operational_group", body["code"], body)
    return {"code": body["code"], "status": "saved"}
