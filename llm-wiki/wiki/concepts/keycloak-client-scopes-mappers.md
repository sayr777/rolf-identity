---
title: Client Scopes and Protocol Mappers in Keycloak
date: 2026-12-01
tags: [keycloak, client-scopes, protocol-mappers, tokens]
---

# Client Scopes and Protocol Mappers

A **client scope** is a reusable set of protocol settings and claims. A
**protocol mapper** transforms user, role, group, or session data into an OIDC
token/UserInfo response or SAML assertion.

## Client Scopes

- **Default** scopes are applied automatically.
- **Optional** scopes are requested with the `scope` parameter.
- A **dedicated scope** belongs to one client.

Standard OIDC scopes include `profile`, `email`, `roles`, and `web-origins`.

## Protocol Mappers

A mapper defines:

- the value source;
- the claim name;
- the JSON type;
- inclusion in access tokens, ID tokens, and UserInfo;
- multivalued and other settings.

Common mapper types:

- user attribute;
- group membership;
- user realm/client role;
- audience;
- hardcoded claim;
- session note.

## Risks

- Excessive claims enlarge tokens and disclose data.
- The ID token is for the client; the access token is for the API.
- Changing a claim name or type breaks consumers.
- A mapper does not replace server-side JWT validation.

## In This Demo

The `groups` mapper adds full group paths to the access token, ID token, and
UserInfo. The backend uses them only after validating the token.

## Relationships

Scopes are assigned to [[keycloak-clients|clients]], while mapper values often
come from [[keycloak-users]], [[keycloak-groups]], and [[keycloak-roles]].

**Documentation:** [Client scopes](https://www.keycloak.org/docs/latest/server_admin/#_client_scopes)

