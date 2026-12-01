---
title: Identity providers и user federation в Keycloak
date: 2026-12-01
tags: [keycloak, identity-brokering, federation, ldap]
---

# Identity providers и user federation

Keycloak подключает внешние источники личности двумя разными механизмами.

## Identity provider

**Identity brokering** перенаправляет браузер во внешний OIDC/SAML IdP:
корпоративный IdP, социальную сеть или другой Keycloak.

Связанные сущности:

- identity provider configuration;
- first broker login flow;
- identity provider mappers;
- federated identity пользователя;
- link/unlink внешней учетной записи.

Mapper переносит внешние claims в username, email, attributes, группы или роли.

## User federation

**User federation** подключает каталог пользователей, обычно LDAP или Kerberos.
Keycloak ищет пользователей через provider, при необходимости импортирует или
кэширует их и синхронизирует атрибуты.

Связанные сущности:

- storage provider/component;
- LDAP mappers;
- sync configuration;
- edit mode: read-only, writable или unsynced;
- cache policy.

## Различие

| Identity provider | User federation |
|---|---|
| Внешний IdP выполняет вход | Keycloak проверяет каталог/credential provider |
| Browser redirect | Storage lookup |
| OIDC или SAML | LDAP, Kerberos, custom SPI |
| Federated identity link | Federated user/storage link |

## Практика

- Использовать стабильный внешний идентификатор, не только email.
- Документировать правила mapper-ов и конфликтов.
- Минимизировать синхронизацию чувствительных атрибутов.
- Тестировать disable/delete пользователя во внешней системе.

**Документация:** [Identity brokering](https://www.keycloak.org/docs/latest/server_admin/#_identity_broker) и [User storage federation](https://www.keycloak.org/docs/latest/server_admin/#_user-storage-federation)

