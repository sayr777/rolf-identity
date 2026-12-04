---
title: Keycloak
date: 2026-12-01
tags: [entity, iam, authentication]
---

# Keycloak

**Tags:** #iam #identity #authentication #open-source  
**Related:** [[keycloak-entity-map]], [[keycloak-realms]]

## Overview

Keycloak is an open source Identity and Access Management solution for modern applications and services.

## Key Features

- **Authentication** — SSO, social login, multi-factor
- **Authorization** — fine-grained access control
- **User Federation** — integrate with existing directories
- **Identity Brokering** — social login, SAML, OIDC
- **Admin Console** — web-based administration

## Entity Model

The main administrative entities are mapped in [[keycloak-entity-map]]:

- [[keycloak-realms]], [[keycloak-users]], [[keycloak-groups]];
- [[keycloak-roles]], [[keycloak-clients]];
- [[keycloak-client-scopes-mappers]];
- [[keycloak-identity-providers-federation]];
- [[keycloak-authentication-flows]];
- [[keycloak-sessions-tokens-credentials]];
- [[keycloak-authorization-services]];
- [[keycloak-organizations]], [[keycloak-events-audit]], [[keycloak-themes]].

## Access Control Support

| Model | Support Level | How |
|-------|--------------|-----|
| RBAC | Native | Roles, role mapping, composite roles |
| ABAC | Partial | User attributes, client scopes, policies |
| ReBAC | Partial | Groups, organizations, custom attributes |
| DAC | Limited | Client scopes, custom claims |
| MAC | Limited | Realm policies, event listeners |

## Integration with LLM Wiki

Keycloak can be managed and documented using LLM Wiki:
- Track role assignments and changes
- Document ABAC policies and attributes
- Map ReBAC relationships in user profiles
- Audit DAC permission grants
- Log MAC security label changes
