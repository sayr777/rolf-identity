---
title: Themes in Keycloak
date: 2026-12-01
tags: [keycloak, themes, ui, localization]
---

# Themes in Keycloak

A **theme** controls the appearance of pages served by Keycloak. It allows login
branding without sending passwords to the frontend application.

## Theme Types

- Login — login, OTP, WebAuthn, password reset, and required actions;
- Account — the user's account console;
- Admin — the Admin Console;
- Email — email messages;
- Welcome — the server welcome page.

## Structure

```text
themes/rolf/
└── login/
    ├── theme.properties
    ├── login.ftl
    └── resources/
        └── css/login.css
```

`theme.properties` defines the parent, imports, styles, and locales. FreeMarker
templates receive flow URLs, realm settings, messages, and form fields from
Keycloak.

## Security

- The form submits to `${url.loginAction}`.
- Credentials must never be sent to an external frontend or API.
- Preserve the CSRF and flow parameters created by Keycloak.
- Render errors without disabling escaping.
- External scripts and resources require careful CSP configuration.

## In This Demo

The `auth-sandbox` realm uses the `rolf` login theme. It reproduces the ROLF
screen, but the username and password fields are hosted by Keycloak under
`/auth`. Locally this is `http://localhost:8080/auth`; in the LAN HTTPS setup it
is proxied through `https://192.168.1.24/auth`. Docker Compose mounts the theme
read-only.

## Development

Production themes are normally packaged in a provider JAR or a Keycloak image.
Theme caching can be disabled during development but should be enabled in
production.

**Documentation:** [Developing themes](https://www.keycloak.org/ui-customization/themes)

