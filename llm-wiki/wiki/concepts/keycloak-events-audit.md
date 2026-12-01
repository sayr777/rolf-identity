---
title: События и аудит в Keycloak
date: 2026-12-01
tags: [keycloak, events, audit, observability]
---

# События и аудит в Keycloak

Keycloak различает пользовательские события и административные события.

## User events

Примеры:

- login, login error и logout;
- register;
- code-to-token и refresh token;
- reset password;
- update profile;
- identity provider login/link;
- credential и consent operations.

Событие может содержать realm, client, user, IP, session и details. Пароли и
секреты не должны попадать в журнал.

## Admin events

Фиксируют действия через Admin Console или Admin REST API:

- кто выполнил операцию;
- resource type и path;
- create/update/delete/action;
- representation объекта, если ее запись включена.

Representation может содержать чувствительную конфигурацию, поэтому доступ и
retention должны быть ограничены.

## Event listener

Event Listener SPI отправляет события в журнал, SIEM, очередь или собственный
обработчик. Встроенный `jboss-logging` пишет события в server log.

## Что аудит не заменяет

- бизнес-аудит backend-приложения;
- инфраструктурные логи reverse proxy;
- метрики и traces;
- контроль целостности и retention.

## Практика

- Включить login errors и admin events.
- Синхронизировать время.
- Определить срок хранения и доступ.
- Не логировать access/refresh tokens.
- Коррелировать по session/user/client ID, избегая лишних персональных данных.

**Документация:** [Configuring auditing to track events](https://www.keycloak.org/docs/latest/server_admin/#configuring-auditing-to-track-events)

