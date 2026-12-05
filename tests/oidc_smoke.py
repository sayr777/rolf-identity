"""End-to-end OIDC Authorization Code + PKCE smoke test."""

import base64
import hashlib
import hmac
import json
import os
import secrets
import sys
import time
import urllib.parse
import urllib.request
from urllib.error import HTTPError
from http.cookiejar import CookieJar
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser


ORIGIN = os.getenv("IDENTITY_ORIGIN", "https://192.168.1.24").rstrip("/")
KEYCLOAK = f"{ORIGIN}/auth"
REALM = "auth-sandbox"
CLIENT_ID = "web-client"
REDIRECT_URI = f"{ORIGIN}/"


class LoginFormParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.action = None
        self.fields = {}
        self._in_login_form = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "form" and self.action is None:
            self.action = attributes.get("action")
            self._in_login_form = True
        elif tag == "input" and self._in_login_form and attributes.get("name"):
            self.fields[attributes["name"]] = attributes.get("value", "")

    def handle_endtag(self, tag):
        if tag == "form" and self._in_login_form:
            self._in_login_form = False


def base64url(value):
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def decode_jwt_payload(token):
    payload = token.split(".")[1]
    payload += "=" * (-len(payload) % 4)
    return json.loads(base64.urlsafe_b64decode(payload))


def finish_login(opener, request, username):
    with opener.open(request, timeout=20) as response:
        form = LoginFormParser()
        form.feed(response.read().decode("utf-8"))
        if "otp" not in form.fields:
            return response.geturl()
        timestamp = parsedate_to_datetime(response.headers["Date"]).timestamp()
    secret = os.environ.get("TEST_DEMO_USER_TOTP_SECRET")
    if username != "demo-user" or not secret:
        raise RuntimeError(f"{username}: OTP required; supply the test account's TOTP secret")
    key = base64.b32decode(secret + "=" * (-len(secret) % 8), casefold=True)
    # Use a fresh time slot, including when both smoke suites run back to back.
    delay = 31 - timestamp % 30
    time.sleep(delay)
    counter = int((timestamp + delay) // 30)
    digest = hmac.digest(key, counter.to_bytes(8, "big"), "sha1")
    offset = digest[-1] & 15
    value = int.from_bytes(digest[offset:offset + 4], "big") & 0x7fffffff
    form.fields["otp"] = f"{value % 1000000:06d}"
    with opener.open(form.action, urllib.parse.urlencode(form.fields).encode(), timeout=20) as response:
        return response.geturl()


def expect_http_error(opener, request, status):
    try:
        opener.open(request, timeout=15)
    except HTTPError as error:
        if error.code != status:
            raise RuntimeError(f"Expected HTTP {status}, got {error.code}") from error
        error.read()
        return
    raise RuntimeError(f"Expected HTTP {status}, request succeeded")


def main():
    verifier = secrets.token_urlsafe(64)
    challenge = base64url(hashlib.sha256(verifier.encode("ascii")).digest())
    state = secrets.token_urlsafe(24)
    nonce = secrets.token_urlsafe(24)
    realm_url = f"{KEYCLOAK}/realms/{REALM}"

    query = urllib.parse.urlencode(
        {
            "client_id": CLIENT_ID,
            "redirect_uri": REDIRECT_URI,
            "response_type": "code",
            "response_mode": "query",
            "scope": "openid profile email",
            "state": state,
            "nonce": nonce,
            "code_challenge": challenge,
            "code_challenge_method": "S256",
        }
    )

    opener = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(CookieJar())
    )

    direct_grant_request = urllib.request.Request(
        f"{realm_url}/protocol/openid-connect/token",
        data=urllib.parse.urlencode(
            {
                "grant_type": "password",
                "client_id": CLIENT_ID,
                "username": "demo-user",
                "password": "demo-pass",
            }
        ).encode("ascii"),
        method="POST",
    )
    expect_http_error(opener, direct_grant_request, 400)

    invalid_redirect_query = urllib.parse.urlencode(
        {
            "client_id": CLIENT_ID,
            "redirect_uri": "https://attacker.example/callback",
            "response_type": "code",
            "scope": "openid",
            "code_challenge": challenge,
            "code_challenge_method": "S256",
        }
    )
    expect_http_error(
        opener,
        f"{realm_url}/protocol/openid-connect/auth?{invalid_redirect_query}",
        400,
    )

    implicit_query = urllib.parse.urlencode(
        {
            "client_id": CLIENT_ID,
            "redirect_uri": REDIRECT_URI,
            "response_type": "token",
            "response_mode": "fragment",
            "scope": "openid",
            "state": state,
            "nonce": nonce,
        }
    )
    with opener.open(
        f"{realm_url}/protocol/openid-connect/auth?{implicit_query}", timeout=15
    ) as response:
        implicit_callback = urllib.parse.urlparse(response.geturl())
        response.read()
    implicit_error = urllib.parse.parse_qs(implicit_callback.fragment).get("error")
    if implicit_error not in (["unsupported_response_type"], ["unauthorized_client"]):
        raise RuntimeError(
            f"Implicit flow rejection was unexpected: {implicit_callback.geturl()}"
        )

    with opener.open(
        f"{realm_url}/protocol/openid-connect/auth?{query}", timeout=15
    ) as response:
        parser = LoginFormParser()
        parser.feed(response.read().decode("utf-8"))

    if not parser.action:
        raise RuntimeError("Keycloak login form was not found")

    parser.fields.update(
        {
            "username": "demo-user",
            "password": "demo-pass",
            "credentialId": "",
        }
    )
    login_request = urllib.request.Request(
        parser.action,
        data=urllib.parse.urlencode(parser.fields).encode("utf-8"),
        method="POST",
    )
    callback_url = finish_login(opener, login_request, "demo-user")

    callback = urllib.parse.parse_qs(urllib.parse.urlparse(callback_url).query)
    if callback.get("state") != [state] or "code" not in callback:
        raise RuntimeError("Invalid authorization callback")

    token_request = urllib.request.Request(
        f"{realm_url}/protocol/openid-connect/token",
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
    with opener.open(token_request, timeout=15) as response:
        tokens = json.load(response)

    required = {"access_token", "id_token", "refresh_token"}
    if not required.issubset(tokens):
        raise RuntimeError("Token response is incomplete")

    identity = decode_jwt_payload(tokens["id_token"])
    access = decode_jwt_payload(tokens["access_token"])
    if identity.get("preferred_username") != "demo-user":
        raise RuntimeError("ID token belongs to an unexpected user")
    if identity.get("nonce") != nonce:
        raise RuntimeError("ID token nonce mismatch")
    expected_issuer = f"{KEYCLOAK}/realms/{REALM}"
    if access.get("iss") != expected_issuer:
        raise RuntimeError("Access token issuer mismatch")
    if access.get("azp") != CLIENT_ID:
        raise RuntimeError("Access token authorized party mismatch")
    if access.get("exp", 0) <= int(time.time()):
        raise RuntimeError("Access token is expired")
    if "viewer" not in access.get("realm_access", {}).get("roles", []):
        raise RuntimeError("Access token has no viewer role")
    if "/external/demo" not in access.get("groups", []):
        raise RuntimeError("Access token has no demo group")
    if "/external/demo" not in identity.get("groups", []):
        raise RuntimeError("ID token has no demo group")

    userinfo_request = urllib.request.Request(
        f"{realm_url}/protocol/openid-connect/userinfo",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )
    with opener.open(userinfo_request, timeout=15) as response:
        userinfo = json.load(response)
    if userinfo.get("preferred_username") != "demo-user":
        raise RuntimeError("UserInfo belongs to an unexpected user")
    if "/external/demo" not in userinfo.get("groups", []):
        raise RuntimeError("UserInfo has no demo group")

    backend_request = urllib.request.Request(
        f"{ORIGIN}/api/me",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )
    with opener.open(backend_request, timeout=15) as response:
        backend_profile = json.load(response)
    if backend_profile.get("username") != "demo-user":
        raise RuntimeError("Backend returned an unexpected identity")
    permissions = {
        item["permission"]: item["allowed"]
        for item in backend_profile.get("permissions", [])
    }
    if permissions.get("profile:read") is not True:
        raise RuntimeError("Backend did not grant profile:read")
    if permissions.get("users:write") is not False:
        raise RuntimeError("Backend granted an unexpected permission")

    refresh_request = urllib.request.Request(
        f"{realm_url}/protocol/openid-connect/token",
        data=urllib.parse.urlencode(
            {
                "grant_type": "refresh_token",
                "client_id": CLIENT_ID,
                "refresh_token": tokens["refresh_token"],
            }
        ).encode("ascii"),
        method="POST",
    )
    with opener.open(refresh_request, timeout=15) as response:
        refreshed_tokens = json.load(response)
    if "access_token" not in refreshed_tokens:
        raise RuntimeError("Refresh token flow returned no access token")

    logout_request = urllib.request.Request(
        f"{realm_url}/protocol/openid-connect/logout",
        data=urllib.parse.urlencode(
            {
                "client_id": CLIENT_ID,
                "refresh_token": refreshed_tokens.get(
                    "refresh_token", tokens["refresh_token"]
                ),
            }
        ).encode("ascii"),
        method="POST",
    )
    with opener.open(logout_request, timeout=15) as response:
        if response.status not in (200, 204):
            raise RuntimeError(f"Logout failed with HTTP {response.status}")

    print("OIDC Authorization Code + PKCE smoke test passed")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"OIDC smoke test failed: {error}", file=sys.stderr)
        raise
