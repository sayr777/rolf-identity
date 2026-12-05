"""Consume confirmed Keycloak logins and deliver durable inbox updates."""
import hashlib
import json
import os
import sqlite3
import time

import httpx
from kafka import KafkaConsumer


def record_login(db, event, realm):
    if event.get("realm") != realm or event.get("event_type") != "LOGIN" or not event.get("subject"):
        return
    db.execute("INSERT OR IGNORE INTO notifications(recipient,event_key,message,created_at) VALUES (?,?,?,?)",
               (f"user/{event['subject']}", f"login/{event['event_id']}",
                "Вы вошли в систему через Keycloak", event["occurred_at"]))


def main():
    consumer = KafkaConsumer(
        "iam.authentication.v1", bootstrap_servers=os.environ["KAFKA_BOOTSTRAP_SERVERS"],
        group_id="identity-inbox-v1", enable_auto_commit=False, auto_offset_reset="earliest",
        value_deserializer=json.loads,
    )
    db = sqlite3.connect(os.environ["ACCESS_APPROVAL_DB"])
    with httpx.Client(base_url="http://centrifugo:8000", timeout=5,
                      headers={"X-API-Key": os.environ["CENTRIFUGO_API_KEY"]}) as client:
        while True:
            batch = consumer.poll(timeout_ms=500, max_records=100)
            if batch:
                with db:
                    for records in batch.values():
                        for record in records:
                            record_login(db, record.value, os.environ["KEYCLOAK_REALM"])
                consumer.commit()
            # Only a wake-up signal is published. The authenticated inbox is authoritative.
            rows = db.execute("SELECT id,recipient,is_read FROM notifications WHERE delivered=0 ORDER BY id LIMIT 100").fetchall()
            for item, recipient, is_read in rows:
                channel = "inbox." + hashlib.sha256(recipient.encode()).hexdigest()
                try:
                    reply = client.post("/api/publish", json={"channel": channel, "data": {"id": item}})
                    reply.raise_for_status()
                    if "error" in reply.json():
                        raise ValueError("publication rejected")
                except (httpx.HTTPError, ValueError):
                    print("Centrifugo publication pending; retrying", flush=True)
                    time.sleep(2)
                    break
                with db:
                    db.execute("UPDATE notifications SET delivered=1 WHERE id=? AND is_read=?", (item, is_read))


if __name__ == "__main__":
    main()
