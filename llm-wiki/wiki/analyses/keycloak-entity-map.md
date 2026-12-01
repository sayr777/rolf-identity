---
title: Карта сущностей Keycloak
date: 2026-12-01
tags: [keycloak, architecture, navigation]
---

# Карта сущностей Keycloak

Keycloak хранит конфигурацию и состояние в иерархии. Верхняя граница изоляции —
[[keycloak-realms|realm]]. Почти все остальные объекты принадлежат конкретному realm.

## Карта связей

```text
Realm
├── Users ── Credentials, Attributes, Required Actions, Sessions
├── Groups ── Users, Roles, Attributes
├── Roles ── Realm Roles, Client Roles, Composite Roles
├── Clients ── Client Scopes, Protocol Mappers, Roles, Sessions
├── Identity Providers ── Identity Provider Mappers
├── User Federation ── LDAP/Kerberos providers and mappers
├── Authentication Flows ── Executions and Required Actions
├── Authorization Services ── Resources, Scopes, Policies, Permissions
├── Organizations ── Members, Domains, Identity Providers
├── Events ── User Events and Admin Events
└── Themes ── Login, Account, Admin, Email
```

## Основные статьи

- [[keycloak-realms]] — изоляция конфигурации и пользователей.
- [[keycloak-users]] — цифровые личности и их профиль.
- [[keycloak-groups]] — иерархическое объединение пользователей.
- [[keycloak-roles]] — роли realm, клиентов и composite roles.
- [[keycloak-clients]] — приложения и сервисы, доверяющие Keycloak.
- [[keycloak-client-scopes-mappers]] — состав токенов и claims.
- [[keycloak-identity-providers-federation]] — внешние IdP, LDAP и Kerberos.
- [[keycloak-authentication-flows]] — этапы входа и required actions.
- [[keycloak-sessions-tokens-credentials]] — состояние входа и секреты.
- [[keycloak-authorization-services]] — ресурсы, политики и permissions.
- [[keycloak-organizations]] — B2B-организации, участники и домены.
- [[keycloak-events-audit]] — аудит входов и административных изменений.
- [[keycloak-themes]] — оформление экранов и писем.

## Realm стенда

В `auth-sandbox` клиент `web-client` запускает Authorization Code Flow с PKCE.
Пользователь входит в Keycloak, получает роли и группы, а
[[keycloak-client-scopes-mappers|protocol mapper]] добавляет группы в JWT.
Backend проверяет подпись токена и вычисляет разрешения.

## Граница каталога

Каталог описывает публичные административные сущности Keycloak, а не внутренние
таблицы базы данных, JPA-модели или объекты Infinispan. Внутреннее хранилище
считается деталью реализации и не должно использоваться как API.

