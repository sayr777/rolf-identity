---
title: Organizations в Keycloak
date: 2026-12-01
tags: [keycloak, organizations, b2b, multitenancy]
---

# Organizations в Keycloak

**Organization** моделирует B2B-контрагента внутри realm: компанию, ее
участников, домены и связанные identity providers.

## Основные объекты

- organization с именем, alias, enabled и attributes;
- members — [[keycloak-users|пользователи]] realm;
- verified domains;
- identity providers, связанные с организацией;
- invitations и onboarding в поддерживаемых сценариях.

## Назначение

Organizations помогают:

- выбирать корпоративный IdP по email-домену;
- показывать пользователю доступные организации;
- связывать одну личность с B2B-контекстом;
- управлять onboarding участников.

## Не полная tenant-изоляция

Участники организаций остаются пользователями одного [[keycloak-realms|realm]].
Организация сама по себе не создает отдельные signing keys, issuer, admin
boundary или хранилище. Строгая изоляция может требовать отдельных realms или
отдельных инсталляций.

## Сравнение

| Сущность | Основной смысл |
|---|---|
| Group | Иерархия и массовое назначение ролей |
| Organization | B2B membership, domains и IdP |
| Realm | Граница identity/security configuration |

## В стенде

Organizations не включены. Команды представлены [[keycloak-groups|группами]],
что достаточно для демонстрационной RBAC/ABAC-политики.

**Документация:** [Managing organizations](https://www.keycloak.org/docs/latest/server_admin/#_managing_organizations)

