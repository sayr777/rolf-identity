---
title: Authentication Flows and Required Actions in Keycloak
date: 2026-12-01
tags: [keycloak, authentication, flows, required-actions]
---

# Authentication Flows and Required Actions

An **authentication flow** defines the sequence and conditions for verifying a
user. A flow consists of executions: authenticators and nested subflows.

## Main Flows

- Browser — interactive login;
- Registration — self-registration;
- Direct Grant — password grant, normally disabled;
- Reset Credentials — account recovery;
- First Broker Login — first login through an external IdP;
- Client Authentication — confidential client authentication.

## Execution Requirements

| Requirement | Meaning |
|---|---|
| Required | The step must succeed |
| Alternative | One suitable alternative is sufficient |
| Conditional | A subflow runs when its condition matches |
| Disabled | The step does not run |

An incorrect combination can make a flow unusable or weaken MFA.

## Required Actions

A required action runs after primary authentication and must be completed
before login finishes:

- Update Password;
- Configure OTP;
- Verify Email;
- Update Profile;
- WebAuthn Register;
- Terms and Conditions.

An action can be assigned to a specific [[keycloak-users|user]] or enabled as a
default action.

## MFA and WebAuthn

OTP, WebAuthn, and recovery codes are configured in Keycloak. Browser
applications must not validate passwords or TOTP themselves. WebAuthn does not
tell the application whether a face, fingerprint, or PIN was used.

## Recommended Practice

- Copy a built-in flow before modifying it.
- Version the realm export.
- Test login, reset, broker login, and service accounts separately.
- Keep Direct Access Grants disabled for SPAs.

**Documentation:** [Configuring authentication](https://www.keycloak.org/docs/latest/server_admin/#configuring-authentication_server_administration_guide)

