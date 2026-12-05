import json
import os
import re
import time
from datetime import datetime, timezone

import requests
from kafka import KafkaProducer


KEYCLOAK_URL = os.getenv("KEYCLOAK_URL", "http://host.docker.internal:8080/auth").rstrip("/")
ADMIN_USER = os.getenv("KEYCLOAK_ADMIN_USER", "admin")
ADMIN_PASSWORD = os.getenv("KEYCLOAK_ADMIN_PASSWORD", "admin")
REALMS = [item.strip() for item in os.getenv(
    "KEYCLOAK_REALMS",
    "rolf-local,rolf-dev,rolf-int,rolf-qa,rolf-uat,rolf-stage,rolf-prod",
).split(",") if item.strip()]
KAFKA_BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
POLL_SECONDS = int(os.getenv("POLL_SECONDS", "5"))

producer = KafkaProducer(
    bootstrap_servers=KAFKA_BOOTSTRAP,
    value_serializer=lambda value: json.dumps(value, ensure_ascii=False).encode("utf-8"),
    acks="all",
)
seen = set()


def token():
    if "COLLECTOR_SECRET" in os.environ:
        response = requests.post(
            f"{KEYCLOAK_URL}/realms/{REALMS[0]}/protocol/openid-connect/token",
            data={"grant_type": "client_credentials", "client_id": "event-collector",
                  "client_secret": os.environ["COLLECTOR_SECRET"]}, timeout=15,
        )
        response.raise_for_status()
        return response.json()["access_token"]
    response = requests.post(
        f"{KEYCLOAK_URL}/realms/master/protocol/openid-connect/token",
        data={
            "grant_type": "password",
            "client_id": "admin-cli",
            "username": ADMIN_USER,
            "password": ADMIN_PASSWORD,
        },
        timeout=15,
    )
    response.raise_for_status()
    return response.json()["access_token"]


def browser_name(user_agent):
    user_agent = user_agent or ""
    if "Edg/" in user_agent:
        return "Edge"
    if "Firefox/" in user_agent:
        return "Firefox"
    if "Chrome/" in user_agent and "Edg/" not in user_agent:
        return "Chrome"
    if "Safari/" in user_agent and "Chrome/" not in user_agent:
        return "Safari"
    if "OPR/" in user_agent:
        return "Opera"
    return "Unknown"


def auth_method(details):
    details = details or {}
    return (
        details.get("auth_method")
        or details.get("authentication_method")
        or details.get("auth_type")
        or details.get("credential_type")
        or "unknown"
    )


def envelope(realm, event_type, source, event, **extra):
    details = event.get("details") or {}
    user_agent = details.get("user_agent") or details.get("userAgent")
    return {
        "event_id": event.get("id") or f"{source}:{realm}:{event.get('time')}",
        "event_type": event_type,
        "event_version": 1,
        "occurred_at": datetime.fromtimestamp(
            (event.get("time") or int(time.time() * 1000)) / 1000,
            tz=timezone.utc,
        ).isoformat(),
        "source": source,
        "realm": realm,
        "subject": event.get("userId") or (event.get("authDetails") or {}).get("userId"),
        "personnel_number": details.get("personnel_number"),
        "client_id": event.get("clientId") or (event.get("authDetails") or {}).get("clientId"),
        "ip_address": event.get("ipAddress") or (event.get("authDetails") or {}).get("ipAddress"),
        "user_agent": user_agent,
        "browser": browser_name(user_agent),
        "auth_method": auth_method(details),
        **extra,
    }


def publish(topic, payload):
    key = payload["event_id"]
    if key in seen:
        return
    producer.send(topic, value=payload).get(timeout=15)
    seen.add(key)
    if len(seen) > 10000:
        seen.clear()


def collect_realm(realm, headers):
    base = f"{KEYCLOAK_URL}/admin/realms/{realm}"
    events = requests.get(
        f"{base}/events",
        headers=headers,
        params={"first": 0, "max": 100},
        timeout=15,
    )
    events.raise_for_status()
    for event in events.json():
        event_type = event.get("type", "UNKNOWN")
        topic = "iam.session.v1" if event_type in {"LOGOUT", "LOGOUT_ERROR"} else "iam.authentication.v1"
        publish(topic, envelope(realm, event_type, "keycloak", event))

    admin_events = requests.get(
        f"{base}/admin-events",
        headers=headers,
        params={"first": 0, "max": 100, "authDetails":"true"},
        timeout=15,
    )
    admin_events.raise_for_status()
    for event in admin_events.json():
        resource_type = event.get("resourceType", "UNKNOWN")
        operation = event.get("operationType", "UNKNOWN")
        event_type = f"{operation}_{resource_type}"
        topic = "iam.user-attributes.v1" if operation == "UPDATE" and resource_type == "USER" else "iam.user-lifecycle.v1"
        publish(
            topic,
            envelope(
                realm,
                event_type,
                "keycloak-admin",
                event,
                resource_type=resource_type,
                operation=operation,
                resource_path=event.get("resourcePath"),
            ),
        )


def main():
    while True:
        try:
            headers = {"Authorization": f"Bearer {token()}"}
            for realm in REALMS:
                try:
                    collect_realm(realm, headers)
                except requests.HTTPError as error:
                    print(f"realm={realm} collection failed: {error}", flush=True)
            producer.flush()
        except Exception as error:
            print(f"collector retry: {error}", flush=True)
        time.sleep(POLL_SECONDS)


if __name__ == "__main__":
    main()
