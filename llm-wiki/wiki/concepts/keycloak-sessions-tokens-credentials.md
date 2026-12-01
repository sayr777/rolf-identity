---
title: Сессии, токены и credentials в Keycloak
date: 2026-12-01
tags: [keycloak, sessions, tokens, credentials]
---

# Сессии, токены и credentials

Эти сущности связаны, но решают разные задачи: credential доказывает личность,
session хранит состояние входа, token передает проверяемые утверждения.

## Credentials

- password hash;
- OTP secret;
- WebAuthn credential/public key;
- recovery codes;
- Kerberos или внешний provider.

Пароль не должен попадать в SPA или backend приложения. Keycloak хранит не
открытый пароль, а credential-данные согласно настроенной политике.

## Сессии

- **User session** — SSO-сессия пользователя в realm.
- **Client session** — участие клиента в user session.
- **Offline session** — долгоживущая сессия для offline token.
- **Authentication session** — временное состояние незавершенного flow.

Logout может завершить одну client session или всю SSO-сессию.

## OIDC tokens

| Token | Получатель | Назначение |
|---|---|---|
| ID token | Client | Результат аутентификации |
| Access token | Resource server | Авторизация API |
| Refresh token | Client | Получение новых токенов |
| Offline token | Доверенный client | Долгий доступ без активного входа |

JWT access token содержит `iss`, `sub`, `exp`, `azp`/audience и claims. API
проверяет подпись по JWKS, issuer, срок и предназначение токена.

## Время жизни

Realm и client задают SSO idle/max, access token lifespan, client session
idle/max и offline session параметры. Короткий access token ограничивает ущерб,
а refresh token требует безопасного хранения и rotation/revocation стратегии.

## Связи

Claims формируют [[keycloak-client-scopes-mappers]], а роли поступают из
[[keycloak-roles]]. События входа и logout видны в [[keycloak-events-audit]].

**Документация:** [Managing user sessions](https://www.keycloak.org/docs/latest/server_admin/#_user-session-management)

