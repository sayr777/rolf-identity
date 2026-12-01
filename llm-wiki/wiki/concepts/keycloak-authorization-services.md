---
title: Authorization Services in Keycloak
date: 2026-12-01
tags: [keycloak, authorization-services, policies, permissions]
---

# Authorization Services in Keycloak

Authorization Services provide optional fine-grained authorization for
confidential OIDC clients. They are not the same as ordinary
[[keycloak-roles|roles]].

## Entities

### Resource

A protected object such as a document, API, account, or URI set. It can have an
owner, attributes, type, and associated scopes.

### Authorization Scope

An action on a resource, such as `view`, `edit`, or `delete`. This is not an
OIDC client scope.

### Policy

A decision condition. Available types include role, group, user, client, time,
and aggregated policies.

### Permission

Connects resources/scopes to policies:

- resource-based permission;
- scope-based permission.

### Decision Strategy

Controls aggregation of policy results, such as unanimous, affirmative, or
consensus where supported.

## Decision Flow

```text
Request → resource/scope → permission → policies → decision
```

A client can use entitlement or UMA mechanisms, but the API must still enforce
the decision.

## When to Use It

It fits centralized dynamic policies. For a simple API, validated JWT claims
and a server-side policy function are often sufficient. The complexity of
Authorization Services should be justified by the access model.

## In This Demo

The demo does not enable Authorization Services. The backend applies a small,
deterministic roles/groups-to-permissions matrix covered by tests.

**Documentation:** [Authorization Services Guide](https://www.keycloak.org/docs/latest/authorization_services/)

