---
title: Роли в Keycloak
date: 2026-12-01
tags: [keycloak, roles, rbac]
---

# Роли в Keycloak

**Role** — именованное полномочие в модели [[concept-rbac|RBAC]]. Keycloak
поддерживает realm roles, client roles и composite roles.

## Виды ролей

### Realm role

Принадлежит всему [[keycloak-realms|realm]] и подходит для полномочий, общих
нескольким приложениям: `sandbox-admin`, `manager`.

### Client role

Принадлежит конкретному [[keycloak-clients|клиенту]]. Подходит для
application-specific доступа: `orders-view`, `orders-edit`.

### Composite role

Включает другие роли. Назначение composite role дает все вложенные effective
roles. Циклы и чрезмерно глубокая композиция усложняют аудит.

## Назначение

Роли назначаются пользователю напрямую или через [[keycloak-groups|группу]].
В токене realm roles обычно находятся в `realm_access.roles`, client roles —
в `resource_access.<client>.roles`.

## Роль и permission

Роль — входной сигнал авторизации, а не готовая серверная permission. Backend
должен сопоставить проверенный token claim с разрешением на конкретную операцию.
Интерфейс может скрывать кнопку, но защита всегда выполняется API.

## В стенде

| Realm role | Назначение |
|---|---|
| `sandbox-admin` | Все демонстрационные разрешения |
| `manager` | Чтение пользователей и отчетов |
| `analyst` | Чтение отчетов |
| `operator` | Выполнение операций |
| `viewer` | Чтение собственного профиля |

## Практика

- Давать ролям устойчивые технические имена.
- Не кодировать персональные данные в имени роли.
- Разделять роли и оргструктуру.
- Проверять effective roles, а не только прямые назначения.

**Документация:** [Assigning permissions using roles and groups](https://www.keycloak.org/docs/latest/server_admin/#assigning-permissions-using-roles-and-groups)

