---
title: Roles in Keycloak
date: 2026-12-01
tags: [keycloak, roles, rbac]
---

# Roles in Keycloak

A **role** is a named authority in the [[concept-rbac|RBAC]] model. Keycloak
supports realm roles, client roles, and composite roles.

## Role Types

### Realm Role

Belongs to the entire [[keycloak-realms|realm]] and is suitable for authority
shared by several applications, such as `sandbox-admin` or `manager`.

### Client Role

Belongs to a specific [[keycloak-clients|client]]. It is suitable for
application-specific access such as `orders-view` or `orders-edit`.

### Composite Role

Includes other roles. Assigning a composite grants all nested effective roles.
Cycles and deeply nested compositions make auditing difficult.

## Assignment

Roles are assigned directly to users or through [[keycloak-groups|groups]].
Realm roles usually appear in `realm_access.roles`; client roles appear in
`resource_access.<client>.roles`.

## Roles and Permissions

A role is an authorization input, not a complete server-side permission. The
backend must map validated token claims to permission for a specific operation.
The UI may hide controls, but the API must always enforce protection.

## In This Demo

| Realm role | Purpose |
|---|---|
| `sandbox-admin` | All demonstration permissions |
| `manager` | Read users and reports |
| `analyst` | Read reports |
| `operator` | Execute operations |
| `viewer` | Read the user's own profile |

## Recommended Practice

- Use stable technical role names.
- Do not encode personal data in role names.
- Keep roles separate from organizational structure.
- Check effective roles, not only direct assignments.

**Documentation:** [Assigning permissions using roles and groups](https://www.keycloak.org/docs/latest/server_admin/#assigning-permissions-using-roles-and-groups)

