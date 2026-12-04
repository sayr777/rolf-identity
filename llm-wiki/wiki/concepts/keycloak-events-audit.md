---
title: Events and Auditing in Keycloak
date: 2026-12-01
tags: [keycloak, events, audit, observability]
---

# Events and Auditing in Keycloak

Keycloak distinguishes user events from administrative events.

## User Events

Examples:

- login, login error, and logout;
- registration;
- code-to-token and refresh token;
- password reset;
- profile update;
- identity provider login/link;
- credential and consent operations.

An event can include realm, client, user, IP, session, and details. Passwords
and secrets must not be written to the log.

## Admin Events

These record operations through the Admin Console or Admin REST API:

- the actor;
- resource type and path;
- create, update, delete, or action;
- the object representation when representation logging is enabled.

Representations can contain sensitive configuration, so access and retention
must be restricted.

## Event Listeners

The Event Listener SPI sends events to logs, a SIEM, a queue, or a custom
handler. The built-in `jboss-logging` listener writes events to the server log.

## What Auditing Does Not Replace

- application business auditing;
- reverse proxy infrastructure logs;
- metrics and traces;
- integrity control and retention policy.

## Recommended Practice

- Enable login errors and admin events.
- Synchronize system time.
- Define retention and access rules.
- Never log access or refresh tokens.
- Correlate by session/user/client ID while minimizing personal data.

**Documentation:** [Configuring auditing to track events](https://www.keycloak.org/docs/latest/server_admin/#configuring-auditing-to-track-events)

