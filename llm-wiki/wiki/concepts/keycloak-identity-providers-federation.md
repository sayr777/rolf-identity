---
title: Identity Providers and User Federation in Keycloak
date: 2026-12-01
tags: [keycloak, identity-brokering, federation, ldap]
---

# Identity Providers and User Federation

Keycloak connects external identity sources through two different mechanisms.

## Identity Provider

**Identity brokering** redirects the browser to an external OIDC/SAML IdP, such
as a corporate IdP, social network, or another Keycloak instance.

Related entities include:

- identity provider configuration;
- first broker login flow;
- identity provider mappers;
- the user's federated identity;
- linking and unlinking an external account.

A mapper transfers external claims into username, email, attributes, groups,
or roles.

## User Federation

**User federation** connects a user directory, usually LDAP or Kerberos.
Keycloak looks users up through a provider and can import or cache them and
synchronize attributes.

Related entities include:

- storage provider/component;
- LDAP mappers;
- synchronization configuration;
- read-only, writable, or unsynced edit modes;
- cache policy.

## Difference

| Identity provider | User federation |
|---|---|
| An external IdP performs login | Keycloak checks a directory/credential provider |
| Browser redirect | Storage lookup |
| OIDC or SAML | LDAP, Kerberos, or a custom SPI |
| Federated identity link | Federated user/storage link |

## Recommended Practice

- Use a stable external identifier, not only email.
- Document mapper and conflict rules.
- Minimize synchronization of sensitive attributes.
- Test external user disable and deletion behavior.

**Documentation:** [Identity brokering](https://www.keycloak.org/docs/latest/server_admin/#_identity_broker) and [User storage federation](https://www.keycloak.org/docs/latest/server_admin/#_user-storage-federation)

