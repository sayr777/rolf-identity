---
title: Client scopes и protocol mappers в Keycloak
date: 2026-12-01
tags: [keycloak, client-scopes, protocol-mappers, tokens]
---

# Client scopes и protocol mappers

**Client scope** — переиспользуемый набор настроек протокола и claims.
**Protocol mapper** преобразует данные пользователя, ролей, групп или сессии в
OIDC token/UserInfo либо SAML assertion.

## Client scopes

- **Default** — применяются автоматически.
- **Optional** — запрашиваются через параметр `scope`.
- **Dedicated scope** — настройки, принадлежащие одному клиенту.

Стандартные OIDC scopes включают `profile`, `email`, `roles` и `web-origins`.

## Protocol mappers

Mapper определяет:

- источник значения;
- имя claim;
- JSON-тип;
- добавление в access token, ID token и UserInfo;
- multivalued и другие параметры.

Типичные mapper-ы:

- user attribute;
- group membership;
- user realm/client role;
- audience;
- hardcoded claim;
- session note.

## Риски

- Избыточные claims увеличивают токен и раскрывают данные.
- ID token предназначен клиенту, access token — API.
- Изменение имени или типа claim ломает потребителей.
- Mapper не заменяет серверную проверку JWT.

## В стенде

Mapper `groups` добавляет полные пути групп в access token, ID token и UserInfo.
Backend получает их после проверки токена и вычисляет permissions.

## Связи

Scopes назначаются [[keycloak-clients|клиентам]], а значения mapper-ов часто
берутся из [[keycloak-users]], [[keycloak-groups]] и [[keycloak-roles]].

**Документация:** [Client scopes](https://www.keycloak.org/docs/latest/server_admin/#_client_scopes)

