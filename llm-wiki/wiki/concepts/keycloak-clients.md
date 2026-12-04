---
title: Clients in Keycloak
date: 2026-12-01
tags: [keycloak, clients, oidc, saml]
---

# Clients in Keycloak

A **client** is an application or service that trusts Keycloak as an identity
provider. Clients use OpenID Connect or SAML.

## Types by Secret Storage Capability

| Type | Example | Configuration |
|---|---|---|
| Public | SPA, mobile app | No client secret; PKCE is required |
| Confidential | Backend/server app | Client authentication and secret/private key |
| Bearer-only pattern | Resource server | Validates access tokens and does not start browser login |

Modern Keycloak expresses these differences through client authentication,
capability settings, and enabled flows.

## Key Fields

- `clientId`;
- protocol;
- root and base URLs;
- valid redirect URIs;
- web origins;
- Authorization Code, Device, Client Credentials, and other flows;
- client scopes and protocol mappers;
- client roles;
- session and token overrides.

## Redirect URIs

Keycloak returns an authorization code only to an allowed URI. Broad wildcard
addresses increase interception risk. Production should use HTTPS and an exact
list of addresses.

## Public SPA

For a SPA:

- use Authorization Code Flow;
- require PKCE `S256`;
- do not use a client secret;
- disable implicit flow;
- disable Direct Access Grants;
- send the access token to the backend API as a Bearer token.

## In This Demo

`web-client` is a public OIDC client with PKCE. Its redirect URI is
`http://localhost:3000/*`. A [[keycloak-client-scopes-mappers|mapper]] adds the
groups claim, while the backend validates `iss`, signature, expiry, and `azp`.

**Documentation:** [Managing OpenID Connect clients](https://www.keycloak.org/docs/latest/server_admin/#assembly-managing-clients_server_administration_guide)

