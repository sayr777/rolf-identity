---
title: Authorization Services в Keycloak
date: 2026-12-01
tags: [keycloak, authorization-services, policies, permissions]
---

# Authorization Services в Keycloak

Authorization Services — дополнительный механизм fine-grained authorization
для confidential OIDC-клиентов. Он не равен обычным [[keycloak-roles|ролям]].

## Сущности

### Resource

Защищаемый объект: документ, API, счет или набор URI. Может иметь owner,
attributes, type и связанные scopes.

### Authorization scope

Действие над ресурсом: `view`, `edit`, `delete`. Не путать с OIDC client scope.

### Policy

Условие принятия решения. Варианты включают role, group, user, client, time и
агрегированные policies.

### Permission

Связывает resources/scopes с policies:

- resource-based permission;
- scope-based permission.

### Decision strategy

Определяет агрегацию policy results: unanimous, affirmative или consensus в
поддерживаемом контексте.

## Поток решения

```text
Запрос → resource/scope → permission → policies → решение
```

Клиент может использовать entitlement/UMA-механизмы, но API всё равно обязан
применить результат решения.

## Когда использовать

Подходит для централизованных динамических политик. Для простого API часто
достаточно проверенных JWT claims и серверной policy-функции. Сложность
Authorization Services должна быть оправдана моделью доступа.

## В стенде

Стенд не включает Authorization Services. Backend применяет небольшую
детерминированную матрицу roles/groups → permissions, покрытую тестами.

**Документация:** [Authorization Services Guide](https://www.keycloak.org/docs/latest/authorization_services/)

