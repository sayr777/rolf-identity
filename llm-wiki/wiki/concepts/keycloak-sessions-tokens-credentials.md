---
title: Sessions, Tokens, and Credentials in Keycloak
date: 2026-12-01
tags: [keycloak, sessions, tokens, credentials]
---

# Sessions, Tokens, and Credentials

These entities are related but serve different purposes: a credential proves
identity, a session stores login state, and a token carries verifiable claims.

## Credentials

- password hash;
- OTP secret;
- WebAuthn credential/public key;
- recovery codes;
- Kerberos or an external provider.

A password must not reach the SPA or application backend. Keycloak stores
credential data according to policy rather than storing the plaintext password.

## Sessions

- **User session** — the user's SSO session in a realm.
- **Client session** — a client's participation in a user session.
- **Offline session** — a long-lived session for an offline token.
- **Authentication session** — temporary state for an unfinished flow.

Logout can end one client session or the complete SSO session.

## OIDC Tokens

| Token | Recipient | Purpose |
|---|---|---|
| ID token | Client | Authentication result |
| Access token | Resource server | API authorization |
| Refresh token | Client | Obtain new tokens |
| Offline token | Trusted client | Long-lived access without active login |

A JWT access token contains `iss`, `sub`, `exp`, `azp`/audience, and claims.
The API validates its JWKS signature, issuer, expiry, and intended use.

## Lifetimes

Realm and client settings define SSO idle/max, access token lifespan, client
session idle/max, and offline session limits. Short access tokens limit damage;
refresh tokens require secure storage and a rotation/revocation strategy.

## Relationships

[[keycloak-client-scopes-mappers]] produce claims, while
[[keycloak-roles]] provide roles. Login and logout events appear in
[[keycloak-events-audit]].

**Documentation:** [Managing user sessions](https://www.keycloak.org/docs/latest/server_admin/#_user-session-management)

