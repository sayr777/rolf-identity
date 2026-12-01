---
title: Пользователи в Keycloak
date: 2026-12-01
tags: [keycloak, users, identity]
---

# Пользователи в Keycloak

**User** — цифровая личность внутри [[keycloak-realms|realm]]. Пользователь
может быть локальным, импортированным из внешнего каталога или связанным с
внешним identity provider.

## Состав пользователя

- стабильный внутренний `id`;
- `username`, имя, фамилия, email и статус email verification;
- произвольные attributes;
- membership в [[keycloak-groups|группах]];
- role mappings из [[keycloak-roles|ролей]];
- credentials и required actions;
- federated identities;
- активные [[keycloak-sessions-tokens-credentials|сессии]].

## Credentials и профиль

Пароль, OTP и WebAuthn credential не являются обычными атрибутами профиля.
Они хранятся и управляются отдельно. Приложение не должно получать пароль:
форму обрабатывает Keycloak.

User Profile определяет схему атрибутов, обязательность, валидацию и право
пользователя или администратора на чтение и изменение.

## Назначение доступа

Пользователь получает роли:

1. напрямую;
2. через группу;
3. через composite role;
4. через default roles нового пользователя.

Эффективные роли могут отличаться от прямых role mappings.

## Жизненный цикл

1. создание или первый вход через IdP;
2. заполнение профиля и required actions;
3. назначение групп и ролей;
4. вход и создание сессии;
5. блокировка, disable или удаление.

Удаление пользователя разрывает его сессии и назначения. Для временного запрета
обычно безопаснее сначала отключить учетную запись.

## В стенде

`demo-user`, `demo-admin`, `demo-manager`, `demo-analyst` и `demo-operator`
демонстрируют разные роли и группы. Их пароль предназначен только для localhost.

**Документация:** [Managing users](https://www.keycloak.org/docs/latest/server_admin/#assembly-managing-users_server_administration_guide)

