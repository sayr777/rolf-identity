---
title: Группы в Keycloak
date: 2026-12-01
tags: [keycloak, groups, hierarchy]
---

# Группы в Keycloak

**Group** — иерархическое объединение [[keycloak-users|пользователей]]. Группа
помогает назначать общие роли и атрибуты не каждому пользователю отдельно.

## Возможности

- вложенные группы и полный путь, например `/teams/data`;
- membership пользователя в одной или нескольких группах;
- role mappings на уровне группы;
- group attributes;
- default groups для новых пользователей.

## Группа не равна роли

| Группа | Роль |
|---|---|
| Описывает принадлежность | Описывает полномочие |
| Может иметь иерархию | Может быть composite |
| Несет общие attributes | Попадает в effective roles |
| Назначает роли участникам | Проверяется приложением |

Практичный шаблон: группы описывают оргструктуру, а [[keycloak-roles|роли]] —
разрешенные действия.

## Наследование

Пользователь наследует role mappings группы. Вложенность групп не следует
автоматически трактовать как бизнес-иерархию без проверки effective roles.
Поведение атрибутов и наследования нужно тестировать для используемой версии.

## Claims в токене

Группы добавляются в JWT через
[[keycloak-client-scopes-mappers|protocol mapper]]. Можно передавать полный путь
или только имя. Полный путь предотвращает неоднозначность одинаковых имен.

## В стенде

- `/teams/platform`;
- `/teams/data`;
- `/teams/operations`;
- `/external/demo`.

Backend использует группы вместе с ролями: `/teams/data` дает
`reports:read`, а `/teams/operations` — `operations:execute`.

**Документация:** [Groups](https://www.keycloak.org/docs/latest/server_admin/#proc-managing-groups_server_administration_guide)

