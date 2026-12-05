---
title: Realms in Keycloak
date: 2026-12-01
tags: [keycloak, realm, isolation]
---

# Realms in Keycloak

A **realm** is the top-level isolation boundary in Keycloak. It contains users,
groups, roles, clients, authentication methods, sessions, keys, and policies.

## What a Realm Isolates

- users, credentials, and active sessions;
- realm roles and client roles;
- OIDC/SAML clients and redirect URIs;
- authentication flows, identity providers, and user federation;
- themes, localization, SMTP, and events;
- signing keys and the OIDC issuer.

The issuer includes the realm name:

```text
https://192.168.1.24/auth/realms/auth-sandbox
```

A token from one realm must not automatically be trusted in another.

## `master` and Application Realms

The `master` realm manages the server itself and its administrative accounts.
Application users should live in separate realms. In this demo:

- `master` provides access to the Admin Console;
- `auth-sandbox` contains demo users and the `web-client`.

## Important Settings

| Setting | Purpose |
|---|---|
| Realm enabled | Allows authentication in the realm |
| Login settings | Registration, email login, password reset |
| Token settings | Access/refresh token and session lifetimes |
| Keys | Token signing and encryption |
| Email | SMTP for password reset and verification |
| Security defenses | Brute-force detection and security headers |
| Themes | Login, Account, Admin, and Email presentation |

## Relationships

A realm contains [[keycloak-users]], [[keycloak-groups]], [[keycloak-roles]],
and [[keycloak-clients]]. [[keycloak-authentication-flows]] define login, while
[[keycloak-events-audit]] records activity.

## Recommended Practice

- Do not place application users in `master`.
- Create separate realms only when strong isolation is required.
- Do not treat a realm as a tenant model without analyzing shared users and SSO.
- Export configuration and keep it as code.

**Documentation:** [Configuring realms](https://www.keycloak.org/docs/latest/server_admin/#configuring-realms)

