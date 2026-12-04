---
title: Users in Keycloak
date: 2026-12-01
tags: [keycloak, users, identity]
---

# Users in Keycloak

A **user** is a digital identity inside a [[keycloak-realms|realm]]. A user can
be local, imported from an external directory, or linked to an external
identity provider.

## User Data

- a stable internal `id`;
- `username`, first name, last name, email, and email verification status;
- custom attributes;
- membership in [[keycloak-groups|groups]];
- role mappings from [[keycloak-roles|roles]];
- credentials and required actions;
- federated identities;
- active [[keycloak-sessions-tokens-credentials|sessions]].

## Credentials and Profile

Passwords, OTP, and WebAuthn credentials are not ordinary profile attributes.
They are stored and managed separately. An application must not receive the
password; Keycloak processes the form.

User Profile defines the attribute schema, required fields, validation, and
whether users or administrators may read and edit each field.

## Access Assignment

A user receives roles:

1. directly;
2. through a group;
3. through a composite role;
4. through default roles for new users.

Effective roles can differ from direct role mappings.

## Lifecycle

1. creation or first login through an IdP;
2. profile completion and required actions;
3. group and role assignment;
4. login and session creation;
5. lockout, disabling, or deletion.

Deleting a user terminates their sessions and assignments. For temporary
access suspension, disabling the account first is usually safer.

## In This Demo

`demo-user`, `demo-admin`, `demo-manager`, `demo-analyst`, and `demo-operator`
demonstrate different roles and groups. Their password is for localhost only.

**Documentation:** [Managing users](https://www.keycloak.org/docs/latest/server_admin/#assembly-managing-users_server_administration_guide)

