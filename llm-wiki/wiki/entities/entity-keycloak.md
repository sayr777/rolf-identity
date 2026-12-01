---
title: Keycloak
date: 2026-11-30
tags: [entity, iam, authentication]
---

# Keycloak

**Tags:** #iam #identity #authentication #open-source  
**Related:** [[overview]]

## Overview

Keycloak is an open source Identity and Access Management solution for modern applications and services.

## Key Features

- **Authentication** — SSO, social login, multi-factor
- **Authorization** — fine-grained access control
- **User Federation** — integrate with existing directories
- **Identity Brokering** — social login, SAML, OIDC
- **Admin Console** — web-based administration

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
