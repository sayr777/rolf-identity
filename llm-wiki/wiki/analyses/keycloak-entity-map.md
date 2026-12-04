---
title: Keycloak Entity Map
date: 2026-12-01
tags: [keycloak, architecture, navigation]
---

# Keycloak Entity Map

Keycloak stores configuration and state in a hierarchy. The top-level isolation
boundary is a [[keycloak-realms|realm]]. Almost every other object belongs to a
specific realm.

## Relationship Map

```text
Realm
├── Users ── Credentials, Attributes, Required Actions, Sessions
├── Groups ── Users, Roles, Attributes
├── Roles ── Realm Roles, Client Roles, Composite Roles
├── Clients ── Client Scopes, Protocol Mappers, Roles, Sessions
├── Identity Providers ── Identity Provider Mappers
├── User Federation ── LDAP/Kerberos providers and mappers
├── Authentication Flows ── Executions and Required Actions
├── Authorization Services ── Resources, Scopes, Policies, Permissions
├── Organizations ── Members, Domains, Identity Providers
├── Events ── User Events and Admin Events
└── Themes ── Login, Account, Admin, Email
```

## Main Articles

- [[keycloak-realms]] — configuration and user isolation.
- [[keycloak-users]] — digital identities and their profiles.
- [[keycloak-groups]] — hierarchical user collections.
- [[keycloak-roles]] — realm, client, and composite roles.
- [[keycloak-clients]] — applications and services that trust Keycloak.
- [[keycloak-client-scopes-mappers]] — token composition and claims.
- [[keycloak-identity-providers-federation]] — external IdPs, LDAP, and Kerberos.
- [[keycloak-authentication-flows]] — login stages and required actions.
- [[keycloak-sessions-tokens-credentials]] — login state and secrets.
- [[keycloak-authorization-services]] — resources, policies, and permissions.
- [[keycloak-organizations]] — B2B organizations, members, and domains.
- [[keycloak-events-audit]] — login and administrative auditing.
- [[keycloak-themes]] — page and email presentation.

## Demo Realm

In `auth-sandbox`, the `web-client` initiates Authorization Code Flow with PKCE.
The user signs in to Keycloak and receives roles and groups, while a
[[keycloak-client-scopes-mappers|protocol mapper]] adds groups to the JWT. The
backend validates the token signature and calculates permissions.

## Catalog Boundary

This catalog describes Keycloak's public administrative entities, not internal
database tables, JPA models, or Infinispan objects. Internal storage is an
implementation detail and must not be used as an API.

