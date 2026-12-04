---
title: Groups in Keycloak
date: 2026-12-01
tags: [keycloak, groups, hierarchy]
---

# Groups in Keycloak

A **group** is a hierarchical collection of [[keycloak-users|users]]. Groups
make it possible to assign shared roles and attributes without configuring each
user separately.

## Capabilities

- nested groups and full paths such as `/teams/data`;
- membership in one or more groups;
- role mappings at group level;
- group attributes;
- default groups for new users.

## A Group Is Not a Role

| Group | Role |
|---|---|
| Describes membership | Describes authority |
| Can be hierarchical | Can be composite |
| Carries shared attributes | Appears in effective roles |
| Assigns roles to members | Is evaluated by applications |

A practical pattern is to use groups for organizational structure and
[[keycloak-roles|roles]] for permitted actions.

## Inheritance

A user inherits group role mappings. Group nesting should not automatically be
treated as a business hierarchy without checking effective roles. Attribute and
inheritance behavior should be tested for the deployed Keycloak version.

## Token Claims

Groups are added to JWTs through a
[[keycloak-client-scopes-mappers|protocol mapper]]. A mapper can emit either
the full path or only the name. Full paths avoid ambiguity between equal names.

## In This Demo

- `/teams/platform`;
- `/teams/data`;
- `/teams/operations`;
- `/external/demo`.

The backend combines groups and roles: `/teams/data` grants `reports:read`,
while `/teams/operations` grants `operations:execute`.

**Documentation:** [Groups](https://www.keycloak.org/docs/latest/server_admin/#proc-managing-groups_server_administration_guide)

