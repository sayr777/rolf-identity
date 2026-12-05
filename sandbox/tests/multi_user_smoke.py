"""Concurrent multi-user Authorization Code + PKCE simulation."""

import base64
import concurrent.futures
import hashlib
import json
import secrets
import urllib.parse
import urllib.request
from http.cookiejar import CookieJar, DefaultCookiePolicy
from html.parser import HTMLParser


KEYCLOAK = "http://localhost:8080/auth"
REALM_URL = f"{KEYCLOAK}/realms/rolf-local"
CLIENT_ID = "web-client"
REDIRECT_URI = "http://localhost:3000/"
USERS = {
    "demo-admin": ("sandbox-admin", "/teams/platform"),
    "demo-manager": ("manager", "/teams/platform"),
    "demo-analyst": ("analyst", "/teams/data"),
    "demo-operator": ("operator", "/teams/operations"),
    "demo-user": ("viewer", "/external/demo"),
}


class LoginFormParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.action = None
        self.fields = {}
        self.in_form = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "form" and self.action is None:
            self.action = attributes.get("action")
            self.in_form = True
        elif tag == "input" and self.in_form and attributes.get("name"):
            self.fields[attributes["name"]] = attributes.get("value", "")

    def handle_endtag(self, tag):
        if tag == "form":
            self.in_form = False


def base64url(value):
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def decode_payload(token):
    payload = token.split(".")[1]
    payload += "=" * (-len(payload) % 4)
    return json.loads(base64.urlsafe_b64decode(payload))


def simulate_user(username, expected_role, expected_group):
    verifier = secrets.token_urlsafe(64)
    challenge = base64url(hashlib.sha256(verifier.encode("ascii")).digest())
    state = secrets.token_urlsafe(24)
    nonce = secrets.token_urlsafe(24)
    query = urllib.parse.urlencode(
        {
            "client_id": CLIENT_ID,
            "redirect_uri": REDIRECT_URI,
            "response_type": "code",
            "response_mode": "query",
            "scope": "openid profile email",
            "state": state,
            "nonce": nonce,
            "login_hint": username,
            "code_challenge": challenge,
            "code_challenge_method": "S256",
        }
    )

    policy = DefaultCookiePolicy(secure_protocols=("https", "http"))
    opener = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(CookieJar(policy=policy))
    )

    with opener.open(
        f"{REALM_URL}/protocol/openid-connect/auth?{query}", timeout=20
    ) as response:
        parser = LoginFormParser()
        parser.feed(response.read().decode("utf-8"))
    if not parser.action:
        raise RuntimeError(f"{username}: login form not found")

    parser.fields.update(
        {"username": username, "password": "demo-pass", "credentialId": ""}
    )
    request = urllib.request.Request(
        parser.action,
        data=urllib.parse.urlencode(parser.fields).encode("utf-8"),
        method="POST",
    )
    with opener.open(request, timeout=20) as response:
        callback_url = response.geturl()
        response.read()

    callback = urllib.parse.parse_qs(urllib.parse.urlparse(callback_url).query)
    if callback.get("state") != [state] or "code" not in callback:
        raise RuntimeError(f"{username}: invalid callback")

    request = urllib.request.Request(
        f"{REALM_URL}/protocol/openid-connect/token",
        data=urllib.parse.urlencode(
            {
                "grant_type": "authorization_code",
                "client_id": CLIENT_ID,
                "redirect_uri": REDIRECT_URI,
                "code": callback["code"][0],
                "code_verifier": verifier,
            }
        ).encode("ascii"),
        method="POST",
    )
    with opener.open(request, timeout=20) as response:
        tokens = json.load(response)

    identity = decode_payload(tokens["id_token"])
    access = decode_payload(tokens["access_token"])
    roles = set(access.get("realm_access", {}).get("roles", []))
    if identity.get("preferred_username") != username:
        raise RuntimeError(f"{username}: unexpected token identity")
    if identity.get("nonce") != nonce:
        raise RuntimeError(f"{username}: nonce mismatch")
    if expected_role not in roles:
        raise RuntimeError(f"{username}: role {expected_role} is missing")
    groups = set(access.get("groups", []))
    if expected_group not in groups:
        raise RuntimeError(f"{username}: group {expected_group} is missing")

    request = urllib.request.Request(
        f"{REALM_URL}/protocol/openid-connect/userinfo",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )
    with opener.open(request, timeout=20) as response:
        userinfo = json.load(response)
    if userinfo.get("preferred_username") != username:
        raise RuntimeError(f"{username}: invalid UserInfo")

    request = urllib.request.Request(
        f"{REALM_URL}/protocol/openid-connect/logout",
        data=urllib.parse.urlencode(
            {
                "client_id": CLIENT_ID,
                "refresh_token": tokens["refresh_token"],
            }
        ).encode("ascii"),
        method="POST",
    )
    with opener.open(request, timeout=20) as response:
        if response.status not in (200, 204):
            raise RuntimeError(f"{username}: logout failed")

    return {
        "username": username,
        "role": expected_role,
        "group": expected_group,
        "subject": identity["sub"],
    }


def main():
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(USERS)) as executor:
        futures = [
            executor.submit(simulate_user, username, role, group)
            for username, (role, group) in USERS.items()
        ]
        results = [future.result() for future in futures]

    if len({result["subject"] for result in results}) != len(USERS):
        raise RuntimeError("Users did not receive unique subjects")

    for result in sorted(results, key=lambda item: item["username"]):
        print(
            f"{result['username']}: role={result['role']} "
            f"group={result['group']} OK"
        )
    print(f"Concurrent multi-user simulation passed ({len(results)} users)")


if __name__ == "__main__":
    main()
