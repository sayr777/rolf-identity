---
title: Realms в Keycloak
date: 2026-12-01
tags: [keycloak, realm, isolation]
---

# Realms в Keycloak

**Realm** — верхняя граница изоляции в Keycloak. Он содержит пользователей,
группы, роли, клиентов, методы входа, сессии, ключи и политики.

## Что изолирует realm

- пользователей, credentials и активные сессии;
- роли realm и роли клиентов;
- OIDC/SAML-клиенты и redirect URI;
- authentication flows, identity providers и user federation;
- темы, локализацию, SMTP и события;
- signing keys и OIDC issuer.

Issuer включает имя realm:

```text
http://localhost:8080/auth/realms/auth-sandbox
```

Токен одного realm нельзя автоматически считать действительным в другом.

## `master` и прикладные realms

`master` управляет самим сервером и административными учетными записями.
Прикладные пользователи должны находиться в отдельных realms. В стенде:

- `master` — вход в Admin Console;
- `auth-sandbox` — демо-пользователи и клиент `web-client`.

## Важные настройки

| Настройка | Назначение |
|---|---|
| Realm enabled | Разрешает вход в realm |
| Login settings | Регистрация, email как логин, reset password |
| Token settings | Срок жизни access/refresh token и сессий |
| Keys | Подпись и шифрование токенов |
| Email | SMTP для reset password и verification |
| Security defenses | Brute force detection, headers |
| Themes | Login, Account, Admin и Email |

## Связи

Realm содержит [[keycloak-users]], [[keycloak-groups]], [[keycloak-roles]] и
[[keycloak-clients]]. Вход задают [[keycloak-authentication-flows]], а действия
фиксируются в [[keycloak-events-audit]].

## Практика

- Не использовать `master` для пользователей приложения.
- Разделять realms только при необходимости строгой изоляции.
- Не считать realm заменой tenant-модели без анализа общих пользователей и SSO.
- Экспортировать конфигурацию и хранить её как код.

**Документация:** [Configuring realms](https://www.keycloak.org/docs/latest/server_admin/#configuring-realms)

