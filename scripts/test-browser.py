"""Run all portal browser checks with disposable OTP credentials on the test stack."""
import base64
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
from urllib.parse import urlencode
from urllib.request import Request, urlopen


root = Path(__file__).resolve().parents[1]
env = dict(line.split("=", 1) for line in (root / ".env").read_text().splitlines()
           if line and not line.startswith("#") and "=" in line)
env.update(os.environ)
origin = env.get("IDENTITY_ORIGIN", "https://192.168.1.24")
admin_login = urlencode({
    "client_id": "admin-cli", "grant_type": "password",
    "username": env["KC_BOOTSTRAP_ADMIN_USERNAME"], "password": env["KC_BOOTSTRAP_ADMIN_PASSWORD"],
}).encode()
with urlopen(f"{origin}/auth/realms/master/protocol/openid-connect/token", admin_login, timeout=15) as result:
    token = json.load(result)["access_token"]
headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
username = "otp-test-" + secrets.token_hex(8)
password = secrets.token_urlsafe(24)
key = secrets.token_hex(16)
user = {"username": username, "firstName": "Demo", "lastName": "User",
        "email": f"{username}@example.test", "emailVerified": True, "enabled": True,
        "credentials": [{"type": "password", "value": password},
                        {"type": "otp", "userLabel": "Test phone", "secretData": json.dumps({"value": key}),
                         "credentialData": json.dumps({"subType": "totp", "digits": 6, "algorithm": "HmacSHA1", "period": 30})}]}
with urlopen(Request(f"{origin}/auth/admin/realms/auth-sandbox/users", json.dumps(user).encode(), headers=headers), timeout=15) as result:
    location = result.headers["Location"]
try:
    env.update(TEST_KEYCLOAK_ADMIN_TOKEN=token, TEST_OTP_USERNAME=username, TEST_OTP_PASSWORD=password,
               TEST_DEMO_USER_TOTP_SECRET=base64.b32encode(key.encode()).decode(),
               NODE_EXTRA_CA_CERTS=str(root / "tls/localhost.crt"),
               KEYCLOAK_TEST_ACCOUNT_URL=f"{origin}/auth/realms/auth-sandbox/account")
    pnpm = shutil.which("pnpm.cmd" if os.name == "nt" else "pnpm")
    subprocess.run([pnpm, "test:e2e"], cwd=root / "access-portal", env=env, check=True)
finally:
    # A browser run may outlast the first admin token.
    with urlopen(f"{origin}/auth/realms/master/protocol/openid-connect/token", admin_login, timeout=15) as result:
        headers["Authorization"] = "Bearer " + json.load(result)["access_token"]
    urlopen(Request(location, method="DELETE", headers=headers), timeout=15).close()
