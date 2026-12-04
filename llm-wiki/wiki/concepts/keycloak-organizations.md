---
title: Organizations in Keycloak
date: 2026-12-01
tags: [keycloak, organizations, b2b, multitenancy]
---

# Organizations in Keycloak

An **organization** models a B2B customer inside a realm: a company, its
members, domains, and associated identity providers.

## Main Objects

- organization with name, alias, enabled status, and attributes;
- members who are [[keycloak-users|realm users]];
- verified domains;
- identity providers linked to the organization;
- invitations and onboarding in supported scenarios.

## Purpose

Organizations help:

- select a corporate IdP by email domain;
- show users their available organizations;
- connect one identity to a B2B context;
- manage member onboarding.

## Not Complete Tenant Isolation

Organization members remain users in one [[keycloak-realms|realm]]. An
organization does not create separate signing keys, issuer, administrative
boundary, or storage. Strong isolation may require separate realms or
installations.

## Comparison

| Entity | Primary meaning |
|---|---|
| Group | Hierarchy and bulk role assignment |
| Organization | B2B membership, domains, and IdP |
| Realm | Identity and security configuration boundary |

## In This Demo

Organizations are not enabled. Teams are represented by
[[keycloak-groups|groups]], which is sufficient for the demonstration
RBAC/ABAC policy.

**Documentation:** [Managing organizations](https://www.keycloak.org/docs/latest/server_admin/#_managing_organizations)

